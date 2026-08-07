import { z } from 'zod';

export const createProductDto = z.object({
  name: z.string().min(1, 'Product name is required'),
  sku: z.string().min(1, 'SKU is required'),
  category: z.string().min(1, 'Category is required'),
  unitPrice: z.number().positive('Unit price must be positive'),
  currentStock: z.number().int().min(0).default(0),
  minStockAlert: z.number().int().min(0).default(10),
  location: z.string().optional(),
});

export const updateProductDto = z.object({
  name: z.string().min(1).optional(),
  sku: z.string().min(1).optional(),
  category: z.string().min(1).optional(),
  unitPrice: z.number().positive().optional(),
  minStockAlert: z.number().int().min(0).optional(),
  location: z.string().optional(),
});

export const stockMovementDto = z.object({
  quantityChanged: z.number().int().positive('Quantity must be a positive number'),
  movementType: z.enum(['IN', 'OUT']),
  reason: z.string().min(1, 'Reason is required'),
});

export type CreateProductDto = z.infer<typeof createProductDto>;
export type UpdateProductDto = z.infer<typeof updateProductDto>;
export type StockMovementDto = z.infer<typeof stockMovementDto>;
