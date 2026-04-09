import jwt from 'jsonwebtoken'
import fs from 'fs'
import { env } from '@/config/env'

const privateKey = fs.readFileSync(env.JWT_PRIVATE_KEY_PATH, 'utf8')
const publicKey = fs.readFileSync(env.JWT_PUBLIC_KEY_PATH, 'utf8')

export interface JwtPayload {
  sub: string // user id
  email: string
  iat?: number
  exp?: number
}

export function signAccessToken(payload: Omit<JwtPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, privateKey, {
    algorithm: 'RS256',
    expiresIn: env.JWT_ACCESS_EXPIRY as jwt.SignOptions['expiresIn'],
    issuer: env.BETTER_AUTH_URL,
    keyid: 'v1', // kid — supports key rotation
  })
}

export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, publicKey, {
    algorithms: ['RS256'], // enforce — prevents algorithm confusion attacks
    issuer: env.BETTER_AUTH_URL,
  }) as JwtPayload
}
