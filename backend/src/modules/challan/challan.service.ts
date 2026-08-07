import prisma from '../../config/db';
import { CreateChallanDto } from './challan.dto';
import { parsePagination, buildPaginationMeta } from '../../utils/pagination';

export class ChallanService {
  /**
   * Generate challan number in format CH-YYYYMMDD-XXXX
   * Auto-increments daily counter
   */
  private async generateChallanNumber(): Promise<string> {
    const today = new Date();
    const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');
    const prefix = `CH-${dateStr}-`;

    // Count challans created today
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const count = await prisma.challan.count({
      where: {
        createdAt: {
          gte: startOfDay,
          lt: endOfDay,
        },
      },
    });

    const sequence = String(count + 1).padStart(4, '0');
    return `${prefix}${sequence}`;
  }

  async getAll(query: any) {
    const { page, limit, skip } = parsePagination(query);
    const { status, search } = query;

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { challanNumber: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const [challans, total] = await Promise.all([
      prisma.challan.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { id: true, name: true, businessName: true } },
          createdBy: { select: { id: true, name: true, role: true } },
          _count: { select: { items: true } },
        },
      }),
      prisma.challan.count({ where }),
    ]);

    return {
      data: challans,
      pagination: buildPaginationMeta(page, limit, total),
    };
  }

  async getById(id: string) {
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: {
        customer: true,
        createdBy: { select: { id: true, name: true, role: true } },
        items: {
          include: {
            product: { select: { id: true, name: true, currentStock: true } },
          },
        },
      },
    });

    if (!challan) {
      throw { statusCode: 404, message: 'Challan not found' };
    }

    return challan;
  }

  async create(data: CreateChallanDto, createdById: string) {
    // Verify customer exists
    const customer = await prisma.customer.findUnique({ where: { id: data.customerId } });
    if (!customer) {
      throw { statusCode: 404, message: 'Customer not found' };
    }

    // Verify all products exist and get their details for snapshots
    const productIds = data.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      const foundIds = products.map((p) => p.id);
      const missingIds = productIds.filter((id) => !foundIds.includes(id));
      throw { statusCode: 404, message: `Products not found: ${missingIds.join(', ')}` };
    }

    // Build product lookup map
    const productMap = new Map(products.map((p) => [p.id, p]));

    // Calculate total quantity
    const totalQuantity = data.items.reduce((sum, item) => sum + item.quantity, 0);

    // Generate challan number
    const challanNumber = await this.generateChallanNumber();

    // Create challan with items (snapshot product data)
    const challan = await prisma.challan.create({
      data: {
        challanNumber,
        customerId: data.customerId,
        totalQuantity,
        status: 'DRAFT',
        createdById,
        items: {
          create: data.items.map((item) => {
            const product = productMap.get(item.productId)!;
            return {
              productId: item.productId,
              quantity: item.quantity,
              snapshotName: product.name,
              snapshotSku: product.sku,
              snapshotPrice: product.unitPrice,
            };
          }),
        },
      },
      include: {
        customer: { select: { id: true, name: true, businessName: true } },
        createdBy: { select: { id: true, name: true, role: true } },
        items: {
          include: {
            product: { select: { id: true, name: true, currentStock: true } },
          },
        },
      },
    });

    return challan;
  }

  async confirm(id: string, confirmedById: string) {
    const challan = await prisma.challan.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!challan) {
      throw { statusCode: 404, message: 'Challan not found' };
    }

    if (challan.status !== 'DRAFT') {
      throw { statusCode: 400, message: `Challan cannot be confirmed. Current status: ${challan.status}` };
    }

    // Check stock availability for all items
    const productIds = challan.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const productMap = new Map(products.map((p) => [p.id, p]));
    const insufficientStock: { productName: string; available: number; requested: number }[] = [];

    for (const item of challan.items) {
      const product = productMap.get(item.productId);
      if (!product) {
        throw { statusCode: 404, message: `Product ${item.productId} not found` };
      }

      if (product.currentStock < item.quantity) {
        insufficientStock.push({
          productName: product.name,
          available: product.currentStock,
          requested: item.quantity,
        });
      }
    }

    if (insufficientStock.length > 0) {
      throw {
        statusCode: 400,
        message: 'Insufficient stock for the following products',
        details: insufficientStock,
      };
    }

    // Execute in transaction: update status + reduce stock + create stock movements
    const result = await prisma.$transaction(async (tx) => {
      // Update challan status
      const updatedChallan = await tx.challan.update({
        where: { id },
        data: { status: 'CONFIRMED' },
        include: {
          customer: { select: { id: true, name: true, businessName: true } },
          createdBy: { select: { id: true, name: true, role: true } },
          items: true,
        },
      });

      // Reduce stock and create movements for each item
      for (const item of challan.items) {
        const product = productMap.get(item.productId)!;

        await tx.product.update({
          where: { id: item.productId },
          data: { currentStock: product.currentStock - item.quantity },
        });

        await tx.stockMovement.create({
          data: {
            productId: item.productId,
            quantityChanged: item.quantity,
            movementType: 'OUT',
            reason: `Sales Challan ${challan.challanNumber} confirmed`,
            createdById: confirmedById,
          },
        });
      }

      return updatedChallan;
    });

    return result;
  }

  async cancel(id: string) {
    const challan = await prisma.challan.findUnique({ where: { id } });

    if (!challan) {
      throw { statusCode: 404, message: 'Challan not found' };
    }

    if (challan.status === 'CANCELLED') {
      throw { statusCode: 400, message: 'Challan is already cancelled' };
    }

    if (challan.status === 'CONFIRMED') {
      throw { statusCode: 400, message: 'Cannot cancel a confirmed challan' };
    }

    const updatedChallan = await prisma.challan.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: {
        customer: { select: { id: true, name: true, businessName: true } },
        items: true,
      },
    });

    return updatedChallan;
  }
}

export const challanService = new ChallanService();
