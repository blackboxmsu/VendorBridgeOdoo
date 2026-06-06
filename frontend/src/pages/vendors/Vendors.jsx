import { useState } from 'react';
import { Plus, Store, Edit2, Trash2 } from 'lucide-react';
import {
  useGetVendorsQuery, useCreateVendorMutation,
  useUpdateVendorMutation, useDeleteVendorMutation
} from '../../store/api/vendorApi';
import { formatDate } from '../../lib/utils';
import {
  Card, CardContent, Button, Input, Select, Textarea,
  Modal, Badge, Pagination, SearchInput, EmptyState, StarRating, ConfirmDialog, Alert
} from '../../components/shared';

const CATEGORIES = ['IT Hardware', 'Software', 'Furniture', 'Stationery', 'Logistics', 'Services', 'Electronics', 'Other'];
const STATUSES = ['active', 'pending', 'blocked'];

function VendorForm({ initial, onSubmit, loading }) {
  const [form, setForm] = useState(initial || {
    vendorName: '', category: '', gstNumber: '', contactPerson: '',
    email: '', phone: '', address: '', rating: 3, status: 'pending'
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Input label="Vendor Name" required value={form.vendorName} onChange={e => set('vendorName', e.target.value)} placeholder="TechCorp Ltd." />
        <Select label="Category" required value={form.category} onChange={e => set('category', e.target.value)}
          options={CATEGORIES.map(c => ({ value: c, label: c }))} placeholder="Select category" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="GST Number" value={form.gstNumber} onChange={e => set('gstNumber', e.target.value)} placeholder="22AAAAA0000A1Z5" />
        <Input label="Contact Person" required value={form.contactPerson} onChange={e => set('contactPerson', e.target.value)} placeholder="John Smith" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Input label="Email" required type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="vendor@company.com" />
        <Input label="Phone" required value={form.phone} onChange={e => set('phone', e.target.value)} placeholder="+91 98765 43210" />
      </div>
      <Textarea label="Address" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Full business address" rows={2} />
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-sm font-medium text-[hsl(var(--foreground))] block mb-1.5">Rating (1–5)</label>
          <input type="number" min={0} max={5} step={0.5} value={form.rating}
            onChange={e => set('rating', parseFloat(e.target.value))} className="input-field" />
        </div>
        <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)}
          options={STATUSES.map(s => ({ value: s, label: s.charAt(0).toUpperCase() + s.slice(1) }))} />
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={loading}>
          {initial ? 'Update Vendor' : 'Add Vendor'}
        </Button>
      </div>
    </form>
  );
}

export default function Vendors() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [catFilter, setCatFilter] = useState('');
  const [modal, setModal] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [error, setError] = useState('');

  const { data, isLoading } = useGetVendorsQuery({ page, limit: 10, search, status: statusFilter, category: catFilter });
  const [createVendor, { isLoading: creating }] = useCreateVendorMutation();
  const [updateVendor, { isLoading: updating }] = useUpdateVendorMutation();
  const [deleteVendor, { isLoading: deleting }] = useDeleteVendorMutation();

  const vendors = data?.data || [];

  const handleCreate = async (body) => {
    try {
      await createVendor(body).unwrap();
      setModal(null);
      setError('');
    } catch (e) { setError(e.data?.message || 'Failed to create vendor'); }
  };

  const handleUpdate = async (body) => {
    try {
      await updateVendor({ id: modal.vendor._id, ...body }).unwrap();
      setModal(null);
      setError('');
    } catch (e) { setError(e.data?.message || 'Failed to update vendor'); }
  };

  const handleDelete = async () => {
    await deleteVendor(deleteId).unwrap();
    setDeleteId(null);
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Vendor Management</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">Manage your supplier relationships</p>
        </div>
        <Button onClick={() => setModal('add')} id="add-vendor-btn">
          <Plus size={15} /> Add Vendor
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-3">
            <SearchInput value={search} onChange={v => { setSearch(v); setPage(1); }} placeholder="Search vendors..." className="min-w-[200px] flex-1" />
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="input-field w-auto">
              <option value="">All Statuses</option>
              {STATUSES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
            </select>
            <select value={catFilter} onChange={e => { setCatFilter(e.target.value); setPage(1); }} className="input-field w-auto">
              <option value="">All Categories</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[hsl(var(--border))]">
                {['Vendor', 'Category', 'GST No.', 'Contact', 'Phone', 'Rating', 'Orders', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="border-b border-[hsl(var(--border))]">
                    {Array(9).fill(0).map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-4 skeleton rounded" /></td>
                    ))}
                  </tr>
                ))
              ) : vendors.length === 0 ? (
                <tr><td colSpan={9}>
                  <EmptyState icon={Store} title="No vendors found" description="Add your first vendor to get started" action={<Button onClick={() => setModal('add')}><Plus size={14} /> Add Vendor</Button>} />
                </td></tr>
              ) : vendors.map(v => (
                <tr key={v._id} className="table-row">
                  <td className="px-4 py-3">
                    <div className="font-medium text-[hsl(var(--foreground))]">{v.vendorName}</div>
                    <div className="text-xs text-[hsl(var(--muted-foreground))]">{v.email}</div>
                  </td>
                  <td className="px-4 py-3"><span className="badge-blue">{v.category}</span></td>
                  <td className="px-4 py-3 font-mono text-xs text-[hsl(var(--muted-foreground))]">{v.gstNumber || '—'}</td>
                  <td className="px-4 py-3 text-[hsl(var(--foreground))]">{v.contactPerson}</td>
                  <td className="px-4 py-3 text-[hsl(var(--foreground))]">{v.phone}</td>
                  <td className="px-4 py-3"><StarRating rating={Math.round(v.rating || 0)} /></td>
                  <td className="px-4 py-3 text-[hsl(var(--foreground))]">{v.totalOrders || 0}</td>
                  <td className="px-4 py-3"><Badge status={v.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1">
                      <button onClick={() => setModal({ vendor: v })} className="btn-ghost p-1.5 rounded-lg" title="Edit">
                        <Edit2 size={14} />
                      </button>
                      <button onClick={() => setDeleteId(v._id)} className="btn-ghost p-1.5 rounded-lg text-red-400 hover:text-red-300" title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 pb-4">
          <Pagination page={page} pages={data?.pages} onChange={setPage} />
        </div>
      </Card>

      {/* Add Modal */}
      <Modal open={modal === 'add'} onClose={() => { setModal(null); setError(''); }} title="Add New Vendor" size="lg">
        {error && <Alert type="error" className="mb-4">{error}</Alert>}
        <VendorForm onSubmit={handleCreate} loading={creating} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!modal?.vendor} onClose={() => { setModal(null); setError(''); }} title="Edit Vendor" size="lg">
        {error && <Alert type="error" className="mb-4">{error}</Alert>}
        {modal?.vendor && <VendorForm initial={modal.vendor} onSubmit={handleUpdate} loading={updating} />}
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Delete Vendor"
        message="Are you sure you want to delete this vendor? This action cannot be undone."
        confirmLabel="Delete" />
    </div>
  );
}
