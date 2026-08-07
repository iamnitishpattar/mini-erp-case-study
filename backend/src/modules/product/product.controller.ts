import { Request, Response } from 'express';
import { productService } from './product.service';
import { AuthRequest } from '../../middleware/auth.middleware';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/response';

export class ProductController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const result = await productService.getAll(req.query);
      paginatedResponse(res, result.data, result.pagination, 'Products retrieved');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to get products', error.statusCode || 500);
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const product = await productService.getById(req.params.id);
      successResponse(res, product, 'Product retrieved');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to get product', error.statusCode || 500);
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const product = await productService.create(req.body);
      successResponse(res, product, 'Product created', 201);
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to create product', error.statusCode || 500);
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const product = await productService.update(req.params.id, req.body);
      successResponse(res, product, 'Product updated');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to update product', error.statusCode || 500);
    }
  }

  async recordStockMovement(req: AuthRequest, res: Response): Promise<void> {
    try {
      const result = await productService.recordStockMovement(
        req.params.id,
        req.body,
        req.user!.id
      );
      successResponse(res, result, 'Stock movement recorded');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to record stock movement', error.statusCode || 500);
    }
  }

  async getLowStock(req: Request, res: Response): Promise<void> {
    try {
      const products = await productService.getLowStock();
      successResponse(res, products, 'Low stock products retrieved');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to get low stock products', error.statusCode || 500);
    }
  }

  async getCategories(req: Request, res: Response): Promise<void> {
    try {
      const categories = await productService.getCategories();
      successResponse(res, categories, 'Categories retrieved');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to get categories', error.statusCode || 500);
    }
  }
}

export const productController = new ProductController();
