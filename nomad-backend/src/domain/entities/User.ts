export interface UserEntity {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role?: string;
  createdAt: Date;
  updatedAt: Date;
}