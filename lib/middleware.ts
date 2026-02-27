import { NextRequest, NextResponse } from 'next/server'
import { getAuthUser, requireRole, canAccessCompany } from './auth'
import type { UserRole } from '@prisma/client'

export async function withAuth(request: NextRequest) {
  try {
    const user = await getAuthUser()
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    return { user }
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }
}

export async function withRole(request: NextRequest, ...roles: UserRole[]) {
  try {
    const user = await getAuthUser()
    if (!user || !roles.includes(user.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    return { user }
  } catch (error) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
}

export async function withCompanyAccess(request: NextRequest, companyId: string) {
  try {
    const user = await getAuthUser()
    if (!user || !canAccessCompany(user, companyId)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    return { user }
  } catch (error) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
}

export function handleError(error: unknown) {
  console.error('[v0] API Error:', error)

  if (error instanceof Error) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
}
