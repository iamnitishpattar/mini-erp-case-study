import { Response } from 'express';

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const successResponse = (res: Response, data: any, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const errorResponse = (res: Response, message = 'Error', statusCode = 400, errors?: any) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors: errors || null,
  });
};

export const paginatedResponse = (
  res: Response,
  data: any[],
  pagination: PaginationMeta,
  message = 'Success'
) => {
  return res.status(200).json({
    success: true,
    message,
    data,
    pagination,
  });
};
