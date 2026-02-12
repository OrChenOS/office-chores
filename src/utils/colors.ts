const COLORS = [
  { bg: '#dbeafe', border: '#3b82f6', text: '#1e40af' }, // blue
  { bg: '#dcfce7', border: '#22c55e', text: '#166534' }, // green
  { bg: '#fef3c7', border: '#f59e0b', text: '#92400e' }, // amber
  { bg: '#fce7f3', border: '#ec4899', text: '#9d174d' }, // pink
  { bg: '#e0e7ff', border: '#6366f1', text: '#3730a3' }, // indigo
  { bg: '#fed7aa', border: '#f97316', text: '#9a3412' }, // orange
  { bg: '#ccfbf1', border: '#14b8a6', text: '#115e59' }, // teal
  { bg: '#ede9fe', border: '#8b5cf6', text: '#5b21b6' }, // violet
  { bg: '#fecdd3', border: '#f43f5e', text: '#9f1239' }, // rose
  { bg: '#d1fae5', border: '#10b981', text: '#065f46' }, // emerald
  { bg: '#e0f2fe', border: '#0ea5e9', text: '#075985' }, // sky
  { bg: '#fef9c3', border: '#eab308', text: '#854d0e' }, // yellow
  { bg: '#f3e8ff', border: '#a855f7', text: '#6b21a8' }, // purple
  { bg: '#cffafe', border: '#06b6d4', text: '#155e75' }, // cyan
  { bg: '#fee2e2', border: '#ef4444', text: '#991b1b' }, // red
];

const UNASSIGNED_COLOR = { bg: '#f3f4f6', border: '#9ca3af', text: '#4b5563' };

export function getColorForIndex(index: number) {
  return COLORS[index % COLORS.length];
}

export function getUnassignedColor() {
  return UNASSIGNED_COLOR;
}
