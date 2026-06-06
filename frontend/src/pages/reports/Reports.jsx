import { useState } from 'react';
import { useGetReportsQuery } from '../../store/api/reportApi';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';
import { BarChart3, Download, TrendingUp, Star } from 'lucide-react';
import { formatCurrency, cn } from '../../lib/utils';
import { Card, CardContent, CardHeader, CardTitle, LoadingPage, StatCard } from '../../components/shared';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444', '#06b6d4'];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-lg px-3 py-2 text-xs shadow-2xl">
      <p className="text-[hsl(var(--muted-foreground))] mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">
          {typeof p.value === 'number' && p.value > 1000 ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

export default function Reports() {
  const [dateRange, setDateRange] = useState({ from: '', to: '' });
  const { data: reportData, isLoading } = useGetReportsQuery(dateRange);
  const r = reportData?.data || {};

  const monthlyData = (r.monthlyTrend || []).map(m => ({
    month: `${m._id.month}/${m._id.year}`,
    spend: m.total, orders: m.count
  }));

  const invoiceStatusData = (r.invoiceStatus || []).map(s => ({
    name: s._id?.charAt(0).toUpperCase() + s._id?.slice(1),
    value: s.count, amount: s.total
  }));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">Procurement Insights</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <input type="date" value={dateRange.from} onChange={e => setDateRange(p => ({ ...p, from: e.target.value }))} className="input-field text-sm w-auto" />
          <span className="text-[hsl(var(--muted-foreground))] self-center text-sm">to</span>
          <input type="date" value={dateRange.to} onChange={e => setDateRange(p => ({ ...p, to: e.target.value }))} className="input-field text-sm w-auto" />
          <button className="btn-secondary text-sm"><Download size={14} /> Export</button>
        </div>
      </div>

      {isLoading ? <LoadingPage /> : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-emerald-500/20">
              <CardContent className="py-4 text-center">
                <div className="text-2xl font-bold text-emerald-400">{formatCurrency(r.totalSpend)}</div>
                <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Total Spend</div>
              </CardContent>
            </Card>
            <Card className="border-blue-500/20">
              <CardContent className="py-4 text-center">
                <div className="text-2xl font-bold text-blue-400">{r.vendorPerf?.filter(v => v.status === 'active').length || 0}</div>
                <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Active Vendors</div>
              </CardContent>
            </Card>
            <Card className="border-red-500/20">
              <CardContent className="py-4 text-center">
                <div className="text-2xl font-bold text-red-400">
                  {r.invoiceStatus?.find(i => i._id === 'overdue')?.count || 0}
                </div>
                <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1">Overdue Invoices</div>
              </CardContent>
            </Card>
            <Card className="border-purple-500/20">
              <CardContent className="py-4 text-center">
                <div className="text-2xl font-bold text-purple-400">{r.poFulfillment || 0}%</div>
                <div className="text-xs text-[hsl(var(--muted-foreground))] mt-1">PO Fulfillment</div>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Monthly Spend Trend */}
            <Card>
              <CardHeader><CardTitle>Monthly Spend Trend</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={monthlyData}>
                    <defs>
                      <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(216 34% 17%)" />
                    <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="spend" stroke="#10b981" strokeWidth={2} fill="url(#spendGrad)" dot={{ fill: '#10b981', r: 3 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Spend by Category */}
            <Card>
              <CardHeader><CardTitle>Spend by Category</CardTitle></CardHeader>
              <CardContent>
                {r.spendByCategory?.length ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={r.spendByCategory} dataKey="total" nameKey="_id" cx="50%" cy="50%" outerRadius={80} label={({ _id, percent }) => `${_id} ${(percent * 100).toFixed(0)}%`}>
                        {r.spendByCategory.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v) => formatCurrency(v)} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : <div className="flex items-center justify-center h-[220px] text-[hsl(var(--muted-foreground))] text-sm">No data yet</div>}
              </CardContent>
            </Card>
          </div>

          {/* Top Vendors Table */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Top Vendors by Spend</CardTitle>
              <TrendingUp size={16} className="text-emerald-400" />
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[hsl(var(--border))]">
                    {['#', 'Vendor', 'Category', 'Orders', 'Total Spend', 'Rating', 'Status'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[hsl(var(--muted-foreground))]">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {(r.vendorPerf || []).map((v, i) => (
                    <tr key={v._id} className="table-row">
                      <td className="px-4 py-3 font-bold text-[hsl(var(--muted-foreground))]">#{i + 1}</td>
                      <td className="px-4 py-3 font-medium text-[hsl(var(--foreground))]">{v.vendorName}</td>
                      <td className="px-4 py-3"><span className="badge-blue">{v.category}</span></td>
                      <td className="px-4 py-3 text-[hsl(var(--foreground))]">{v.totalOrders}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-400">{formatCurrency(v.totalValue)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Star size={12} className="text-yellow-400 fill-yellow-400" />
                          <span className="text-[hsl(var(--foreground))]">{(v.rating || 0).toFixed(1)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${v.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                          {v.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {!r.vendorPerf?.length && (
                    <tr><td colSpan={7} className="text-center py-8 text-[hsl(var(--muted-foreground))] text-sm">No vendor data yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
