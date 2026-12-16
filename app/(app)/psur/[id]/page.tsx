import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ReportWorkspace } from '@/components/psur/workspace/report-workspace'
import { getReport, getSectionStates } from '@/lib/mock-data/reports'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  return { title: getReport(id)?.title ?? 'Report not found' }
}

export default async function PsurWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const report = getReport(id)
  if (!report) notFound()
  return <ReportWorkspace report={report} initialSections={getSectionStates(report)} />
}
