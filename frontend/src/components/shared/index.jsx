import { cn, statusBadge, statusLabel } from '../../lib/utils';
import { useDispatch, useSelector } from 'react-redux';
import { addToast, removeToast, selectToasts } from '../../store/slices/uiSlice';
import { CheckCircle, AlertTriangle, Info, XCircle } from 'lucide-react';
import { useEffect } from 'react';
import { Loader2, X, ChevronLeft, ChevronRight, Star } from 'lucide-react';

// ─── Button ───────────────────────────────────────────────────────────────────
export const Button = ({ children, variant = 'primary', className, loading, ...props }) => {
  const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    ghost: 'btn-ghost',
    danger: 'btn-danger',
  };
  return (
    <button className={cn(variants[variant], className)} disabled={loading || props.disabled} {...props}>
      {loading && <Loader2 size={14} className="animate-spin" />}
      {children}
    </button>
  );
};

// ─── Input ────────────────────────────────────────────────────────────────────
export const Input = ({ label, error, className, required, ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium text-[hsl(var(--foreground))]">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>}
    <input className={cn('input-field', error && 'border-red-500 focus:ring-red-500', className)} {...props} />
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

// ─── Select ───────────────────────────────────────────────────────────────────
export const Select = ({ label, error, options = [], className, required, placeholder, ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium text-[hsl(var(--foreground))]">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>}
    <select className={cn('input-field', error && 'border-red-500', className)} {...props}>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

// ─── Textarea ─────────────────────────────────────────────────────────────────
export const Textarea = ({ label, error, className, required, ...props }) => (
  <div className="flex flex-col gap-1.5">
    {label && <label className="text-sm font-medium text-[hsl(var(--foreground))]">{label}{required && <span className="text-red-400 ml-0.5">*</span>}</label>}
    <textarea className={cn('input-field resize-none', error && 'border-red-500', className)} rows={3} {...props} />
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

// ─── Card ─────────────────────────────────────────────────────────────────────
export const Card = ({ children, className, ...props }) => (
  <div className={cn('card', className)} {...props}>{children}</div>
);
export const CardHeader = ({ children, className }) => (
  <div className={cn('px-6 py-4 border-b border-[hsl(var(--border))]', className)}>{children}</div>
);
export const CardTitle = ({ children, className }) => (
  <h3 className={cn('text-base font-semibold text-[hsl(var(--foreground))]', className)}>{children}</h3>
);
export const CardContent = ({ children, className }) => (
  <div className={cn('p-6', className)}>{children}</div>
);

// ─── Badge ────────────────────────────────────────────────────────────────────
export const Badge = ({ children, status, variant }) => {
  const cls = status ? statusBadge(status) : (variant ? `badge-${variant}` : 'badge-gray');
  return <span className={cls}>{status ? statusLabel(status) : children}</span>;
};

// ─── Modal ────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, size = 'md' }) => {
  if (!open) return null;
  const sizes = { sm: 'max-w-md', md: 'max-w-2xl', lg: 'max-w-4xl', xl: 'max-w-6xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('relative bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl shadow-2xl w-full max-h-[90vh] overflow-auto', sizes[size])}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-[hsl(var(--border))] sticky top-0 bg-[hsl(var(--card))] z-10">
          <h2 className="text-lg font-semibold text-[hsl(var(--foreground))]">{title}</h2>
          <button onClick={onClose} className="btn-ghost p-1.5 rounded-lg">
            <X size={16} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
};

// ─── Table ────────────────────────────────────────────────────────────────────
export const Table = ({ columns, data, loading, emptyMessage = 'No data found', emptyIcon }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-sm">
      <thead>
        <tr className="border-b border-[hsl(var(--border))]">
          {columns.map(col => (
            <th key={col.key} className="text-left px-4 py-3 text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider whitespace-nowrap">
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {loading ? (
          Array(5).fill(0).map((_, i) => (
            <tr key={i} className="border-b border-[hsl(var(--border))]">
              {columns.map(col => (
                <td key={col.key} className="px-4 py-3">
                  <div className="h-4 skeleton rounded" />
                </td>
              ))}
            </tr>
          ))
        ) : !data?.length ? (
          <tr>
            <td colSpan={columns.length} className="text-center py-16 text-[hsl(var(--muted-foreground))]">
              <div className="flex flex-col items-center gap-2">
                {emptyIcon && <div className="text-4xl mb-1">{emptyIcon}</div>}
                <p className="text-sm">{emptyMessage}</p>
              </div>
            </td>
          </tr>
        ) : (
          data.map((row, i) => (
            <tr key={row._id || i} className="table-row">
              {columns.map(col => (
                <td key={col.key} className="px-4 py-3 text-[hsl(var(--foreground))] whitespace-nowrap">
                  {col.render ? col.render(row[col.key], row) : (row[col.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

// ─── Pagination ───────────────────────────────────────────────────────────────
export const Pagination = ({ page, pages, onChange }) => {
  if (!pages || pages <= 1) return null;
  return (
    <div className="flex items-center gap-2 justify-end pt-4">
      <button onClick={() => onChange(page - 1)} disabled={page <= 1} className="btn-ghost px-3 py-1.5 text-xs disabled:opacity-40">
        <ChevronLeft size={14} />
      </button>
      {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map(p => (
        <button key={p} onClick={() => onChange(p)}
          className={cn('px-3 py-1.5 rounded-lg text-xs font-medium transition-all', p === page ? 'bg-emerald-500 text-white' : 'btn-ghost')}>
          {p}
        </button>
      ))}
      <button onClick={() => onChange(page + 1)} disabled={page >= pages} className="btn-ghost px-3 py-1.5 text-xs disabled:opacity-40">
        <ChevronRight size={14} />
      </button>
    </div>
  );
};

// ─── Spinner ──────────────────────────────────────────────────────────────────
export const Spinner = ({ size = 24 }) => <Loader2 size={size} className="animate-spin text-emerald-500" />;

// ─── LoadingPage ──────────────────────────────────────────────────────────────
export const LoadingPage = () => (
  <div className="flex items-center justify-center h-64">
    <div className="flex flex-col items-center gap-3">
      <Spinner size={32} />
      <p className="text-sm text-[hsl(var(--muted-foreground))]">Loading...</p>
    </div>
  </div>
);

// ─── StatCard ─────────────────────────────────────────────────────────────────
export const StatCard = ({ title, value, icon: Icon, trend, color = 'emerald', subtitle }) => {
  const colors = {
    emerald: 'bg-emerald-500/20 text-emerald-400 glow-emerald',
    blue: 'bg-blue-500/20 text-blue-400 glow-blue',
    yellow: 'bg-yellow-500/20 text-yellow-400 glow-yellow',
    red: 'bg-red-500/20 text-red-400 glow-red',
    purple: 'bg-purple-500/20 text-purple-400',
  };
  return (
    <div className="stat-card animate-fadeIn">
      <div className="flex items-center justify-between">
        <span className="section-title">{title}</span>
        <div className={cn('p-2.5 rounded-xl', colors[color])}><Icon size={18} /></div>
      </div>
      <div className="text-3xl font-bold text-[hsl(var(--foreground))] mt-1">{value}</div>
      {subtitle && <div className="text-xs text-[hsl(var(--muted-foreground))]">{subtitle}</div>}
      {trend && <div className="text-xs text-[hsl(var(--muted-foreground))]">{trend}</div>}
    </div>
  );
};

// ─── EmptyState ───────────────────────────────────────────────────────────────
export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center py-16 text-center">
    <div className="p-4 bg-[hsl(var(--secondary))] rounded-2xl mb-4">
      <Icon size={32} className="text-[hsl(var(--muted-foreground))]" />
    </div>
    <h3 className="text-base font-semibold text-[hsl(var(--foreground))] mb-1">{title}</h3>
    <p className="text-sm text-[hsl(var(--muted-foreground))] mb-4 max-w-xs">{description}</p>
    {action}
  </div>
);

// ─── StarRating ───────────────────────────────────────────────────────────────
export const StarRating = ({ rating = 0, max = 5 }) => (
  <div className="flex gap-0.5">
    {Array.from({ length: max }, (_, i) => (
      <Star key={i} size={12} className={i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'} />
    ))}
  </div>
);

// ─── Alert ────────────────────────────────────────────────────────────────────
export const Alert = ({ type = 'error', children }) => {
  const styles = {
    error: 'bg-red-500/10 border-red-500/20 text-red-400',
    success: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
    warning: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-400',
    info: 'bg-blue-500/10 border-blue-500/20 text-blue-400',
  };
  return <div className={cn('border rounded-lg px-4 py-3 text-sm', styles[type])}>{children}</div>;
};

// ─── Confirm Dialog ───────────────────────────────────────────────────────────
export const ConfirmDialog = ({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', loading }) => (
  <Modal open={open} onClose={onClose} title={title} size="sm">
    <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">{message}</p>
    <div className="flex gap-3 justify-end">
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button variant="danger" onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
    </div>
  </Modal>
);

// ─── Search Input ─────────────────────────────────────────────────────────────
export const SearchInput = ({ value, onChange, placeholder = 'Search...', className }) => (
  <div className="relative">
    <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
    </svg>
    <input
      value={value} onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn('input-field pl-9', className)}
    />
  </div>
);

// ── ToastContainer ────────────────────────────────────────────────────────────
export const ToastContainer = () => {
  const toasts = useSelector(selectToasts);
  const dispatch = useDispatch();
  const icons = { success: CheckCircle, error: XCircle, warning: AlertTriangle, info: Info };
  const colors = {
    success: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    error:   'bg-red-500/10 border-red-500/30 text-red-400',
    warning: 'bg-yellow-500/10 border-yellow-500/30 text-yellow-400',
    info:    'bg-blue-500/10 border-blue-500/30 text-blue-400',
  };
  return (
    <div className="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => {
        const Icon = icons[t.type] || Info;
        return (
          <div key={t.id} className={cn('flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-sm pointer-events-auto min-w-[280px] max-w-sm animate-fadeIn', colors[t.type] || colors.info)}>
            <Icon size={16} className="flex-shrink-0" />
            <p className="text-sm flex-1">{t.message}</p>
            <button onClick={() => dispatch(removeToast(t.id))} className="opacity-60 hover:opacity-100"><X size={14} /></button>
          </div>
        );
      })}
    </div>
  );
};
