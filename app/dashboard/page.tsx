import DashboardClient from './dashboard-client'
import { getAuthUser } from '@/lib/auth'
import { DEV_AUTH_USER } from '@/lib/dev-user'

export default async function DashboardPage() {
  const user = (await getAuthUser()) ?? DEV_AUTH_USER
  return <DashboardClient user={user} />
}
