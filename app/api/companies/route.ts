import { NextRequest, NextResponse } from 'next/server'
import { requireRole } from '@/lib/auth'
import { handleError } from '@/lib/middleware'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await requireRole('SUPER_ADMIN', 'COMPANY_ADMIN')

    let where = {}

    // SUPER_ADMIN can see all companies
    // COMPANY_ADMIN can only see their own
    if (user.role === 'COMPANY_ADMIN') {
      where = { id: user.companyId }
    }

    const companies = await db.company.findMany({
      where,
      include: {
        _count: {
          select: {
            users: true,
            rooms: true,
            bookings: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    })

    return NextResponse.json(companies)
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireRole('SUPER_ADMIN')

    const body = await request.json()
    const { name, email, phone } = body

    if (!name || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const company = await db.company.create({
      data: {
        name,
        email,
        phone,
      },
    })

    return NextResponse.json(company, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}
