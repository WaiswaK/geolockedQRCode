interface StatusPillProps {
  tone: "success" | "warning" | "danger" | "neutral";
  label: string;
}

export function StatusPill({ tone, label }: StatusPillProps) {
  return <span className={`status-pill status-pill--${tone}`}>{label}</span>;
}
