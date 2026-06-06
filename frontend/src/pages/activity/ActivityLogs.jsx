import { useState } from 'react';
import { useGetActivityLogsQuery } from '../../store/api/activityApi';
import { Activity, Store, FileText, CheckSquare, Receipt, Users } from 'lucide-react';
import { formatDateTime, cn } from '../../lib/utils';
import { Card, CardContent, EmptyState, LoadingPage } from '../../components/shared';

const MODULE_ICONS = {
  Vendors: Store, RFQ: FileText, Quotations: FileText,
  Approvals: CheckSquare, Invoices: Receipt, PurchaseOrders: Receipt,
  Auth: Users, default: Activity
};

const MODULE_COLORS = {
  Vendors: 'text-emerald-400 bg-emerald-500/20',
  RFQ: 'text-blue-400 bg-blue-500/20',
  Quotations: 'text-yellow-400 bg-yellow-500/20',
  Approvals: 'text-purple-400 bg-purple-500/20',
  Invoices: 'text-orange-400 bg-orange-500/20',
  PurchaseOrders: 'text-cyan-400 bg-cyan-500/20',
  Auth: 'text-pink-400 bg-pink-500/20',
  default: 'text-[hsl(var(--muted-foreground))] bg-[hsl(var(--secondary))]'
};

const TABS = ['All', 'RFQ', 'Vendors', 'Approvals', 'Invoices'];

export default function ActivityLogs() {
  const [activeTab, setActiveTab] = useState('All');
  const { data, isLoading } = useGetActivityLogsQuery(
    activeTab !== 'All' ? { module: activeTab } : {},
    { pollingInterval: 30000 }
  );

  const logs = data?.data || [];

  return (
    <div className="space-y-5 animate-fadeIn">
      <div>
        <h1 className="page-title">Activity Logs</h1>
        <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">
          Immutable procurement audit trail — write-once, no edit or delete
        </p>
      </div>

      {/* Tabs */}
      <Card>
        <CardContent className="py-3">
          <div className="flex gap-1 flex-wrap">
            {TABS.map(tab => (
              <button key={tab} onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
                  ${activeTab === tab ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))]'}`}>
                {tab}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card>
        <div className="p-4">
          {isLoading ? <LoadingPage /> : logs.length === 0 ? (
            <EmptyState icon={Activity} title="No activity logs yet" description="Actions performed in the system will appear here" />
          ) : (
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-[hsl(var(--border))]" />

              <div className="space-y-4">
                {logs.map((log, i) => {
                  const Icon = MODULE_ICONS[log.module] || MODULE_ICONS.default;
                  const colorCls = MODULE_COLORS[log.module] || MODULE_COLORS.default;
                  return (
                    <div key={log._id || i} className="flex gap-4 relative">
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${colorCls}`}>
                        <Icon size={16} />
                      </div>

                      {/* Content */}
                      <div className="flex-1 pb-4 border-b border-[hsl(var(--border))] last:border-0">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{log.action}</p>
                            {log.details && (
                              <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{log.details}</p>
                            )}
                            {log.user && (
                              <div className="flex items-center gap-1.5 mt-1.5">
                                <div className="w-5 h-5 rounded-full bg-emerald-500/30 flex items-center justify-center text-[10px] font-bold text-emerald-400">
                                  {log.user?.firstName?.[0]}
                                </div>
                                <span className="text-xs text-[hsl(var(--muted-foreground))]">
                                  {log.user?.firstName} {log.user?.lastName}
                                  <span className="capitalize ml-1 opacity-60">• {log.user?.role?.replace('_', ' ')}</span>
                                </span>
                              </div>
                            )}
                          </div>
                          <div className="flex-shrink-0 text-right">
                            <span className="text-[10px] text-[hsl(var(--muted-foreground))]">{formatDateTime(log.createdAt)}</span>
                            {log.module && (
                              <div className={`text-[10px] px-2 py-0.5 rounded-full mt-1 ${colorCls}`}>{log.module}</div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
