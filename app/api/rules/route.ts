import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/auth'
import { handleError } from '@/lib/middleware'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole('COMPANY_ADMIN', 'SUPER_ADMIN')
    const { searchParams } = new URL(request.url)
    const companyId = searchParams.get('companyId')

    let where: any = {}

    if (companyId) {
      if (user.role !== 'SUPER_ADMIN' && user.companyId !== companyId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
      where.companyId = companyId
    } else if (user.companyId) {
      where.companyId = user.companyId
    } else {
      return NextResponse.json({ error: 'Not part of a company' }, { status: 400 })
    }

    const rules = await db.bookingRule.findMany({
      where,
      orderBy: {
        createdAt: 'desc',
      },
    })

    return NextResponse.json(rules)
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole('COMPANY_ADMIN', 'SUPER_ADMIN')

    const body = await request.json()
    const { name, description, companyId, type, value, isActive } = body

    if (!name || !companyId || !type || !value) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (user.role !== 'SUPER_ADMIN' && user.companyId !== companyId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const rule = await db.bookingRule.create({
      data: {
        name,
        description,
        companyId,
        type,
        value,
        isActive: isActive !== false,
      },
    })

    return NextResponse.json(rule, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}
