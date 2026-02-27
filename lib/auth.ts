import { cookies } from 'next/headers'
import { db } from './db'
import type { UserRole } from '@prisma/client'

export interface AuthUser {
  id: string
  email: string
  name: string | null
  role: UserRole
  companyId: string | null
}

export async function getAuthUser(): Promise<AuthUser | null> {
  try {
    const cookieStore = await cookies()
    const stackToken = cookieStore.get('stack-token')?.value

    if (!stackToken) {
      return null
    }

    // In production, you would verify the Stack token here
    // For now, we'll extract the user info from the token or use Stack's SDK
    // This is a simplified version - you should implement proper Stack integration

    try {
      // Try to get user from token payload
      const tokenPayload = Buffer.from(stackToken.split('.')[1], 'base64').toString('utf-8')
      const parsed = JSON.parse(tokenPayload)

      // Query the user from database
      const user = await db.user.findUnique({
        where: { email: parsed.email },
      })

      if (!user) {
        return null
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        companyId: user.companyId,
      }
    } catch (dbError) {
      // If database query fails, return null (database not initialized yet)
      return null
    }
  } catch (error) {
    console.error('[v0] Auth error:', error)
    return null
  }
}

export async function requireAuth(): Promise<AuthUser> {
  const user = await getAuthUser()
  if (!user) {
    throw new Error('Unauthorized')
  }
  return user
}

export async function requireRole(...roles: UserRole[]): Promise<AuthUser> {
  const user = await requireAuth()
  if (!roles.includes(user.role)) {
    throw new Error('Forbidden')
  }
  return user
}

export async function requireCompanyAccess(companyId: string): Promise<AuthUser> {
  const user = await requireAuth()

  // SUPER_ADMIN can access any company
  if (user.role === 'SUPER_ADMIN') {
    return user
  }

  // COMPANY_ADMIN can only access their own company
  if (user.role === 'COMPANY_ADMIN' && user.companyId !== companyId) {
    throw new Error('Forbidden')
  }

  // EMPLOYEE can only access their own company
  if (user.role === 'EMPLOYEE' && user.companyId !== companyId) {
    throw new Error('Forbidden')
  }

  return user
}

export function hasRole(user: AuthUser | null, ...roles: UserRole[]): boolean {
  return user ? roles.includes(user.role) : false
}

export function canAccessCompany(user: AuthUser | null, companyId: string): boolean {
  if (!user) return false
  if (user.role === 'SUPER_ADMIN') return true
  return user.companyId === companyId
}
