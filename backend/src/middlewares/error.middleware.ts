import { Request, Response, NextFunction } from 'express';
import { ApiResponse } from '../utils/ApiResponse';

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    const response = ApiResponse.fail(message, statusCode, {
        message: err ? err.stack : undefined,
    });

    res.status(statusCode).json(response);
};
