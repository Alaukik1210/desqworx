import type { AuthUser } from '@/lib/auth'

export const DEV_AUTH_USER: AuthUser = {
  id: 'dev-user',
  email: 'dev@local.test',
  name: 'Developer',
  role: 'COMPANY_ADMIN',
  companyId: 'dev-company',
}
