import { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, ChevronDown } from 'lucide-react';
import { logout, selectCurrentUser } from '../../store/slices/authSlice';
import { selectSidebarCollapsed } from '../../store/slices/uiSlice';
import { useGetNotificationsQuery, useMarkAllReadMutation } from '../../store/api/notificationApi';
import { timeAgo, cn } from '../../lib/utils';

function NotifPanel({ open, onClose }) {
  const { data } = useGetNotificationsQuery(undefined, { skip: !open, pollingInterval: open ? 30000 : 0 });
  const [markRead] = useMarkAllReadMutation();
  if (!open) return null;
  const notifs = data?.data || [];
  return (
    <div className="absolute right-0 top-full mt-2 w-80 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl shadow-2xl z-50 overflow-hidden animate-fadeIn">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[hsl(var(--border))]">
        <span className="text-sm font-semibold text-[hsl(var(--foreground))]">Notifications</span>
        {data?.unread > 0 && (
          <button onClick={() => markRead()} className="text-xs text-emerald-400 hover:text-emerald-300">Mark all read</button>
        )}
      </div>
      <div className="max-h-80 overflow-y-auto divide-y divide-[hsl(var(--border))]">
        {notifs.length === 0 ? (
          <div className="text-center py-8 text-[hsl(var(--muted-foreground))] text-sm">No notifications</div>
        ) : notifs.slice(0, 10).map(n => (
          <div key={n._id} className={cn('px-4 py-3 hover:bg-[hsl(var(--accent))]/40 transition-colors', !n.read && 'bg-emerald-500/5')}>
            <div className="flex items-start gap-2">
              {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />}
              <div className={cn('min-w-0', n.read && 'pl-3.5')}>
                <p className="text-xs font-medium text-[hsl(var(--foreground))]">{n.title}</p>
                <p className="text-xs text-[hsl(var(--muted-foreground))] mt-0.5">{n.message}</p>
                <p className="text-[10px] text-[hsl(var(--muted-foreground))] mt-1">{timeAgo(n.createdAt)}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector(selectCurrentUser);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const notifRef = useRef(null);
  const userRef = useRef(null);

  const { data: notifData } = useGetNotificationsQuery(undefined, { pollingInterval: 30000 });
  const unread = notifData?.unread || 0;

  useEffect(() => {
    const handler = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className="h-[65px] flex items-center justify-between px-6 bg-[hsl(var(--card))] border-b border-[hsl(var(--border))] flex-shrink-0 z-40">
      <div className="flex-1" />
      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button onClick={() => setNotifOpen(v => !v)} className="btn-ghost p-2 rounded-lg relative" id="notif-btn">
            <Bell size={18} />
            {unread > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-emerald-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          <NotifPanel open={notifOpen} onClose={() => setNotifOpen(false)} />
        </div>

        {/* User Menu */}
        <div className="relative" ref={userRef}>
          <button onClick={() => setUserOpen(v => !v)} className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg hover:bg-[hsl(var(--accent))] transition-colors" id="user-menu-btn">
            <div className="w-7 h-7 rounded-full bg-emerald-500 flex items-center justify-center text-xs font-bold text-white">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-medium text-[hsl(var(--foreground))]">{user?.firstName} {user?.lastName}</div>
              <div className="text-[10px] text-[hsl(var(--muted-foreground))] capitalize">{user?.role?.replace('_', ' ')}</div>
            </div>
            <ChevronDown size={14} className="text-[hsl(var(--muted-foreground))]" />
          </button>
          {userOpen && (
            <div className="absolute right-0 top-full mt-2 w-48 bg-[hsl(var(--card))] border border-[hsl(var(--border))] rounded-xl shadow-2xl z-50 overflow-hidden animate-fadeIn">
              <div className="p-1">
                <button onClick={handleLogout} id="logout-btn"
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                  <LogOut size={15} /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
