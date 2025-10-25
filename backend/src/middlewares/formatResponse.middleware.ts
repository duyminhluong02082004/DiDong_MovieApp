import { Response, Request, NextFunction } from 'express';
import { ApiResponse } from '../utils/ApiResponse';

export const formatResponse = (_req: Request, res: Response, next: NextFunction) => {
    const originalJson = res.json.bind(res);

    res.json = (data: any) => {
        if (data?.error || res.statusCode >= 400) {
            return originalJson(ApiResponse.fail(data.message || 'Error', res.statusCode, data.error || data));
        }

        return originalJson(ApiResponse.success(data, 'Success', res.statusCode));
    };

    next();
};
