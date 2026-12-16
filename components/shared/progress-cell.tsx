import { Meter } from './primitives'

/** Two stacked meters so content completion is never read as review readiness. */
export function ProgressCell({ completion, readiness }: { completion: number; readiness: number }) {
  return (
    <div className="flex w-36 flex-col gap-1.5">
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Content</span>
          <span className="tabular font-medium text-foreground">{completion}%</span>
        </div>
        <Meter value={completion} label="Document completion" />
      </div>
      <div className="flex flex-col gap-0.5">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span>Reviewed</span>
          <span className="tabular font-medium text-foreground">{readiness}%</span>
        </div>
        <Meter value={readiness} tone="teal" label="Quality and review readiness" />
      </div>
    </div>
  )
}
