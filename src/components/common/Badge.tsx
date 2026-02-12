interface BadgeProps {
  color: { bg: string; border: string; text: string };
  children: React.ReactNode;
  className?: string;
}

export function Badge({ color, children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}
      style={{
        backgroundColor: color.bg,
        color: color.text,
        border: `1px solid ${color.border}`,
      }}
    >
      {children}
    </span>
  );
}
