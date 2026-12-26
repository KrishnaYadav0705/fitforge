import dotenv from 'dotenv';

dotenv.config();

const requiredEnvVars = ['DATABASE_URL', 'JWT_SECRET'];

for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    console.warn(`[FitForge] Warning: Missing required environment variable ${key}.`);
  }
}

const cleanEnv = (value, fallback = '') =>
  (value ?? fallback).trim().replace(/^["']|["']$/g, '');

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: cleanEnv(process.env.NODE_ENV, 'development'),
  databaseUrl: cleanEnv(process.env.DATABASE_URL),
  jwtSecret: cleanEnv(process.env.JWT_SECRET),
  jwtExpiresIn: cleanEnv(process.env.JWT_EXPIRES_IN, '7d'),
  frontendUrl: cleanEnv(process.env.FRONTEND_URL, 'http://localhost:5173').replace(/\/+$/, ''),
};
