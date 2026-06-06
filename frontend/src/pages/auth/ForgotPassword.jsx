import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Loader2, ArrowLeft } from 'lucide-react';
import { useForgotPasswordMutation } from '../../store/api/authApi';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [forgotPassword, { isLoading: loading }] = useForgotPasswordMutation();

  const handle = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await forgotPassword({ email }).unwrap();
      setSuccess(true);
    } catch (err) {
      setError(err.data?.message || 'Failed to send reset email.');
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fadeIn">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-500 rounded-2xl mb-4 glow-emerald">
            <Building2 size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[hsl(var(--foreground))]">Forgot Password</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Enter your email to receive a reset link</p>
        </div>
        <div className="card p-8">
          {success ? (
            <div className="text-center">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">✓</span>
              </div>
              <h3 className="text-base font-semibold text-[hsl(var(--foreground))] mb-2">Email Sent!</h3>
              <p className="text-sm text-[hsl(var(--muted-foreground))] mb-6">Check your inbox for the password reset link.</p>
              <Link to="/login" className="btn-primary justify-center w-full py-2.5">Back to Login</Link>
            </div>
          ) : (
            <form onSubmit={handle} className="space-y-4">
              {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>}
              <div>
                <label className="text-sm font-medium text-[hsl(var(--foreground))] block mb-1.5">Email Address</label>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                  className="input-field" placeholder="you@example.com" />
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5">
                {loading ? <><Loader2 size={15} className="animate-spin" /> Sending...</> : 'Send Reset Link'}
              </button>
            </form>
          )}
        </div>
        <p className="text-center mt-4">
          <Link to="/login" className="text-sm text-[hsl(var(--muted-foreground))] hover:text-emerald-400 flex items-center gap-1 justify-center transition-colors">
            <ArrowLeft size={13} /> Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
}
