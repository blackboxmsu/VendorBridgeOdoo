// ── Currency formatter ─────────────────────────────────────────────────────
export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

// ── Date formatter ─────────────────────────────────────────────────────────
export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export const timeAgo = (d) => {
  if (!d) return '';
  const diff = Date.now() - new Date(d).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
};

// ── Class name helper ──────────────────────────────────────────────────────
export const cn = (...classes) => classes.filter(Boolean).join(' ');

// ── Status config ──────────────────────────────────────────────────────────────
export const STATUS_MAP = {
  active:    { label: 'Active',    cls: 'badge-green' },
  pending:   { label: 'Pending',   cls: 'badge-yellow' },
  blocked:   { label: 'Blocked',   cls: 'badge-red' },
  draft:     { label: 'Draft',     cls: 'badge-gray' },
  published: { label: 'Published', cls: 'badge-blue' },
  closed:    { label: 'Closed',    cls: 'badge-gray' },
  awarded:   { label: 'Awarded',   cls: 'badge-green' },
  submitted: { label: 'Submitted', cls: 'badge-blue' },
  accepted:  { label: 'Accepted',  cls: 'badge-green' },
  rejected:  { label: 'Rejected',  cls: 'badge-red' },
  issued:    { label: 'Issued',    cls: 'badge-blue' },
  delivered: { label: 'Delivered', cls: 'badge-green' },
  cancelled: { label: 'Cancelled', cls: 'badge-red' },
  approved:  { label: 'Approved',  cls: 'badge-green' },
  paid:      { label: 'Paid',      cls: 'badge-green' },
  overdue:   { label: 'Overdue',   cls: 'badge-red' },
  l1_review: { label: 'L1 Review', cls: 'badge-yellow' },
  l2_approval: { label: 'L2 Approval', cls: 'badge-yellow' },
  generate_po: { label: 'Generate PO', cls: 'badge-blue' },
};

export const getStatusConfig = (s) => STATUS_MAP[s] || { label: s || '—', cls: 'badge-gray' };

// ── Aliases for backward compatibility ────────────────────────────────────────
export const statusBadge = (s) => (STATUS_MAP[s] || { cls: 'badge-gray' }).cls;
export const statusLabel = (s) => (STATUS_MAP[s] || { label: s || '—' }).label;

