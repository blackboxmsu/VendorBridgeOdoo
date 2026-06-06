import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Building2, Eye, EyeOff, Loader2, Zap } from 'lucide-react';
import { setCredentials } from '../../store/slices/authSlice';
import { useLoginMutation } from '../../store/api/authApi';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [login, { isLoading, error }] = useLoginMutation();

  const handle = async (e) => {
    e.preventDefault();
    try {
      const result = await login(form).unwrap();
      dispatch(setCredentials({ user: result.data, token: result.token }));
      navigate('/');
    } catch {}
  };

  const demoUsers = [
    { label: 'Admin',   email: 'admin@vendorbridge.com',   color: 'text-purple-400' },
    { label: 'Officer', email: 'officer@vendorbridge.com', color: 'text-blue-400' },
    { label: 'Manager', email: 'manager@vendorbridge.com', color: 'text-yellow-400' },
    { label: 'Vendor',  email: 'vendor@vendorbridge.com',  color: 'text-emerald-400' },
  ];

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/8 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative animate-fadeIn">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-500 rounded-2xl mb-4 glow-emerald">
            <Building2 size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">VendorBridge</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Procurement & Vendor Management ERP</p>
        </div>

        <div className="card p-8">
          <h2 className="text-lg font-semibold text-[hsl(var(--foreground))] mb-6">Sign in to your account</h2>
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-5">
              {error.data?.message || 'Login failed. Check your credentials.'}
            </div>
          )}
          <form onSubmit={handle} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-[hsl(var(--foreground))] block mb-1.5">Email Address</label>
              <input id="login-email" type="email" required value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                className="input-field" placeholder="you@example.com" />
            </div>
            <div>
              <label className="text-sm font-medium text-[hsl(var(--foreground))] block mb-1.5">Password</label>
              <div className="relative">
                <input id="login-password" type={showPass ? 'text' : 'password'} required value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="input-field pr-10" placeholder="••••••••" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-sm text-[hsl(var(--muted-foreground))] cursor-pointer">
                <input type="checkbox" className="rounded border-[hsl(var(--border))] accent-emerald-500" /> Remember me
              </label>
              <Link to="/forgot-password" className="text-sm text-emerald-400 hover:text-emerald-300 transition-colors">Forgot password?</Link>
            </div>
            <button id="login-submit" type="submit" disabled={isLoading}
              className="btn-primary w-full justify-center py-2.5 mt-2">
              {isLoading ? <><Loader2 size={16} className="animate-spin" /> Signing in...</> : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[hsl(var(--border))]">
            <p className="text-xs text-[hsl(var(--muted-foreground))] text-center mb-3 flex items-center gap-2 justify-center">
              <Zap size={12} className="text-yellow-400" /> Quick demo login
            </p>
            <div className="grid grid-cols-2 gap-2">
              {demoUsers.map(d => (
                <button key={d.label} id={`demo-${d.label.toLowerCase()}`}
                  onClick={() => setForm({ email: d.email, password: 'password123' })}
                  className="text-xs bg-[hsl(var(--secondary))] hover:bg-[hsl(var(--accent))] border border-[hsl(var(--border))] rounded-lg px-3 py-2 text-left transition-colors">
                  <span className={`font-semibold ${d.color}`}>{d.label}</span><br />
                  <span className="text-[hsl(var(--muted-foreground))] text-[10px]">{d.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="text-center text-sm text-[hsl(var(--muted-foreground))] mt-4">
          Don't have an account?{' '}
          <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-medium">Register</Link>
        </p>
      </div>
    </div>
  );
}
