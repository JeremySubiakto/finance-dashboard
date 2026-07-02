import type { ReactNode } from 'react';

interface CardProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Removes default padding (for charts that bleed to the edge). */
  bare?: boolean;
}

/** Standard surface card with an optional title row. */
export function Card({ title, subtitle, action, children, className = '', bare }: CardProps) {
  return (
    <section className={`card flex flex-col ${className}`}>
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="card-title">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-content-subtle">{subtitle}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      <div className={bare ? '' : 'flex-1'}>{children}</div>
    </section>
  );
}
