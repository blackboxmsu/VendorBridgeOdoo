import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice';
import { toggleSidebar, selectSidebarCollapsed } from '../../store/slices/uiSlice';
import { cn } from '../../lib/utils';
import {
  LayoutDashboard, Store, FileText, ClipboardList, CheckSquare,
  ShoppingCart, Receipt, BarChart3, Activity, Users, Building2,
  ChevronRight, ChevronLeft
} from 'lucide-react';

const navItems = [
  { to: '/',              icon: LayoutDashboard, label: 'Dashboard',       roles: ['admin','procurement_officer','manager','vendor'] },
  { to: '/vendors',       icon: Store,           label: 'Vendors',         roles: ['admin','procurement_officer','manager'] },
  { to: '/rfqs',          icon: FileText,        label: 'RFQs',            roles: ['admin','procurement_officer','vendor'] },
  { to: '/quotations',    icon: ClipboardList,   label: 'Quotations',      roles: ['admin','procurement_officer','vendor'] },
  { to: '/approvals',     icon: CheckSquare,     label: 'Approvals',       roles: ['admin','procurement_officer','manager'] },
  { to: '/purchase-orders',icon: ShoppingCart,   label: 'Purchase Orders', roles: ['admin','procurement_officer','manager','vendor'] },
  { to: '/invoices',      icon: Receipt,         label: 'Invoices',        roles: ['admin','procurement_officer','manager'] },
  { to: '/reports',       icon: BarChart3,       label: 'Reports',         roles: ['admin','procurement_officer','manager'] },
  { to: '/activity-logs', icon: Activity,        label: 'Activity Logs',   roles: ['admin','manager'] },
  { to: '/users',         icon: Users,           label: 'Users',           roles: ['admin'] },
];

export function Sidebar() {
  const { pathname } = useLocation();
  const dispatch = useDispatch();
  const collapsed = useSelector(selectSidebarCollapsed);
  const user = useSelector(selectCurrentUser);
  const filtered = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <aside className={cn(
      'h-full flex flex-col bg-[hsl(var(--card))] border-r border-[hsl(var(--border))] transition-all duration-300 flex-shrink-0',
      collapsed ? 'w-16' : 'w-60'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[hsl(var(--border))] min-h-[65px]">
        <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center flex-shrink-0 glow-emerald">
          <Building2 size={18} className="text-white" />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold text-[hsl(var(--foreground))]">VendorBridge</div>
            <div className="text-[10px] text-[hsl(var(--muted-foreground))]">ERP System</div>
          </div>
        )}
        <button onClick={() => dispatch(toggleSidebar())}
          className="btn-ghost p-1 rounded ml-auto flex-shrink-0 text-[hsl(var(--muted-foreground))]">
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {!collapsed && <p className="section-title px-3 pt-3 pb-2">Main Menu</p>}
        {filtered.map(item => {
          const active = pathname === item.to || (item.to !== '/' && pathname.startsWith(item.to));
          return (
            <Link key={item.to} to={item.to}
              className={cn('sidebar-link', active && 'active')}
              title={collapsed ? item.label : undefined}>
              <item.icon size={18} className="flex-shrink-0" />
              {!collapsed && <span className="flex-1 truncate">{item.label}</span>}
              {!collapsed && active && <ChevronRight size={13} className="flex-shrink-0" />}
            </Link>
          );
        })}
      </nav>

      {/* User info */}
      <div className={cn('p-3 border-t border-[hsl(var(--border))]', collapsed && 'flex justify-center')}>
        {collapsed ? (
          <div className="w-8 h-8 rounded-full bg-emerald-500 flex items-center justify-center text-xs font-bold text-white">
            {user?.firstName?.[0]}
          </div>
        ) : (
          <div className="flex items-center gap-3 px-2 py-2 rounded-lg bg-[hsl(var(--secondary))]">
            <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-medium text-[hsl(var(--foreground))] truncate">{user?.firstName} {user?.lastName}</div>
              <div className="text-[10px] text-[hsl(var(--muted-foreground))] capitalize">{user?.role?.replace('_', ' ')}</div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
