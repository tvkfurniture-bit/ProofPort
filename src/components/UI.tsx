import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpDown, ChevronLeft, ChevronRight, Inbox, Loader2, Search, X } from 'lucide-react';

// --- Button ---
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'verified' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  children,
  className = '',
  disabled,
  ...rest
}) => {
  const variants = {
    primary:
      'bg-cobalt-600 text-white hover:bg-cobalt-700 dark:bg-sky-500 dark:text-slate-950 dark:hover:bg-sky-400 shadow-sm',
    secondary:
      'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800',
    verified:
      'bg-verified-600 text-white hover:bg-verified-700 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400 shadow-sm',
    ghost:
      'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800',
    danger:
      'bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-400 shadow-sm'
  }[variant];

  const sizes = {
    sm: 'h-9 px-3 text-xs gap-1.5',
    md: 'h-10 px-4 text-sm gap-2',
    lg: 'h-12 px-6 text-base gap-2.5'
  }[size];

  return (
    <button
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center rounded-xl font-semibold transition duration-150 disabled:cursor-not-allowed disabled:opacity-55 ${variants} ${sizes} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : icon}
      <span>{children}</span>
    </button>
  );
};

// --- Card ---
interface CardProps {
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ title, subtitle, action, children, className = '' }) => (
  <section className={`surface-card rounded-2xl p-5 shadow-card sm:p-6 ${className}`}>
    {(title || action) && (
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          {title && <h3 className="font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">{title}</h3>}
          {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    )}
    {children}
  </section>
);

// --- KPI Card ---
interface KpiCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon?: React.ReactNode;
  tone?: 'cobalt' | 'verified' | 'amber' | 'slate';
}

export const KpiCard: React.FC<KpiCardProps> = ({ label, value, hint, icon, tone = 'cobalt' }) => {
  const accent = {
    cobalt: 'bg-cobalt-50 text-cobalt-600 dark:bg-sky-950/60 dark:text-sky-400',
    verified: 'bg-verified-50 text-verified-600 dark:bg-teal-950/60 dark:text-teal-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400',
    slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
  }[tone];

  return (
    <div className="surface-card rounded-2xl p-5 shadow-card">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white sm:text-3xl">
            {value}
          </p>
          {hint && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>}
        </div>
        {icon && <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${accent}`}>{icon}</div>}
      </div>
    </div>
  );
};

// --- Status Badge ---
export const StatusBadge: React.FC<{ status: string; className?: string }> = ({ status, className = '' }) => {
  const norm = String(status || 'UNKNOWN').toUpperCase();
  let tone = 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';

  if (['VERIFIED', 'PASSED', 'PAID', 'ACTIVE', 'HIRED', 'DONE', 'RESOLVED', 'SENT', 'SUCCESS'].includes(norm)) {
    tone = 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800';
  } else if (
    [
      'PENDING',
      'PENDING_ASSESSMENT',
      'PASS_PENDING_ADMIN',
      'HIRE_PENDING_ADMIN',
      'PAYMENT_SUBMITTED',
      'ISSUED',
      'SCHEDULED',
      'INTERVIEW_REQUESTED',
      'OFFERED',
      'IN_PROGRESS'
    ].includes(norm)
  ) {
    tone = 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800';
  } else if (['EXPIRED', 'REJECTED', 'FAILED', 'VOID', 'SUSPENDED', 'PAST_DUE', 'DECLINED', 'ERROR'].includes(norm)) {
    tone = 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800';
  } else if (['SHORTLISTED', 'PILOT', 'GROWTH', 'ENTERPRISE'].includes(norm)) {
    tone = 'bg-cobalt-50 text-cobalt-700 border-cobalt-100 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800';
  }

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-tight ${tone} ${className}`}
    >
      {norm.replace(/_/g, ' ')}
    </span>
  );
};

// --- Modal ---
interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-xl'
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-heading"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className={`flex max-h-[90vh] w-full flex-col rounded-2xl border border-slate-200 bg-white shadow-elevated dark:border-slate-800 dark:bg-slate-900 ${maxWidth}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div>
            <h3 id="modal-heading" className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {title}
            </h3>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-6">{children}</div>
      </div>
    </div>
  );
};

// --- Empty State & Skeleton ---
export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}> = ({ title, description, action, icon }) => (
  <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 px-6 py-10 text-center dark:border-slate-700">
    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
      {icon || <Inbox className="h-6 w-6" />}
    </div>
    <h4 className="font-display text-base font-bold text-slate-900 dark:text-white">{title}</h4>
    <p className="mt-1 max-w-md text-sm text-slate-500 dark:text-slate-400">{description}</p>
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const SkeletonBlock: React.FC<{ className?: string }> = ({ className = 'h-24 w-full' }) => (
  <div className={`animate-pulse rounded-xl bg-slate-200/80 dark:bg-slate-800 ${className}`} aria-hidden="true" />
);

// --- Form Controls ---
interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  helper?: string;
}

export const FormInput: React.FC<FormInputProps> = ({ label, error, helper, id, className = '', ...rest }) => {
  const inputId = id || `inp-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <input
        id={inputId}
        className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 transition placeholder:text-slate-400 dark:bg-slate-950 dark:text-slate-100 ${
          error
            ? 'border-red-500 focus:border-red-600'
            : 'border-slate-300 focus:border-cobalt-600 dark:border-slate-700 dark:focus:border-sky-400'
        }`}
        {...rest}
      />
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
      {!error && helper && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{helper}</p>}
    </div>
  );
};

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
}

export const FormSelect: React.FC<FormSelectProps> = ({ label, error, id, children, className = '', ...rest }) => {
  const selectId = id || `sel-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  return (
    <div className={className}>
      <label htmlFor={selectId} className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <select
        id={selectId}
        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        {...rest}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({ label, error, id, className = '', ...rest }) => {
  const areaId = id || `txt-${label.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
  return (
    <div className={className}>
      <label htmlFor={areaId} className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <textarea
        id={areaId}
        className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        {...rest}
      />
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};

// --- DataTable ---
export interface DataColumn<T> {
  key: string;
  header: string;
  sortValue?: (row: T) => string | number;
  render: (row: T) => React.ReactNode;
  className?: string;
}

export function DataTable<T>({
  rows,
  columns,
  searchPlaceholder = 'Filter records...',
  searchableText,
  pageSize = 8,
  emptyTitle = 'No matching records',
  emptyDescription = 'Records will appear here once created.'
}: {
  rows: T[];
  columns: DataColumn<T>[];
  searchPlaceholder?: string;
  searchableText?: (row: T) => string;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [query, setQuery] = useState('');
  const [sortCol, setSortCol] = useState<string>('');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = rows;
    if (q) {
      list = rows.filter((r) =>
        (searchableText ? searchableText(r) : JSON.stringify(r)).toLowerCase().includes(q)
      );
    }
    if (sortCol) {
      const col = columns.find((c) => c.key === sortCol);
      if (col && col.sortValue) {
        const getter = col.sortValue;
        list = [...list].sort((a, b) => {
          const av = getter(a);
          const bv = getter(b);
          if (av < bv) return sortAsc ? -1 : 1;
          if (av > bv) return sortAsc ? 1 : -1;
          return 0;
        });
      }
    }
    return list;
  }, [rows, query, sortCol, sortAsc, columns, searchableText]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleSort = (key: string) => {
    if (sortCol === key) setSortAsc((p) => !p);
    else {
      setSortCol(key);
      setSortAsc(true);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </div>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {filtered.length} record{filtered.length === 1 ? '' : 's'}
        </span>
      </div>

      {visible.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 dark:bg-slate-900/70">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 ${col.className || ''}`}
                  >
                    {col.sortValue ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white"
                      >
                        <span>{col.header}</span>
                        <ArrowUpDown className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-950/40">
              {visible.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                  {columns.map((col) => (
                    <td key={col.key} className={`px-4 py-3 align-middle text-slate-700 dark:text-slate-200 ${col.className || ''}`}>
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-1 text-xs text-slate-600 dark:text-slate-400">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="rounded-lg border border-slate-300 p-1.5 disabled:opacity-40 dark:border-slate-700"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="rounded-lg border border-slate-300 p-1.5 disabled:opacity-40 dark:border-slate-700"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// --- Custom SVG Charts (zero heavy dependencies) ---
export const SimpleBarChart: React.FC<{
  data: Array<{ label: string; value: number; target?: number; color?: string }>;
}> = ({ data }) => {
  const maxVal = Math.max(1, ...data.map((d) => Math.max(d.value, d.target || 0)));
  return (
    <div className="space-y-3" role="img" aria-label="Bar chart breakdown">
      {data.map((item) => {
        const pct = Math.min(100, Math.round((item.value / maxVal) * 100));
        return (
          <div key={item.label} className="space-y-1">
            <div className="flex items-center justify-between text-xs font-medium">
              <span className="text-slate-700 dark:text-slate-300">{item.label}</span>
              <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                {item.value}
                {item.target ? ` / ${item.target}` : ''}
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${item.color || 'bg-cobalt-600 dark:bg-sky-400'}`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const DonutProgressChart: React.FC<{
  value: number;
  max: number;
  label: string;
  sublabel?: string;
  colorClass?: string;
}> = ({ value, max, label, sublabel, colorClass = 'stroke-cobalt-600 dark:stroke-sky-400' }) => {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-24 w-24 shrink-0">
        <svg viewBox="0 0 96 96" className="h-24 w-24 -rotate-90" aria-hidden="true">
          <circle cx="48" cy="48" r={radius} strokeWidth="9" fill="none" className="stroke-slate-200 dark:stroke-slate-800" />
          <circle
            cx="48"
            cy="48"
            r={radius}
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className={`transition-all duration-500 ${colorClass}`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-display text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
          {pct}%
        </div>
      </div>
      <div>
        <p className="font-display text-sm font-bold text-slate-900 dark:text-white">{label}</p>
        <p className="mt-0.5 font-mono text-xs text-slate-500 dark:text-slate-400">
          {value} of {max} {sublabel || ''}
        </p>
      </div>
    </div>
  );
};
