import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Building2, Upload, Loader2, Eye, EyeOff } from 'lucide-react';
import { useRegisterMutation } from '../../store/api/authApi';
import { setCredentials } from '../../store/slices/authSlice';

export default function Register() {
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: '',
    phone: '', country: '', role: 'procurement_officer', additionalInfo: ''
  });
  const [file, setFile] = useState(null);
  const [showPass, setShowPass] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [register, { isLoading: loading }] = useRegisterMutation();
  const [error, setError] = useState('');

  const handle = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (file) fd.append('profileImage', file);
      const result = await register(fd).unwrap();
      dispatch(setCredentials({ user: result.data, token: result.token }));
      navigate('/');
    } catch (err) {
      setError(err.data?.message || 'Registration failed.');
    }
  };

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-emerald-500/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-500/8 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-lg relative animate-fadeIn">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-500 rounded-xl mb-3 glow-emerald">
            <Building2 size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold text-[hsl(var(--foreground))]">Create Account</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">Join VendorBridge ERP Platform</p>
        </div>

        <div className="card p-6">
          {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-4">{error}</div>}

          <form onSubmit={handle} className="space-y-4">
            {/* Profile Image */}
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-[hsl(var(--secondary))] flex items-center justify-center overflow-hidden border-2 border-[hsl(var(--border))] flex-shrink-0">
                {file ? <img src={URL.createObjectURL(file)} alt="" className="w-full h-full object-cover" />
                  : <Upload size={20} className="text-[hsl(var(--muted-foreground))]" />}
              </div>
              <div>
                <label className="btn-secondary cursor-pointer text-xs">
                  <Upload size={13} /> Upload Photo
                  <input type="file" accept="image/*" hidden onChange={e => setFile(e.target.files[0])} />
                </label>
                <p className="text-xs text-[hsl(var(--muted-foreground))] mt-1">PNG, JPG up to 5MB</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[hsl(var(--foreground))] block mb-1">First Name <span className="text-red-400">*</span></label>
                <input required value={form.firstName} onChange={e => setForm({ ...form, firstName: e.target.value })}
                  className="input-field" placeholder="John" />
              </div>
              <div>
                <label className="text-xs font-medium text-[hsl(var(--foreground))] block mb-1">Last Name <span className="text-red-400">*</span></label>
                <input required value={form.lastName} onChange={e => setForm({ ...form, lastName: e.target.value })}
                  className="input-field" placeholder="Doe" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[hsl(var(--foreground))] block mb-1">Email <span className="text-red-400">*</span></label>
              <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                className="input-field" placeholder="you@example.com" />
            </div>

            <div>
              <label className="text-xs font-medium text-[hsl(var(--foreground))] block mb-1">Password <span className="text-red-400">*</span></label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} required minLength={6} value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  className="input-field pr-10" placeholder="Min 6 characters" />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-[hsl(var(--foreground))] block mb-1">Phone</label>
                <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  className="input-field" placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="text-xs font-medium text-[hsl(var(--foreground))] block mb-1">Country</label>
                <input value={form.country} onChange={e => setForm({ ...form, country: e.target.value })}
                  className="input-field" placeholder="India" />
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[hsl(var(--foreground))] block mb-1">Role</label>
              <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} className="input-field">
                <option value="procurement_officer">Procurement Officer</option>
                <option value="vendor">Vendor</option>
                <option value="manager">Manager</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[hsl(var(--foreground))] block mb-1">Additional Information</label>
              <textarea value={form.additionalInfo} onChange={e => setForm({ ...form, additionalInfo: e.target.value })}
                className="input-field resize-none" rows={2} placeholder="Department, designation, etc." />
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-2.5 mt-1">
              {loading ? <><Loader2 size={15} className="animate-spin" /> Creating account...</> : 'Create Account'}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-[hsl(var(--muted-foreground))] mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-emerald-400 hover:text-emerald-300 font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
