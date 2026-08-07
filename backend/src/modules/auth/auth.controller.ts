import { Request, Response } from 'express';
import { authService } from './auth.service';
import { AuthRequest } from '../../middleware/auth.middleware';
import { successResponse, errorResponse } from '../../utils/response';

export class AuthController {
  async login(req: Request, res: Response): Promise<void> {
    try {
      const result = await authService.login(req.body);
      successResponse(res, result, 'Login successful');
    } catch (error: any) {
      errorResponse(res, error.message || 'Login failed', error.statusCode || 500);
    }
  }

  async getMe(req: AuthRequest, res: Response): Promise<void> {
    try {
      const user = await authService.getProfile(req.user!.id);
      successResponse(res, user, 'Profile retrieved');
    } catch (error: any) {
      errorResponse(res, error.message || 'Failed to get profile', error.statusCode || 500);
    }
  }
}

export const authController = new AuthController();
