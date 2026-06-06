import { Link } from 'react-router-dom';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from 'recharts';
import {
  FileText, Clock, ShoppingCart, AlertTriangle,
  Plus, Store, Receipt, TrendingUp, ArrowRight
} from 'lucide-react';
import { useGetDashboardQuery } from '../store/api/dashboardApi';
import { formatCurrency, formatDate, timeAgo } from '../lib/utils';
import { StatCard, Card, CardHeader, CardTitle, CardContent, LoadingPage, Badge } from '../components/shared';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-lg px-3 py-2 text-xs shadow-2xl">
      <p className="text-[hsl(var(--muted-foreground))] mb-1">{label}</p>
      <p className="text-emerald-400 font-semibold">{formatCurrency(payload[0]?.value)}</p>
    </div>
  );
};

export default function Dashboard() {
  const { data: res, isLoading } = useGetDashboardQuery();

  if (isLoading) return <LoadingPage />;
  const d = res?.data || {};

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">
            Welcome back! Here's your procurement overview.
          </p>
        </div>
        <Link to="/rfqs" id="new-rfq-btn" className="btn-primary">
          <Plus size={16} /> New RFQ
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active RFQs" value={d.activeRFQs ?? 0} icon={FileText} color="blue" subtitle="Currently published" />
        <StatCard title="Pending Approvals" value={d.pendingApprovals ?? 0} icon={Clock} color="yellow" subtitle="Awaiting review" />
        <StatCard title="POs This Month" value={d.monthlyPOs ?? 0} icon={ShoppingCart} color="emerald" subtitle="Purchase orders issued" />
        <StatCard title="Overdue Invoices" value={d.overdueInvoices ?? 0} icon={AlertTriangle} color="red" subtitle="Require attention" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader><CardTitle>Spending Trend (6 months)</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={210}>
              <AreaChart data={d.spendingTrend || []}>
                <defs>
                  <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(216 34% 17%)" />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} fill="url(#spendGrad)" dot={{ fill: '#10b981', r: 3 }} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Top Vendors by Value</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={210}>
              <BarChart data={d.vendorPerf || []} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(216 34% 17%)" />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" width={90} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="totalValue" fill="#10b981" radius={[0, 4, 4, 0]} maxBarSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent POs */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Purchase Orders</CardTitle>
            <Link to="/purchase-orders" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))]">
                  {['PO Number', 'Vendor', 'Amount', 'Status'].map(h => (
                    <th key={h} className="text-left px-4 py-2.5 text-xs font-semibold text-[hsl(var(--muted-foreground))]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(d.recentPOs || []).length === 0 ? (
                  <tr><td colSpan={4} className="text-center py-8 text-[hsl(var(--muted-foreground))] text-sm">No purchase orders yet</td></tr>
                ) : (d.recentPOs || []).map(po => (
                  <tr key={po._id} className="table-row">
                    <td className="px-4 py-3 font-mono text-xs text-emerald-400">{po.poNumber}</td>
                    <td className="px-4 py-3 text-[hsl(var(--foreground))]">{po.vendor?.vendorName}</td>
                    <td className="px-4 py-3 text-[hsl(var(--foreground))]">{formatCurrency(po.grandTotal)}</td>
                    <td className="px-4 py-3"><Badge status={po.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Activity</CardTitle>
            <Link to="/activity-logs" className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
              View all <ArrowRight size={12} />
            </Link>
          </CardHeader>
          <div className="divide-y divide-[hsl(var(--border))]">
            {(d.recentLogs || []).length === 0 ? (
              <div className="text-center py-8 text-[hsl(var(--muted-foreground))] text-sm">No activity yet</div>
            ) : (d.recentLogs || []).map((log, i) => (
              <div key={log._id || i} className="px-4 py-3 flex items-start gap-3 hover:bg-[hsl(var(--accent))]/20 transition-colors">
                <div className="w-7 h-7 rounded-full bg-emerald-500/20 flex items-center justify-center text-xs font-bold text-emerald-400 flex-shrink-0 mt-0.5">
                  {log.user?.firstName?.[0] || '?'}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[hsl(var(--foreground))]">{log.action}</p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))] truncate">{log.details}</p>
                  <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-0.5">{timeAgo(log.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader><CardTitle>Quick Actions</CardTitle></CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: Plus, label: 'Create RFQ', to: '/rfqs', color: 'text-blue-400 bg-blue-500/20', id: 'qa-rfq' },
              { icon: Store, label: 'Add Vendor', to: '/vendors', color: 'text-emerald-400 bg-emerald-500/20', id: 'qa-vendor' },
              { icon: Receipt, label: 'View Invoices', to: '/invoices', color: 'text-yellow-400 bg-yellow-500/20', id: 'qa-invoices' },
              { icon: TrendingUp, label: 'View Reports', to: '/reports', color: 'text-purple-400 bg-purple-500/20', id: 'qa-reports' },
            ].map(a => (
              <Link key={a.label} id={a.id} to={a.to}
                className="flex flex-col items-center gap-2.5 p-4 bg-[hsl(var(--secondary))] hover:bg-[hsl(var(--accent))] rounded-xl border border-[hsl(var(--border))] hover:border-emerald-500/30 transition-all group">
                <div className={`p-3 rounded-xl ${a.color} group-hover:scale-110 transition-transform`}>
                  <a.icon size={20} />
                </div>
                <span className="text-xs font-medium text-[hsl(var(--foreground))]">{a.label}</span>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
