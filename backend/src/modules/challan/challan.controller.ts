import { Request, Response } from 'express';
import { challanService } from './challan.service';
import { AuthRequest } from '../../middleware/auth.middleware';
import { successResponse, errorResponse, paginatedResponse } from '../../utils/response';

export class ChallanController {
  async getAll(req: Request, res: Response): Promise<void> {
    try {
      const result = await challanService.getAll(req.query);
      paginatedResponse(res, result.data, result.pagination, 'Challans retrieved');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to get challans', error.statusCode || 500);
    }
  }

  async getById(req: Request, res: Response): Promise<void> {
    try {
      const challan = await challanService.getById(req.params.id);
      successResponse(res, challan, 'Challan retrieved');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to get challan', error.statusCode || 500);
    }
  }

  async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const challan = await challanService.create(req.body, req.user!.id);
      successResponse(res, challan, 'Challan created', 201);
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to create challan', error.statusCode || 500);
    }
  }

  async confirm(req: AuthRequest, res: Response): Promise<void> {
    try {
      const challan = await challanService.confirm(req.params.id, req.user!.id);
      successResponse(res, challan, 'Challan confirmed successfully');
    } catch (error: any) {
      if (error.details) {
        res.status(error.statusCode || 400).json({
          success: false,
          message: error.message,
          errors: error.details,
        });
        return;
      }
      errorResponse(res, error.message || 'Failed to confirm challan', error.statusCode || 500);
    }
  }

  async cancel(req: Request, res: Response): Promise<void> {
    try {
      const challan = await challanService.cancel(req.params.id);
      successResponse(res, challan, 'Challan cancelled');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to cancel challan', error.statusCode || 500);
    }
  }
}

export const challanController = new ChallanController();
