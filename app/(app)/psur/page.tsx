import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageContainer } from '@/components/layout/page-container'
import { PageHeader } from '@/components/shared/primitives'
import { ReportsBrowser } from '@/components/psur/reports-browser'

export const metadata: Metadata = { title: 'PSUR Reports' }

export default function PsurReportsPage() {
  return (
    <PageContainer>
      <PageHeader
        title="PSUR Reports"
        description="Create, organise and manage periodic safety update reports."
        actions={
          <Button render={<Link href="/psur/new" />}>
            <Plus data-icon="inline-start" /> Create New PSUR
          </Button>
        }
      />
      <ReportsBrowser />
    </PageContainer>
  )
}
