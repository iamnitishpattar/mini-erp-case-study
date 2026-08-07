import { Request, Response } from 'express';
import { customerService } from './customer.service';
import { AuthRequest } from '../../middleware/auth.middleware';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/response';

export class CustomerController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const result = await customerService.getAll(req.query);
      paginatedResponse(res, result.data, result.pagination, 'Customers retrieved');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to get customers', error.statusCode || 500);
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const customer = await customerService.getById(req.params.id);
      successResponse(res, customer, 'Customer retrieved');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to get customer', error.statusCode || 500);
    }
  }

  async create(req: Request, res: Response): Promise<void> {
    try {
      const customer = await customerService.create(req.body);
      successResponse(res, customer, 'Customer created', 201);
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to create customer', error.statusCode || 500);
    }
  }

  async update(req: Request, res: Response): Promise<void> {
    try {
      const customer = await customerService.update(req.params.id, req.body);
      successResponse(res, customer, 'Customer updated');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to update customer', error.statusCode || 500);
    }
  }

  async addNote(req: AuthRequest, res: Response): Promise<void> {
    try {
      const note = await customerService.addNote(
        req.params.id,
        req.body.note,
        req.user!.id
      );
      successResponse(res, note, 'Follow-up note added', 201);
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to add note', error.statusCode || 500);
    }
  }
}

export const customerController = new CustomerController();
