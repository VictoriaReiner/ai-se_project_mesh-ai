import type { Request, Response, NextFunction } from 'express';

export const notFoundHandler = (req: Request, res: Response): void => {
  res.status(404).json({
    success: false,
    data: null,
    error: { message: `Route ${req.method} ${req.originalUrl} not found` },
  });
};

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  console.error(err);
  res.status(500).json({
    success: false,
    data: null,
    error: { message: 'An error has occurred on the server' },
  });
};
