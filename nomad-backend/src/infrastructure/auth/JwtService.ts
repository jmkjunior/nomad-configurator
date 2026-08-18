import { injectable } from 'tsyringe';
import jwt from 'jsonwebtoken';
import { config } from '../config';

export interface IJwtService {
  generateToken(payload: { userId: string; email: string }): string;
  verifyToken(token: string): any;
}

@injectable()
export class JwtService implements IJwtService {
  private readonly secret = config.JWT_SECRET;

  generateToken(payload: { userId: string; email: string }): string {
    return jwt.sign(payload, this.secret, { expiresIn: '7d' });
  }

  verifyToken(token: string): any {
    return jwt.verify(token, this.secret);
  }
}