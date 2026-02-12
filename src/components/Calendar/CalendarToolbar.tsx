import type { ToolbarProps } from 'react-big-calendar';
import { Button } from '../common/Button';
import type { CalendarEvent } from '../../types';

export function CalendarToolbar({ label, onNavigate, onView, view }: ToolbarProps<CalendarEvent>) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2">
        <Button variant="secondary" size="sm" onClick={() => onNavigate('TODAY')}>
          Today
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onNavigate('PREV')}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </Button>
        <Button variant="ghost" size="sm" onClick={() => onNavigate('NEXT')}>
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </Button>
        <span className="text-lg font-semibold text-gray-900 ml-2">{label}</span>
      </div>

      <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
        {(['month', 'week', 'day'] as const).map((v) => (
          <button
            key={v}
            onClick={() => onView(v)}
            className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
              view === v
                ? 'bg-white text-gray-900 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {v.charAt(0).toUpperCase() + v.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
