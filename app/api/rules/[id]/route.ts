import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/auth'
import { handleError } from '@/lib/middleware'
import { db } from '@/lib/db'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole('COMPANY_ADMIN', 'SUPER_ADMIN')
    const { id } = await params

    const rule = await db.bookingRule.findUnique({
      where: { id },
    })

    if (!rule) {
      return NextResponse.json({ error: 'Rule not found' }, { status: 404 })
    }

    if (user.role !== 'SUPER_ADMIN' && user.companyId !== rule.companyId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json(rule)
  } catch (error) {
    return handleError(error)
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole('COMPANY_ADMIN', 'SUPER_ADMIN')
    const { id } = await params
    const body = await request.json()

    const rule = await db.bookingRule.findUnique({
      where: { id },
    })

    if (!rule) {
      return NextResponse.json({ error: 'Rule not found' }, { status: 404 })
    }

    if (user.role !== 'SUPER_ADMIN' && user.companyId !== rule.companyId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const updated = await db.bookingRule.update({
      where: { id },
      data: {
        name: body.name,
        description: body.description,
        type: body.type,
        value: body.value,
        isActive: body.isActive,
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    return handleError(error)
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireRole('COMPANY_ADMIN', 'SUPER_ADMIN')
    const { id } = await params

    const rule = await db.bookingRule.findUnique({
      where: { id },
    })

    if (!rule) {
      return NextResponse.json({ error: 'Rule not found' }, { status: 404 })
    }

    if (user.role !== 'SUPER_ADMIN' && user.companyId !== rule.companyId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const deleted = await db.bookingRule.delete({
      where: { id },
    })

    return NextResponse.json(deleted)
  } catch (error) {
    return handleError(error)
  }
}
