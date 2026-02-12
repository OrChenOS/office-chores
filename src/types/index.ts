export interface TeamMember {
  id: string;
  name: string;
}

export interface Chore {
  id: string;
  title: string;
  description: string;
  assigneeId: string | null;
  startDate: string; // ISO string
  endDate: string; // ISO string
  isRecurring: boolean;
  rruleString: string | null;
}

export interface ChoreCompletion {
  id: string;
  choreId: string;
  occurrenceDate: string; // ISO string of the specific occurrence
  completedBy: string; // team member id
  completedAt: string; // ISO string
}

export interface CalendarEvent {
  id: string; // `${choreId}_${occurrenceDate}`
  choreId: string;
  title: string;
  description: string;
  start: Date;
  end: Date;
  assigneeId: string | null;
  isCompleted: boolean;
  completionId: string | null;
  occurrenceDate: string; // ISO string for completion tracking
}
