import { injectable } from 'tsyringe';
import bcrypt from 'bcryptjs';

export interface IBcryptService {
  hash(password: string): Promise<string>;
  compare(password: string, hash: string): Promise<boolean>;
}

@injectable()
export class BcryptService implements IBcryptService {
  private readonly saltRounds = 10;

  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }
}