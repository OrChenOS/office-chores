import { RRule, type Options } from 'rrule';

export interface RecurrenceFormState {
  frequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  weekdays: number[]; // 0=Mon, 1=Tue, ..., 6=Sun (rrule convention)
  monthlyMode: 'dayOfMonth' | 'nthWeekday';
  endMode: 'never' | 'count' | 'until';
  count: number;
  until: string; // ISO date string
}

export const DEFAULT_RECURRENCE: RecurrenceFormState = {
  frequency: 'weekly',
  interval: 1,
  weekdays: [],
  monthlyMode: 'dayOfMonth',
  endMode: 'never',
  count: 10,
  until: '',
};

const FREQ_MAP = {
  daily: RRule.DAILY,
  weekly: RRule.WEEKLY,
  monthly: RRule.MONTHLY,
  yearly: RRule.YEARLY,
};

const WEEKDAY_MAP = [RRule.MO, RRule.TU, RRule.WE, RRule.TH, RRule.FR, RRule.SA, RRule.SU];

export function buildRRuleString(form: RecurrenceFormState, startDate: Date): string {
  const options: Partial<Options> = {
    freq: FREQ_MAP[form.frequency],
    interval: form.interval,
    dtstart: startDate,
  };

  if (form.frequency === 'weekly' && form.weekdays.length > 0) {
    options.byweekday = form.weekdays.map((d) => WEEKDAY_MAP[d]);
  }

  if (form.frequency === 'monthly' && form.monthlyMode === 'nthWeekday') {
    // e.g., first Monday: get the weekday and week number from start date
    const dayOfWeek = (startDate.getDay() + 6) % 7; // convert Sun=0 to Mon=0
    const weekNum = Math.ceil(startDate.getDate() / 7);
    options.byweekday = [WEEKDAY_MAP[dayOfWeek].nth(weekNum)];
  }

  if (form.endMode === 'count') {
    options.count = form.count;
  } else if (form.endMode === 'until' && form.until) {
    options.until = new Date(form.until);
  }

  const rule = new RRule(options);
  return rule.toString();
}

export function expandOccurrences(
  rruleString: string,
  rangeStart: Date,
  rangeEnd: Date
): Date[] {
  const rule = RRule.fromString(rruleString);
  return rule.between(rangeStart, rangeEnd, true);
}

export function getRRuleText(rruleString: string): string {
  try {
    const rule = RRule.fromString(rruleString);
    return rule.toText();
  } catch {
    return 'Custom recurrence';
  }
}

export function parseRRuleToForm(rruleString: string): RecurrenceFormState {
  try {
    const rule = RRule.fromString(rruleString);
    const opts = rule.origOptions;

    const freqReverse: Record<number, RecurrenceFormState['frequency']> = {
      [RRule.DAILY]: 'daily',
      [RRule.WEEKLY]: 'weekly',
      [RRule.MONTHLY]: 'monthly',
      [RRule.YEARLY]: 'yearly',
    };

    const form: RecurrenceFormState = {
      ...DEFAULT_RECURRENCE,
      frequency: freqReverse[opts.freq as number] ?? 'weekly',
      interval: (opts.interval as number) ?? 1,
    };

    if (opts.byweekday) {
      const days = Array.isArray(opts.byweekday) ? opts.byweekday : [opts.byweekday];
      // Check if any have nth (monthly mode)
      const hasNth = days.some((d: any) => d.n);
      if (hasNth) {
        form.monthlyMode = 'nthWeekday';
      } else {
        form.weekdays = days.map((d: any) => (typeof d === 'number' ? d : d.weekday));
      }
    }

    if (opts.count) {
      form.endMode = 'count';
      form.count = opts.count as number;
    } else if (opts.until) {
      form.endMode = 'until';
      form.until = (opts.until as Date).toISOString().split('T')[0];
    }

    return form;
  } catch {
    return DEFAULT_RECURRENCE;
  }
}
