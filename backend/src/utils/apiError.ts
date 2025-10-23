export default class ApiError extends Error {
    constructor(public statusCode: number, public override message: string, public isOperational = true) {
        super(message);
        Object.setPrototypeOf(this, ApiError.prototype);
    }
}
