import type { Request, Response, NextFunction, RequestHandler } from 'express';
export declare function asyncHandler(handler: (req: Request, res: Response) => any): RequestHandler;
export declare function asyncHandler(handler: (req: Request, res: Response, next: NextFunction) => any): RequestHandler;
