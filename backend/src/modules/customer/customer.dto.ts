import { z } from 'zod';

export const createCustomerDto = z.object({
  name: z.string().min(1, 'Customer name is required'),
  mobile: z.string().min(10, 'Valid mobile number required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  businessName: z.string().optional(),
  gstNumber: z.string().optional(),
  customerType: z.enum(['RETAIL', 'WHOLESALE', 'DISTRIBUTOR']).default('RETAIL'),
  address: z.string().optional(),
  status: z.enum(['LEAD', 'ACTIVE', 'INACTIVE']).default('LEAD'),
  followUpDate: z.string().optional().nullable(),
});

export const updateCustomerDto = createCustomerDto.partial();

export const addFollowUpNoteDto = z.object({
  note: z.string().min(1, 'Note is required'),
});

export type CreateCustomerDto = z.infer<typeof createCustomerDto>;
export type UpdateCustomerDto = z.infer<typeof updateCustomerDto>;
export type AddFollowUpNoteDto = z.infer<typeof addFollowUpNoteDto>;
