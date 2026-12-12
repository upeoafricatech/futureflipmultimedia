import { Timeline } from "@/components/public/timeline";
import type { DancePlusStage } from "@/components/public/dance-plus/content";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function utcDay(iso: string): number | null {
  const match = ISO_DATE.exec(iso);
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = Date.UTC(year, month - 1, day);
  const check = new Date(utc);

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  return utc;
}

/**
 * Returns a stage id only when that stage has a real start and end date
 * and today falls inside the window. Month labels alone never match.
 */
export function activeStageId(
  stages: readonly DancePlusStage[],
  today?: Date,
): string | null {
  const dated = stages.filter((stage) => stage.startsOn && stage.endsOn);
  if (dated.length === 0) {
    return null;
  }

  const now = today ?? new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());

  for (const stage of dated) {
    const start = utcDay(stage.startsOn ?? "");
    const end = utcDay(stage.endsOn ?? "");
    if (start === null || end === null) {
      continue;
    }
    if (todayUtc >= start && todayUtc <= end) {
      return stage.id;
    }
  }

  return null;
}

export function DancePlusTimeline({
  stages,
}: {
  stages: readonly DancePlusStage[];
}) {
  const currentId = activeStageId(stages);

  return (
    <Timeline
      scrollFill
      className="max-md:[&_h3]:text-2xl motion-reduce:[&>li]:opacity-100! motion-reduce:[&>li]:transform-none!"
      items={stages.map((stage) => ({
        id: stage.id,
        meta: stage.when,
        title: stage.title,
        body: stage.detail,
        active: stage.id === currentId,
      }))}
    />
  );
}
