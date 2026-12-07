import { Clock } from "lucide-react";
import type { Task } from "../data/tasks";
import { slaSecs, formatClock, slaColor, slaTotalSecs } from "../data/attention";

/** live SLA countdown to zero, then negative. Callers should run useClock(). */
export function SlaClock({ task, className = "" }: { task: Pick<Task, "sla" | "priority">; className?: string }) {
  const secs = slaSecs(task.sla);
  if (secs === null)
    return <span className={`inline-flex items-center gap-1 whitespace-nowrap text-[12px] text-ink-secondary ${className}`}><Clock className="h-4 w-4" strokeWidth={2.5} /> {task.sla.text}</span>;
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap font-display text-[14px] font-semibold tabular-nums ${className}`} style={{ color: slaColor(secs, slaTotalSecs(task)) }}>
      <Clock className="h-4 w-4" strokeWidth={2.5} />
      <span>{formatClock(secs)}</span>
    </span>
  );
}
