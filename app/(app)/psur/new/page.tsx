import type { Metadata } from 'next'
import { PageContainer } from '@/components/layout/page-container'
import { PageHeader } from '@/components/shared/primitives'
import { CreatePsurWizard } from '@/components/psur/create-wizard/create-psur-wizard'

export const metadata: Metadata = { title: 'Create PSUR' }

export default function NewPsurPage() {
  return (
    <PageContainer className="max-w-5xl">
      <PageHeader
        title="Create PSUR workspace"
        description="Enter what you know. Anything you leave blank stays explicitly marked as not provided and is never treated as NIL."
      />
      <CreatePsurWizard />
    </PageContainer>
  )
}
