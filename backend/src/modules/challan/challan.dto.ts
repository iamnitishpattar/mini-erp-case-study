import { z } from 'zod';

const challanItemDto = z.object({
  productId: z.string().uuid('Invalid product ID'),
  quantity: z.number().int().positive('Quantity must be a positive integer'),
});

export const createChallanDto = z.object({
  customerId: z.string().uuid('Invalid customer ID'),
  items: z.array(challanItemDto).min(1, 'At least one product is required'),
});

export type CreateChallanDto = z.infer<typeof createChallanDto>;
