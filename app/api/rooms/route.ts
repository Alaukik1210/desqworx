import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { handleError } from '@/lib/middleware'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth()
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

    const rooms = await db.room.findMany({
      where,
      orderBy: {
        name: 'asc',
      },
    })

    return NextResponse.json(rooms)
  } catch (error) {
    return handleError(error)
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()

    if (user.role !== 'COMPANY_ADMIN' && user.role !== 'SUPER_ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { name, description, capacity, companyId } = body

    if (!name || !capacity) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check company access
    if (user.role !== 'SUPER_ADMIN' && user.companyId !== companyId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const room = await db.room.create({
      data: {
        name,
        description,
        capacity,
        companyId,
      },
    })

    return NextResponse.json(room, { status: 201 })
  } catch (error) {
    return handleError(error)
  }
}
