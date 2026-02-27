import AdminDashboardClient from './admin-client'
import { getAuthUser } from '@/lib/auth'
import { DEV_AUTH_USER } from '@/lib/dev-user'

export default async function AdminPage() {
  const user = (await getAuthUser()) ?? DEV_AUTH_USER
  return <AdminDashboardClient user={user} />
}
