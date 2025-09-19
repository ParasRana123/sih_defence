import type { Request, Response, NextFunction, RequestHandler } from 'express';

export function asyncHandler(handler: (req: Request, res: Response) => any): RequestHandler;
export function asyncHandler(handler: (req: Request, res: Response, next: NextFunction) => any): RequestHandler;
export function asyncHandler(handler: any): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}