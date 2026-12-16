import type { Metadata } from 'next'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageContainer } from '@/components/layout/page-container'
import { PageHeader, SampleDataNotice } from '@/components/shared/primitives'
import { KpiCards } from '@/components/dashboard/kpi-cards'
import { ActiveReportsTable } from '@/components/dashboard/active-reports-table'
import { UpcomingDeadlines } from '@/components/dashboard/upcoming-deadlines'
import { RecentActivity } from '@/components/dashboard/recent-activity'
import { MyReviewTasks } from '@/components/dashboard/my-review-tasks'

export const metadata: Metadata = { title: 'Overview' }

export default function DashboardPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Overview"
        description="Monitor your regulatory reporting activities and ongoing PSUR work."
        actions={
          <Button render={<Link href="/psur/new" />}>
            <Plus data-icon="inline-start" /> Create PSUR
          </Button>
        }
      />
      <SampleDataNotice />
      <KpiCards />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <ActiveReportsTable />
          <RecentActivity />
        </div>
        <div className="flex min-w-0 flex-col gap-6">
          <MyReviewTasks />
          <UpcomingDeadlines />
        </div>
      </div>
    </PageContainer>
  )
}
