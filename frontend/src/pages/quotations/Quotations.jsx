import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ClipboardList, Edit2, Trash2, Calculator, ArrowRight } from 'lucide-react';
import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../../store/slices/authSlice';
import {
  useGetQuotationsQuery, useCreateQuotationMutation, useUpdateQuotationMutation
} from '../../store/api/quotationApi';
import { useGetRFQsQuery } from '../../store/api/rfqApi';
import { useGetVendorsQuery } from '../../store/api/vendorApi';
import { formatCurrency } from '../../lib/utils';
import {
  Card, CardContent, CardHeader, CardTitle, Button, Input, Select, Textarea,
  Modal, Badge, EmptyState, Alert, LoadingPage
} from '../../components/shared';

const TAX_OPTS = [
  { value: 0, label: '0% (Exempt)' }, { value: 5, label: '5% GST' },
  { value: 12, label: '12% GST' }, { value: 18, label: '18% GST' },
  { value: 28, label: '28% GST' }
];

function ItemRow({ item, onChange, onRemove, idx }) {
  const sub = (item.quantity || 0) * (item.unitPrice || 0);
  const tax = sub * ((item.taxPercent || 0) / 100);
  return (
    <tr className="border-b border-[hsl(var(--border))]">
      <td className="px-2 py-2">
        <input value={item.itemName} onChange={e => onChange(idx, 'itemName', e.target.value)}
          className="input-field text-xs py-1.5" placeholder="Item name" />
      </td>
      <td className="px-2 py-2 w-20">
        <input type="number" min={1} value={item.quantity} onChange={e => onChange(idx, 'quantity', +e.target.value)}
          className="input-field text-xs py-1.5" />
      </td>
      <td className="px-2 py-2 w-28">
        <input type="number" min={0} value={item.unitPrice} onChange={e => onChange(idx, 'unitPrice', +e.target.value)}
          className="input-field text-xs py-1.5" placeholder="0.00" />
      </td>
      <td className="px-2 py-2 w-28">
        <select value={item.taxPercent} onChange={e => onChange(idx, 'taxPercent', +e.target.value)} className="input-field text-xs py-1.5">
          {TAX_OPTS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
        </select>
      </td>
      <td className="px-2 py-2 w-28 text-right text-xs text-[hsl(var(--foreground))]">{formatCurrency(sub + tax)}</td>
      <td className="px-2 py-2 w-8">
        <button type="button" onClick={() => onRemove(idx)} className="text-red-400 hover:text-red-300 p-1">✕</button>
      </td>
    </tr>
  );
}

function QuotationForm({ rfqs, vendors, initial, onSubmit, loading, error }) {
  const [form, setForm] = useState(initial || {
    rfq: '', vendor: '', deliveryDays: 30, paymentTerms: 'Net 30', notes: '', status: 'draft',
    items: [{ itemName: '', quantity: 1, unitPrice: 0, taxPercent: 18 }]
  });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const updateItem = (idx, key, val) => {
    const items = [...form.items];
    items[idx] = { ...items[idx], [key]: val };
    set('items', items);
  };
  const addItem = () => set('items', [...form.items, { itemName: '', quantity: 1, unitPrice: 0, taxPercent: 18 }]);
  const removeItem = (idx) => { if (form.items.length > 1) set('items', form.items.filter((_, i) => i !== idx)); };

  const subtotal = form.items.reduce((s, it) => s + (it.quantity || 0) * (it.unitPrice || 0), 0);
  const totalTax = form.items.reduce((s, it) => s + (it.quantity || 0) * (it.unitPrice || 0) * ((it.taxPercent || 0) / 100), 0);
  const grandTotal = subtotal + totalTax;

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit({ ...form, subtotal, totalTax, grandTotal }); }} className="space-y-4">
      {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 rounded-lg">{error}</div>}

      {vendors.length === 0 && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm px-4 py-3 rounded-lg">
          ⚠️ No active vendors found. Please add a vendor with <strong>Active</strong> status first.
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Select label="RFQ" required value={form.rfq} onChange={e => set('rfq', e.target.value)}
          options={(rfqs || []).map(r => ({ value: r._id, label: `${r.rfqNumber} – ${r.title}` }))}
          placeholder="Select RFQ" />
        <Select label="Vendor" required value={form.vendor} onChange={e => set('vendor', e.target.value)}
          options={(vendors || []).map(v => ({ value: v._id, label: v.vendorName }))}
          placeholder={vendors.length === 0 ? 'No active vendors' : 'Select Vendor'} />
      </div>

      {/* Line Items */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-medium text-[hsl(var(--foreground))]">Line Items</label>
          <button type="button" onClick={addItem} className="btn-ghost text-xs px-2 py-1"><Plus size={12} /> Add Item</button>
        </div>
        <div className="overflow-x-auto border border-[hsl(var(--border))] rounded-lg">
          <table className="w-full text-sm">
            <thead className="bg-[hsl(var(--secondary))]">
              <tr>
                {['Item', 'Qty', 'Unit Price (₹)', 'Tax', 'Total', ''].map(h => (
                  <th key={h} className="text-left px-2 py-2 text-xs font-semibold text-[hsl(var(--muted-foreground))]">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {form.items.map((item, idx) => (
                <ItemRow key={idx} item={item} idx={idx} onChange={updateItem} onRemove={removeItem} />
              ))}
            </tbody>
          </table>
        </div>
        {/* Totals */}
        <div className="mt-3 flex flex-col items-end gap-1 text-sm">
          <div className="flex gap-6"><span className="text-[hsl(var(--muted-foreground))]">Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="flex gap-6"><span className="text-[hsl(var(--muted-foreground))]">Total Tax</span><span>{formatCurrency(totalTax)}</span></div>
          <div className="flex gap-6 font-semibold text-base"><span>Grand Total</span><span className="text-emerald-400">{formatCurrency(grandTotal)}</span></div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Input label="Delivery Days" type="number" min={1} value={form.deliveryDays} onChange={e => set('deliveryDays', +e.target.value)} />
        <Input label="Payment Terms" value={form.paymentTerms} onChange={e => set('paymentTerms', e.target.value)} placeholder="Net 30" />
      </div>
      <Textarea label="Notes / Comments" value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Any special conditions..." rows={2} />
      <Select label="Status" value={form.status} onChange={e => set('status', e.target.value)}
        options={[{ value: 'draft', label: 'Save as Draft' }, { value: 'submitted', label: 'Submit Quotation' }]} />

      <div className="flex justify-end gap-3 pt-2">
        <Button type="submit" loading={loading} disabled={vendors.length === 0}>
          {initial ? 'Update Quotation' : 'Submit Quotation'}
        </Button>
      </div>
    </form>
  );
}

export default function Quotations() {
  const user = useSelector(selectCurrentUser);
  const [rfqFilter, setRFQFilter] = useState('');
  const [modal, setModal] = useState(null);
  const [formError, setFormError] = useState('');

  // Load all vendors (not just active) so even pending ones show
  const { data: quotationsRes, isLoading } = useGetQuotationsQuery(rfqFilter ? { rfqId: rfqFilter } : {});
  const { data: rfqsData } = useGetRFQsQuery({ limit: 100 });
  const { data: vendorsData } = useGetVendorsQuery({ limit: 100 }); // all vendors
  const [createQuotation, { isLoading: creating }] = useCreateQuotationMutation();
  const [updateQuotation, { isLoading: updating }] = useUpdateQuotationMutation();

  const quotations = quotationsRes?.data || [];
  const rfqs = rfqsData?.data || [];
  const vendors = vendorsData?.data || [];

  const handleCreate = async (body) => {
    try {
      setFormError('');
      if (!body.rfq) { setFormError('Please select an RFQ.'); return; }
      if (!body.vendor) { setFormError('Please select a Vendor.'); return; }
      if (!body.items?.length || !body.items[0].itemName) { setFormError('Please add at least one line item with a name.'); return; }
      await createQuotation(body).unwrap();
      setModal(null);
      setFormError('');
    } catch (err) {
      setFormError(err?.data?.message || 'Failed to submit quotation. Please check all required fields.');
    }
  };

  const handleUpdate = async (body) => {
    try {
      setFormError('');
      await updateQuotation({ id: modal.q._id, ...body }).unwrap();
      setModal(null);
      setFormError('');
    } catch (err) {
      setFormError(err?.data?.message || 'Failed to update quotation.');
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Quotations</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">Submit and manage vendor quotations</p>
        </div>
        <div className="flex gap-2">
          {rfqFilter && (
            <Link to={`/quotations/compare?rfqId=${rfqFilter}`} className="btn-secondary text-sm">
              <Calculator size={14} /> Compare Quotations
            </Link>
          )}
          <Button onClick={() => { setModal('new'); setFormError(''); }}>
            <Plus size={14} /> Submit Quotation
          </Button>
        </div>
      </div>

      {/* RFQ Filter */}
      <Card>
        <CardContent className="py-4">
          <div className="flex gap-3 flex-wrap">
            <select value={rfqFilter} onChange={e => setRFQFilter(e.target.value)} className="input-field max-w-xs">
              <option value="">All RFQs</option>
              {rfqs.map(r => <option key={r._id} value={r._id}>{r.rfqNumber} – {r.title}</option>)}
            </select>
            {rfqFilter && (
              <Link to={`/quotations/compare?rfqId=${rfqFilter}`} className="btn-primary text-sm">
                <Calculator size={14} /> Compare <ArrowRight size={13} />
              </Link>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quotations Table */}
      <Card>
        <CardHeader><CardTitle>Quotations ({quotations.length})</CardTitle></CardHeader>
        <div className="overflow-x-auto">
          {isLoading ? <LoadingPage /> : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))]">
                  {['RFQ', 'Vendor', 'Items', 'Subtotal', 'Tax', 'Grand Total', 'Delivery', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {!quotations.length ? (
                  <tr><td colSpan={9}>
                    <EmptyState icon={ClipboardList} title="No quotations yet"
                      description="Submit a quotation for an active RFQ"
                      action={<Button onClick={() => { setModal('new'); setFormError(''); }}><Plus size={14} /> Submit Quotation</Button>} />
                  </td></tr>
                ) : quotations.map(q => (
                  <tr key={q._id} className={`table-row ${q.isLowest ? 'bg-emerald-500/5' : ''}`}>
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs text-emerald-400">{q.rfq?.rfqNumber}</div>
                      <div className="text-xs text-[hsl(var(--muted-foreground))] truncate max-w-[120px]">{q.rfq?.title}</div>
                    </td>
                    <td className="px-4 py-3 font-medium text-[hsl(var(--foreground))]">{q.vendor?.vendorName}</td>
                    <td className="px-4 py-3 text-[hsl(var(--foreground))]">{q.items?.length || 0}</td>
                    <td className="px-4 py-3 text-[hsl(var(--foreground))]">{formatCurrency(q.subtotal)}</td>
                    <td className="px-4 py-3 text-[hsl(var(--foreground))]">{formatCurrency(q.totalTax)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span className={`font-semibold ${q.isLowest ? 'text-emerald-400' : 'text-[hsl(var(--foreground))]'}`}>
                          {formatCurrency(q.grandTotal)}
                        </span>
                        {q.isLowest && <span className="badge-green text-[10px]">Lowest</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[hsl(var(--foreground))]">{q.deliveryDays ? `${q.deliveryDays} days` : '—'}</td>
                    <td className="px-4 py-3"><Badge status={q.status} /></td>
                    <td className="px-4 py-3">
                      <button onClick={() => { setModal({ q }); setFormError(''); }}
                        className="btn-ghost p-1.5 rounded-lg" title="Edit">
                        <Edit2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Create Modal */}
      <Modal open={modal === 'new'} onClose={() => { setModal(null); setFormError(''); }} title="Submit Quotation" size="xl">
        <QuotationForm rfqs={rfqs} vendors={vendors}
          onSubmit={handleCreate} loading={creating} error={formError} />
      </Modal>

      {/* Edit Modal */}
      <Modal open={!!modal?.q} onClose={() => { setModal(null); setFormError(''); }} title="Edit Quotation" size="xl">
        {modal?.q && (
          <QuotationForm
            initial={{ ...modal.q, rfq: modal.q.rfq?._id, vendor: modal.q.vendor?._id }}
            rfqs={rfqs} vendors={vendors}
            onSubmit={handleUpdate} loading={updating} error={formError} />
        )}
      </Modal>
    </div>
  );
}
