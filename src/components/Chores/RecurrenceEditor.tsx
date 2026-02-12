import { useMemo } from 'react';
import { RRule } from 'rrule';
import { Select } from '../common/Select';
import { Input } from '../common/Input';
import { buildRRuleString, type RecurrenceFormState } from '../../utils/recurrence';

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const FREQUENCY_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

const END_OPTIONS = [
  { value: 'never', label: 'Never' },
  { value: 'count', label: 'After N occurrences' },
  { value: 'until', label: 'On date' },
];

const MONTHLY_OPTIONS = [
  { value: 'dayOfMonth', label: 'Day of month' },
  { value: 'nthWeekday', label: 'Nth weekday' },
];

interface RecurrenceEditorProps {
  value: RecurrenceFormState;
  onChange: (value: RecurrenceFormState) => void;
  startDate: Date;
}

export function RecurrenceEditor({ value, onChange, startDate }: RecurrenceEditorProps) {
  const update = (partial: Partial<RecurrenceFormState>) => {
    onChange({ ...value, ...partial });
  };

  const preview = useMemo(() => {
    try {
      const rruleStr = buildRRuleString(value, startDate);
      const rule = RRule.fromString(rruleStr);
      return rule.toText();
    } catch {
      return '';
    }
  }, [value, startDate]);

  const frequencyLabel = value.interval === 1
    ? value.frequency.replace('ly', '')
    : `${value.frequency.replace('ly', '')}s`;

  return (
    <div className="border border-gray-200 rounded-lg p-4 space-y-4 bg-gray-50">
      <div className="grid grid-cols-2 gap-3">
        <Select
          id="rec-freq"
          label="Frequency"
          options={FREQUENCY_OPTIONS}
          value={value.frequency}
          onChange={(e) => update({ frequency: e.target.value as RecurrenceFormState['frequency'] })}
        />
        <Input
          id="rec-interval"
          label={`Every N ${frequencyLabel}`}
          type="number"
          min={1}
          max={99}
          value={value.interval}
          onChange={(e) => update({ interval: Math.max(1, parseInt(e.target.value) || 1) })}
        />
      </div>

      {value.frequency === 'weekly' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Days of week</label>
          <div className="flex gap-1">
            {WEEKDAY_LABELS.map((label, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const weekdays = value.weekdays.includes(idx)
                    ? value.weekdays.filter((d) => d !== idx)
                    : [...value.weekdays, idx].sort();
                  update({ weekdays });
                }}
                className={`w-10 h-10 rounded-lg text-xs font-medium transition-colors ${
                  value.weekdays.includes(idx)
                    ? 'bg-blue-600 text-white'
                    : 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {value.frequency === 'monthly' && (
        <Select
          id="rec-monthly-mode"
          label="Monthly mode"
          options={MONTHLY_OPTIONS}
          value={value.monthlyMode}
          onChange={(e) => update({ monthlyMode: e.target.value as 'dayOfMonth' | 'nthWeekday' })}
        />
      )}

      <div className="space-y-2">
        <Select
          id="rec-end"
          label="Ends"
          options={END_OPTIONS}
          value={value.endMode}
          onChange={(e) => update({ endMode: e.target.value as RecurrenceFormState['endMode'] })}
        />
        {value.endMode === 'count' && (
          <Input
            id="rec-count"
            type="number"
            min={1}
            max={999}
            value={value.count}
            onChange={(e) => update({ count: Math.max(1, parseInt(e.target.value) || 1) })}
            placeholder="Number of occurrences"
          />
        )}
        {value.endMode === 'until' && (
          <Input
            id="rec-until"
            type="date"
            value={value.until}
            onChange={(e) => update({ until: e.target.value })}
          />
        )}
      </div>

      {preview && (
        <div className="text-sm text-blue-700 bg-blue-50 rounded-lg p-3 border border-blue-200">
          <span className="font-medium">Preview:</span>{' '}
          <span className="capitalize">{preview}</span>
        </div>
      )}
    </div>
  );
}
