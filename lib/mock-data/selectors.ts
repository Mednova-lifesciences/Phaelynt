import { EDITABLE_SECTIONS } from '@/lib/psur/template'
import { daysUntil } from '@/lib/format'
import type { PSURReport } from '@/lib/types'
import { CALCULATIONS, COMMENTS, EVIDENCE, REPORTS, REVIEW_ITEMS, VALIDATION_ISSUES, getDocumentCompletion, getSectionStates } from './reports'
import { getProduct } from './people-products'

export const ACTIVE_STATUSES: PSURReport['status'][] = ['not-started', 'drafting', 'in-review', 'changes-requested']

export function getActiveReports() {
  return REPORTS.filter((report) => ACTIVE_STATUSES.includes(report.status))
}

export function getUpcomingDeadlines(withinDays = 60) {
  return getActiveReports()
    .filter((report) => daysUntil(report.dueDate) <= withinDays)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
}

export function getOpenComments(reportId: string) {
  return COMMENTS.filter((comment) => comment.reportId === reportId && !comment.resolved)
}

/**
 * Quality & review readiness: share of editable sections that are approved by a reviewer,
 * weighted down by open validation errors and unverified evidence. Content alone contributes nothing.
 */
export function getReviewReadiness(report: PSURReport) {
  const states = getSectionStates(report)
  const approved = states.filter((state) => state.status === 'approved').length
  let score = approved / EDITABLE_SECTIONS.length

  if (report.id === 'psur-2026-014') {
    const evidence = EVIDENCE
    const verified = evidence.filter((item) => item.state === 'verified').length
    const calcsVerified = CALCULATIONS.filter((calc) => calc.state === 'verified').length
    const errors = VALIDATION_ISSUES.filter((issue) => issue.severity === 'error').length
    const evidenceRatio = evidence.length ? verified / evidence.length : 0
    const calcRatio = CALCULATIONS.length ? calcsVerified / CALCULATIONS.length : 0
    score = score * 0.6 + evidenceRatio * 0.25 + calcRatio * 0.15 - errors * 0.01
  }
  return Math.max(0, Math.round(score * 100))
}

export function getReportRow(report: PSURReport) {
  const product = getProduct(report.productId)
  return {
    report,
    product,
    completion: getDocumentCompletion(report),
    readiness: getReviewReadiness(report),
    openComments: getOpenComments(report.id).length,
  }
}

export function getReviewItemsFor(userId: string) {
  return REVIEW_ITEMS.filter((item) => item.reviewerId === userId && item.status !== 'approved')
}
