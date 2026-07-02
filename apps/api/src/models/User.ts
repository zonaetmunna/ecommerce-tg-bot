import { Schema, model } from 'mongoose';
import { baseSchemaOptions } from './_transform.js';

export interface IUser {
  telegramId: number;
  username?: string;
  firstName?: string;
  lastName?: string;
  photoUrl?: string;
  languageCode?: string;
  isPremium: boolean;
  isBanned: boolean;
  notificationsEnabled: boolean;
  tonWallet?: string;
  lastSeenAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    telegramId: { type: Number, required: true, unique: true, index: true },
    username: { type: String },
    firstName: { type: String },
    lastName: { type: String },
    photoUrl: { type: String },
    languageCode: { type: String },
    isPremium: { type: Boolean, default: false },
    isBanned: { type: Boolean, default: false },
    notificationsEnabled: { type: Boolean, default: true },
    tonWallet: { type: String },
    lastSeenAt: { type: Date },
  },
  baseSchemaOptions(),
);

export const UserModel = model<IUser>('User', userSchema);
