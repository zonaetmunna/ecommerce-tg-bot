import { Schema, model, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { ADMIN_ROLES, type AdminRole } from '@ecommerce-tg-bot/shared';
import { baseSchemaOptions } from './_transform.js';

export interface IAdminUser {
  email: string;
  passwordHash: string;
  name: string;
  role: AdminRole;
  createdAt: Date;
  updatedAt: Date;
}

interface IAdminUserMethods {
  comparePassword(plain: string): Promise<boolean>;
}

type AdminUserModelType = Model<IAdminUser, Record<string, never>, IAdminUserMethods>;

const adminUserSchema = new Schema<IAdminUser, AdminUserModelType, IAdminUserMethods>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, enum: ADMIN_ROLES, default: 'admin' },
  },
  baseSchemaOptions(['passwordHash']),
);

adminUserSchema.methods.comparePassword = function (plain: string): Promise<boolean> {
  return bcrypt.compare(plain, this.passwordHash);
};

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export const AdminUserModel = model<IAdminUser, AdminUserModelType>('AdminUser', adminUserSchema);
