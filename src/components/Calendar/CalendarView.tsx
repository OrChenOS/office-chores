import { useState, useCallback, useMemo } from 'react';
import { Calendar, dateFnsLocalizer, type SlotInfo, type View } from 'react-big-calendar';
import { format, parse, startOfWeek, getDay, startOfMonth, endOfMonth, addMonths, subMonths, startOfDay, endOfDay, startOfISOWeek, endOfISOWeek } from 'date-fns';
import { enUS } from 'date-fns/locale/en-US';
import { useCalendarEvents } from '../../hooks/useCalendarEvents';
import { useTeamColors } from '../../hooks/useTeamColors';
import { CalendarToolbar } from './CalendarToolbar';
import type { CalendarEvent } from '../../types';

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
  getDay,
  locales: { 'en-US': enUS },
});

interface CalendarViewProps {
  onSelectSlot: (slotInfo: SlotInfo) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

export function CalendarView({ onSelectSlot, onSelectEvent }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<View>('month');
  const { getColor } = useTeamColors();

  // Compute the visible range with buffer for calendar rendering
  const { rangeStart, rangeEnd } = useMemo(() => {
    let start: Date;
    let end: Date;
    if (view === 'month') {
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);
      // Include surrounding weeks shown in month view
      start = startOfISOWeek(subMonths(monthStart, 1));
      end = endOfISOWeek(addMonths(monthEnd, 1));
    } else if (view === 'week') {
      start = startOfISOWeek(currentDate);
      end = endOfISOWeek(currentDate);
    } else {
      start = startOfDay(currentDate);
      end = endOfDay(currentDate);
    }
    return { rangeStart: start, rangeEnd: end };
  }, [currentDate, view]);

  const events = useCalendarEvents(rangeStart, rangeEnd);

  const eventPropGetter = useCallback(
    (event: CalendarEvent) => {
      const color = getColor(event.assigneeId);
      return {
        className: event.isCompleted ? 'event-completed' : '',
        style: {
          backgroundColor: color.bg,
          color: color.text,
          borderColor: color.border,
          borderWidth: '1px',
          borderStyle: 'solid',
        },
      };
    },
    [getColor]
  );

  return (
    <div className="h-full">
      <Calendar<CalendarEvent>
        localizer={localizer}
        events={events}
        date={currentDate}
        onNavigate={setCurrentDate}
        view={view}
        onView={setView}
        selectable
        onSelectSlot={onSelectSlot}
        onSelectEvent={onSelectEvent}
        eventPropGetter={eventPropGetter}
        components={{
          toolbar: CalendarToolbar,
        }}
        style={{ height: '100%' }}
        popup
      />
    </div>
  );
}
