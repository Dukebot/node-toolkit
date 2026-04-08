import mongoose from 'mongoose'

const authSessionSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
    expiresAt: { type: Date, required: true },
    revokedAt: { type: Date, default: null },
    userAgent: { type: String, default: '' },
    ip: { type: String, default: '' },
  },
  { _id: true }
)

const verifyTokenSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    sentAt: { type: Date, default: Date.now },
  },
  { _id: false }
)

const resetPasswordSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, default: null, select: false },
    expiresAt: { type: Date, default: null, select: false },
  },
  { _id: false }
)

const loginGuardSchema = new mongoose.Schema(
  {
    failedAttempts: { type: Number, default: 0 },
    lastFailedAt: { type: Date, default: null },
    lockUntil: { type: Date, default: null },
  },
  { _id: false }
)

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    roles: { type: [String], default: ['user'] },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },
    emailVerified: { type: Boolean, default: false },
    emailVerify: { type: verifyTokenSchema, default: null },
    resetPassword: { type: resetPasswordSchema, default: () => ({}) },
    loginGuard: { type: loginGuardSchema, default: () => ({}) },
    authSessions: { type: [authSessionSchema], default: [] },
    passwordChangedAt: { type: Date },
  },
  { timestamps: true }
)

export default mongoose.model('User', userSchema)
