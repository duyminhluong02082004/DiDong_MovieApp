export class ApiResponse<T> {
    statusCode: number;
    message: string;
    data?: T;
    error?: any;

    constructor(statusCode: number, message: string, data?: T, error?: any) {
        this.statusCode = statusCode;
        this.message = message;
        this.data = data;
        this.error = error;
    }

    static success<T>(data: T, message = 'Success', statusCode = 200): ApiResponse<T> {
        return new ApiResponse(statusCode, message, data);
    }

    static fail(message: string, statusCode = 400, error?: any): ApiResponse<null> {
        return new ApiResponse(statusCode, message, undefined, error);
    }
}
