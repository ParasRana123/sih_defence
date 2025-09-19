import type { Request, Response, NextFunction } from 'express-serve-static-core';
export interface AuthRequest extends Request {
    user?: any;
    headers: Request['headers'];
}
export declare const auth: (req: AuthRequest, res: Response, next: NextFunction) => Promise<void>;
