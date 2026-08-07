import prisma from '../../config/db';
import { CreateProductDto, UpdateProductDto, StockMovementDto } from './product.dto';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination';

export class ProductService {
  async getAll(query: any) {
    const { page, limit, skip } = parsePagination(query);
    const { search, category } = query;

    const where: any = {};

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = category;
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ]);

    return {
      data: products,
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  async getById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        stockMovements: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            createdBy: { select: { id: true, name: true, role: true } },
          },
        },
      },
    });

    if (!product) {
      throw { statusCode: 404, message: 'Product not found' };
    }

    return product;
  }

  async create(data: CreateProductDto) {
    // Check for duplicate SKU
    const existing = await prisma.product.findUnique({ where: { sku: data.sku } });
    if (existing) {
      throw { statusCode: 409, message: 'Product with this SKU already exists' };
    }

    const product = await prisma.product.create({ data });
    return product;
  }

  async update(id: string, data: UpdateProductDto) {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw { statusCode: 404, message: 'Product not found' };
    }

    // Check for duplicate SKU if changing
    if (data.sku && data.sku !== existing.sku) {
      const skuExists = await prisma.product.findUnique({ where: { sku: data.sku } });
      if (skuExists) {
        throw { statusCode: 409, message: 'Product with this SKU already exists' };
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data,
    });

    return product;
  }

  async recordStockMovement(productId: string, data: StockMovementDto, createdById: string) {
    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw { statusCode: 404, message: 'Product not found' };
    }

    if (data.movementType === 'OUT') {
      if (product.currentStock < data.quantityChanged) {
        throw {
          statusCode: 400,
          message: `Insufficient stock. Available: ${product.currentStock}, Requested: ${data.quantityChanged}`,
        };
      }
    }

    // Use transaction to update stock and create movement atomically
    const result = await prisma.$transaction(async (tx) => {
      const newStock =
        data.movementType === 'IN'
          ? product.currentStock + data.quantityChanged
          : product.currentStock - data.quantityChanged;

      const updatedProduct = await tx.product.update({
        where: { id: productId },
        data: { currentStock: newStock },
      });

      const movement = await tx.stockMovement.create({
        data: {
          productId,
          quantityChanged: data.quantityChanged,
          movementType: data.movementType,
          reason: data.reason,
          createdById,
        },
        include: {
          createdBy: { select: { id: true, name: true, role: true } },
        },
      });

      return { product: updatedProduct, movement };
    });

    return result;
  }

  async getLowStock() {
    const products = await prisma.product.findMany({
      where: {
        currentStock: {
          lte: prisma.product.fields.minStockAlert as any,
        },
      },
      orderBy: { currentStock: 'asc' },
    });

    // Prisma doesn't support comparing two fields directly, so we filter in JS
    const allProducts = await prisma.product.findMany({
      orderBy: { currentStock: 'asc' },
    });

    return allProducts.filter((p) => p.currentStock <= p.minStockAlert);
  }

  async getCategories() {
    const products = await prisma.product.findMany({
      select: { category: true },
      distinct: ['category'],
      orderBy: { category: 'asc' },
    });

    return products.map((p) => p.category);
  }
}

export const productService = new ProductService();
