import type { ReactNode } from 'react';

interface SectionProps {
  title: string;
  children: ReactNode;
  className?: string;
}

/** A labeled band of the dashboard with a responsive card grid inside. */
export function Section({ title, children, className = '' }: SectionProps) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 px-1 text-xs font-semibold uppercase tracking-wider text-content-subtle">
        {title}
      </h2>
      <div className={className}>{children}</div>
    </section>
  );
}
