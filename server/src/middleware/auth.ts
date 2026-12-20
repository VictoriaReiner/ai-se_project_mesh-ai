import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export const auth = (req: Request, res: Response, next: NextFunction): void => {
  const header = req.headers.authorization;

  // 1. No header, or it doesn't start with "Bearer " → reject
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Invalid or missing authorization token' },
    });
    return;
  }

  try {
    // 2. "Bearer abc123" → split on the space → take "abc123"
    const token = header.split(' ')[1]!;

    // 3. Check the token was signed with OUR secret and hasn't expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };

    // 4. Attach the user so controllers can use req.user.userId
    req.user = { userId: decoded.userId };

    // 5. Let the request continue to the controller
    next();
  } catch {
    res.status(401).json({
      success: false,
      data: null,
      error: { message: 'Invalid or expired token' },
    });
  }
};
