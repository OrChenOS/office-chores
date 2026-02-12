import { useMemo } from 'react';
import { useChoreStore } from '../store/useChoreStore';
import { expandOccurrences } from '../utils/recurrence';
import type { CalendarEvent } from '../types';

export function useCalendarEvents(rangeStart: Date, rangeEnd: Date): CalendarEvent[] {
  const chores = useChoreStore((s) => s.chores);
  const completions = useChoreStore((s) => s.completions);

  return useMemo(() => {
    const events: CalendarEvent[] = [];

    for (const chore of chores) {
      if (chore.isRecurring && chore.rruleString) {
        const occurrences = expandOccurrences(chore.rruleString, rangeStart, rangeEnd);
        for (const date of occurrences) {
          const occurrenceDate = date.toISOString();
          const choreDuration = new Date(chore.endDate).getTime() - new Date(chore.startDate).getTime();
          const end = new Date(date.getTime() + choreDuration);

          const completion = completions.find(
            (c) => c.choreId === chore.id && c.occurrenceDate === occurrenceDate
          );

          events.push({
            id: `${chore.id}_${occurrenceDate}`,
            choreId: chore.id,
            title: chore.title,
            description: chore.description,
            start: date,
            end,
            assigneeId: chore.assigneeId,
            isCompleted: !!completion,
            completionId: completion?.id ?? null,
            occurrenceDate,
          });
        }
      } else {
        const start = new Date(chore.startDate);
        const end = new Date(chore.endDate);
        // Check if the one-time chore falls in range
        if (start <= rangeEnd && end >= rangeStart) {
          const occurrenceDate = start.toISOString();
          const completion = completions.find(
            (c) => c.choreId === chore.id && c.occurrenceDate === occurrenceDate
          );

          events.push({
            id: `${chore.id}_${occurrenceDate}`,
            choreId: chore.id,
            title: chore.title,
            description: chore.description,
            start,
            end,
            assigneeId: chore.assigneeId,
            isCompleted: !!completion,
            completionId: completion?.id ?? null,
            occurrenceDate,
          });
        }
      }
    }

    return events;
  }, [chores, completions, rangeStart, rangeEnd]);
}
