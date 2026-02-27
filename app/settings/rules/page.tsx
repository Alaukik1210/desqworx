import RulesClient from './rules-client'
import { getAuthUser } from '@/lib/auth'
import { DEV_AUTH_USER } from '@/lib/dev-user'

export default async function RulesPage() {
  const user = (await getAuthUser()) ?? DEV_AUTH_USER
  return <RulesClient user={user} />
}
