import CompanyClient from './company-client'
import { getAuthUser } from '@/lib/auth'
import { DEV_AUTH_USER } from '@/lib/dev-user'

export default async function CompanyPage() {
  const user = (await getAuthUser()) ?? DEV_AUTH_USER
  return <CompanyClient user={user} />
}
