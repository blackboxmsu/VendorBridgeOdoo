import { useState } from 'react';
import { Plus, FileText, Eye, Edit2, Trash2, Calendar, Users } from 'lucide-react';
import {
  useGetRFQsQuery, useCreateRFQMutation,
  useUpdateRFQMutation, useDeleteRFQMutation
} from '../../store/api/rfqApi';
import { useGetVendorsQuery } from '../../store/api/vendorApi';
import { formatDate } from '../../lib/utils';
import {
  Card, CardContent, Button, Input, Select, Textarea, Modal, Badge,
  Pagination, SearchInput, EmptyState, ConfirmDialog, Alert, LoadingPage
} from '../../components/shared';

const CATEGORIES = ['IT Hardware', 'Software', 'Furniture', 'Stationery', 'Logistics', 'Services', 'Electronics', 'Other'];
const UNITS = ['pcs', 'kg', 'ltr', 'box', 'set', 'mt'];

function RFQForm({ initial, vendors, onSubmit, loading }) {
  const [form, setForm] = useState(initial || {
    title: '', category: '', description: '', quantity: 1, unit: 'pcs',
    deadline: '', status: 'draft', assignedVendors: [], notes: ''
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const toggleVendor = (id) => {
    set('assignedVendors', form.assignedVendors.includes(id)
      ? form.assignedVendors.filter(v => v !== id)
      : [...form.assignedVendors, id]);
  };

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form); }} className="space-y-4">
      <Input label="RFQ Title" required value={form.title} onChange={e => set('title', e.target.value)} placeholder="e.g., Office Furniture Procurement Q2" />
      <div className="grid grid-cols-2 gap-3">
        <Select label="Category" required value={form.category} onChange={e => set('category', e.target.value)}
          options={CATEGORIES.map(c => ({ value: c, label: c }))} placeholder="Select category" />
        <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)}
          options={[{ value: 'draft', label: 'Draft' }, { value: 'published', label: 'Published' }]} />
      </div>
      <Textarea label="Description" required value={form.description} onChange={e => set('description', e.target.value)}
        placeholder="Describe the product/service requirement..." rows={3} />
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-2">
          <Input label="Quantity" required type="number" min={1} value={form.quantity} onChange={e => set('quantity', e.target.value)} />
        </div>
        <Select label="Unit" value={form.unit} onChange={e => set('unit', e.target.value)}
          options={UNITS.map(u => ({ value: u, label: u }))} />
      </div>
      <Input label="Submission Deadline" required type="date" value={form.deadline?.split('T')[0] || ''} onChange={e => set('deadline', e.target.value)} />
      <Textarea label="Notes" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any additional notes..." rows={2} />

      {/* Vendor Assignment */}
      <div>
        <label className="text-sm font-medium text-[hsl(var(--foreground))] block mb-2">Assign Vendors</label>
        <div className="max-h-40 overflow-y-auto border border-[hsl(var(--border))] rounded-lg divide-y divide-[hsl(var(--border))]">
          {vendors?.map(v => (
            <label key={v._id} className="flex items-center gap-3 px-3 py-2.5 hover:bg-[hsl(var(--accent))]/30 cursor-pointer">
              <input type="checkbox" checked={form.assignedVendors.includes(v._id)}
                onChange={() => toggleVendor(v._id)} className="accent-emerald-500 rounded" />
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-[hsl(var(--foreground))]">{v.vendorName}</div>
                <div className="text-xs text-[hsl(var(--muted-foreground))]">{v.category}</div>
              </div>
            </label>
          ))}
          {!vendors?.length && <div className="text-center py-4 text-sm text-[hsl(var(--muted-foreground))]">No active vendors available</div>}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={loading}>{initial ? 'Update RFQ' : 'Create RFQ'}</Button>
      </div>
    </form>
  );
}

function RFQDetail({ rfq }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><span className="text-[hsl(var(--muted-foreground))]">RFQ Number:</span><span className="ml-2 font-mono text-emerald-400">{rfq.rfqNumber}</span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Status:</span><span className="ml-2"><Badge status={rfq.status} /></span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Category:</span><span className="ml-2 text-[hsl(var(--foreground))]">{rfq.category}</span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Quantity:</span><span className="ml-2 text-[hsl(var(--foreground))]">{rfq.quantity} {rfq.unit}</span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Deadline:</span><span className="ml-2 text-[hsl(var(--foreground))]">{formatDate(rfq.deadline)}</span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Created by:</span><span className="ml-2 text-[hsl(var(--foreground))]">{rfq.createdBy?.firstName} {rfq.createdBy?.lastName}</span></div>
      </div>
      <div>
        <div className="text-[hsl(var(--muted-foreground))] text-sm mb-1">Description</div>
        <p className="text-sm text-[hsl(var(--foreground))] bg-[hsl(var(--secondary))] rounded-lg p-3">{rfq.description}</p>
      </div>
      {rfq.notes && (
        <div>
          <div className="text-[hsl(var(--muted-foreground))] text-sm mb-1">Notes</div>
          <p className="text-sm text-[hsl(var(--foreground))] bg-[hsl(var(--secondary))] rounded-lg p-3">{rfq.notes}</p>
        </div>
      )}
      {rfq.assignedVendors?.length > 0 && (
        <div>
          <div className="text-[hsl(var(--muted-foreground))] text-sm mb-2">Assigned Vendors ({rfq.assignedVendors.length})</div>
          <div className="flex flex-wrap gap-2">
            {rfq.assignedVendors.map(v => (
              <span key={v._id} className="badge-blue">{v.vendorName}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function RFQs() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [modal, setModal] = useState(null);
  const [viewRFQ, setViewRFQ] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [formError, setFormError] = useState('');

  const { data, isLoading } = useGetRFQsQuery({ page, limit: 10, status: statusFilter });
  const { data: vendorsData } = useGetVendorsQuery({ status: 'active', limit: 100 });
  const [createRFQ, { isLoading: creating }] = useCreateRFQMutation();
  const [updateRFQ, { isLoading: updating }] = useUpdateRFQMutation();
  const [deleteRFQ, { isLoading: deleting }] = useDeleteRFQMutation();

  const rfqs = (data?.data || []).filter(r => !search || r.title?.toLowerCase().includes(search.toLowerCase()));
  const activeVendors = vendorsData?.data || [];

  const handleCreate = async (body) => {
    try {
      setFormError('');
      await createRFQ(body).unwrap();
      setModal(null);
    } catch (err) {
      setFormError(err?.data?.message || 'Failed to create RFQ. Check all required fields.');
    }
  };

  const handleUpdate = async (body) => {
    try {
      setFormError('');
      await updateRFQ({ id: modal.rfq._id, ...body }).unwrap();
      setModal(null);
    } catch (err) {
      setFormError(err?.data?.message || 'Failed to update RFQ.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteRFQ(deleteId).unwrap();
      setDeleteId(null);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">RFQs</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">Request for Quotations</p>
        </div>
        <Button onClick={() => setModal('new')} id="create-rfq-btn"><Plus size={15} /> Create RFQ</Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-3">
            <SearchInput value={search} onChange={setSearch} placeholder="Search RFQs..." className="min-w-[200px] flex-1" />
            <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }} className="input-field w-auto">
              <option value="">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="closed">Closed</option>
              <option value="awarded">Awarded</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* RFQ Cards */}
      {isLoading ? <LoadingPage /> : rfqs.length === 0 ? (
        <Card><CardContent><EmptyState icon={FileText} title="No RFQs found" description="Create your first RFQ to start the procurement process"
          action={<Button onClick={() => setModal('new')}><Plus size={14} /> Create RFQ</Button>} /></CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {rfqs.map(rfq => (
            <Card key={rfq._id} className="hover:border-emerald-500/30 transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono text-xs text-emerald-400">{rfq.rfqNumber}</span>
                      <Badge status={rfq.status} />
                    </div>
                    <h3 className="text-sm font-semibold text-[hsl(var(--foreground))] truncate">{rfq.title}</h3>
                  </div>
                </div>
                <p className="text-xs text-[hsl(var(--muted-foreground))] line-clamp-2 mb-3">{rfq.description}</p>
                <div className="flex items-center gap-4 text-xs text-[hsl(var(--muted-foreground))] mb-4">
                  <span className="badge-blue">{rfq.category}</span>
                  <span className="flex items-center gap-1"><Calendar size={11} />{formatDate(rfq.deadline)}</span>
                  <span className="flex items-center gap-1"><Users size={11} />{rfq.assignedVendors?.length || 0} vendors</span>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setViewRFQ(rfq)} className="btn-secondary text-xs px-3 py-1.5 flex-1 justify-center">
                    <Eye size={13} /> View
                  </button>
                  <button onClick={() => setModal({ rfq })} className="btn-ghost text-xs px-3 py-1.5">
                    <Edit2 size={13} />
                  </button>
                  <button onClick={() => setDeleteId(rfq._id)} className="btn-ghost text-xs px-3 py-1.5 text-red-400">
                    <Trash2 size={13} />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
      <Pagination page={page} pages={data?.pages} onChange={setPage} />

      {/* Create Modal */}
      <Modal open={modal === 'new'} onClose={() => { setModal(null); setFormError(''); }} title="Create RFQ" size="lg">
        {formError && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-4">{formError}</div>}
        <RFQForm vendors={activeVendors} onSubmit={handleCreate} loading={creating} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!modal?.rfq} onClose={() => { setModal(null); setFormError(''); }} title="Edit RFQ" size="lg">
        {formError && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg mb-4">{formError}</div>}
        {modal?.rfq && <RFQForm initial={{ ...modal.rfq, assignedVendors: modal.rfq.assignedVendors?.map(v => v._id || v) }}
          vendors={activeVendors} onSubmit={handleUpdate} loading={updating} />}
      </Modal>

      {/* View Modal */}
      <Modal open={!!viewRFQ} onClose={() => setViewRFQ(null)} title={viewRFQ?.title} size="lg">
        {viewRFQ && <RFQDetail rfq={viewRFQ} />}
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={handleDelete} loading={deleting}
        title="Delete RFQ" message="Are you sure you want to delete this RFQ?" confirmLabel="Delete" />
    </div>
  );
}
