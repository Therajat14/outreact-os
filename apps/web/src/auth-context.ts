import { createContext } from 'react'
import type { AuthUser } from './api/client'

export interface AuthContextValue {
  user: AuthUser | null
  initializing: boolean
  login: (email: string, password: string) => Promise<void>
  register: (input: { name: string; email: string; password: string; confirmPassword: string }) => Promise<void>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)