import { useState } from 'react';
import { useGetPOsQuery, useUpdatePOMutation } from '../../store/api/purchaseOrderApi';
import { useCreateInvoiceMutation } from '../../store/api/invoiceApi';
import { ShoppingCart, Download, Receipt, Eye } from 'lucide-react';
import { formatCurrency, formatDate, cn } from '../../lib/utils';
import { Card, CardContent, CardHeader, CardTitle, Badge, Modal, EmptyState, LoadingPage, Alert } from '../../components/shared';

function PODetail({ po, onClose, onGenerateInvoice, creating }) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div><span className="text-[hsl(var(--muted-foreground))]">PO Number:</span><span className="ml-2 font-mono text-emerald-400">{po.poNumber}</span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Date:</span><span className="ml-2 text-[hsl(var(--foreground))]">{formatDate(po.createdAt)}</span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Vendor:</span><span className="ml-2 text-[hsl(var(--foreground))]">{po.vendor?.vendorName}</span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Status:</span><span className="ml-2"><Badge status={po.status} /></span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Delivery:</span><span className="ml-2 text-[hsl(var(--foreground))]">{formatDate(po.deliveryDate)}</span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Payment:</span><span className="ml-2 text-[hsl(var(--foreground))]">{po.paymentTerms || '—'}</span></div>
      </div>

      {/* Vendor Details */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-[hsl(var(--secondary))] rounded-lg p-3 text-xs">
          <p className="font-semibold text-[hsl(var(--foreground))] mb-1">Bill To (Your Org)</p>
          <p className="text-[hsl(var(--muted-foreground))]">Your Organization Name</p>
          <p className="text-[hsl(var(--muted-foreground))]">123 Business Park, Ahmedabad</p>
          <p className="text-[hsl(var(--muted-foreground))]">GSTIN: 25383438AFB</p>
        </div>
        <div className="bg-[hsl(var(--secondary))] rounded-lg p-3 text-xs">
          <p className="font-semibold text-[hsl(var(--foreground))] mb-1">Vendor</p>
          <p className="text-[hsl(var(--muted-foreground))]">{po.vendor?.vendorName}</p>
          <p className="text-[hsl(var(--muted-foreground))]">{po.vendor?.address || '—'}</p>
          <p className="text-[hsl(var(--muted-foreground))]">GSTIN: {po.vendor?.gstNumber || '—'}</p>
        </div>
      </div>

      {/* Line Items */}
      <div className="overflow-x-auto border border-[hsl(var(--border))] rounded-lg">
        <table className="w-full text-sm">
          <thead className="bg-[hsl(var(--secondary))]">
            <tr>
              {['Item', 'Qty', 'Unit Price', 'GST%', 'Total'].map(h => (
                <th key={h} className="text-left px-3 py-2 text-xs font-semibold text-[hsl(var(--muted-foreground))]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(po.items || []).map((item, i) => (
              <tr key={i} className="border-t border-[hsl(var(--border))]">
                <td className="px-3 py-2 text-[hsl(var(--foreground))]">{item.itemName}</td>
                <td className="px-3 py-2 text-[hsl(var(--foreground))]">{item.quantity}</td>
                <td className="px-3 py-2 text-[hsl(var(--foreground))]">{formatCurrency(item.unitPrice)}</td>
                <td className="px-3 py-2 text-[hsl(var(--foreground))]">{item.taxPercent}%</td>
                <td className="px-3 py-2 font-medium text-[hsl(var(--foreground))]">{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex flex-col items-end gap-1 text-sm">
        <div className="flex gap-10"><span className="text-[hsl(var(--muted-foreground))]">Subtotal</span><span>{formatCurrency(po.subtotal)}</span></div>
        <div className="flex gap-10"><span className="text-[hsl(var(--muted-foreground))]">CGST (9%)</span><span>{formatCurrency(po.totalTax / 2)}</span></div>
        <div className="flex gap-10"><span className="text-[hsl(var(--muted-foreground))]">SGST (9%)</span><span>{formatCurrency(po.totalTax / 2)}</span></div>
        <div className="flex gap-10 font-bold text-base border-t border-[hsl(var(--border))] pt-2">
          <span className="text-[hsl(var(--foreground))]">Grand Total</span>
          <span className="text-emerald-400">{formatCurrency(po.grandTotal)}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3">
        <a href={`/api/purchase-orders/${po._id}/download`} target="_blank" rel="noreferrer"
          className="btn-secondary text-sm flex-1 justify-center">
          <Download size={14} /> Download PDF
        </a>
        <button onClick={() => onGenerateInvoice(po)} disabled={creating}
          className="btn-primary text-sm flex-1 justify-center">
          <Receipt size={14} /> {creating ? 'Generating...' : 'Generate Invoice'}
        </button>
      </div>
    </div>
  );
}

export default function PurchaseOrders() {
  const { data, isLoading } = useGetPOsQuery();
  const [updatePO] = useUpdatePOMutation();
  const [createInvoice, { isLoading: creating }] = useCreateInvoiceMutation();
  const [viewPO, setViewPO] = useState(null);
  const [success, setSuccess] = useState('');

  const pos = data?.data || [];

  const handleGenerateInvoice = async (po) => {
    try {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 30);
      await createInvoice({
        purchaseOrder: po._id,
        vendor: po.vendor?._id,
        items: po.items,
        subtotal: po.subtotal,
        totalTax: po.totalTax,
        grandTotal: po.grandTotal,
        dueDate,
      }).unwrap();
      setSuccess('Invoice generated successfully!');
      setViewPO(null);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { console.error(err); }
  };

  const handleStatusChange = async (id, status) => {
    await updatePO({ id, status });
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Purchase Orders</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">Auto-generated after approval workflow</p>
        </div>
      </div>

      {success && <Alert type="success">{success}</Alert>}

      <Card>
        <div className="overflow-x-auto">
          {isLoading ? <LoadingPage /> : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))]">
                  {['PO Number', 'RFQ', 'Vendor', 'Grand Total', 'Delivery Date', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pos.length === 0 ? (
                  <tr><td colSpan={7}>
                    <EmptyState icon={ShoppingCart} title="No purchase orders" description="Purchase orders are generated after approval workflow completes" />
                  </td></tr>
                ) : pos.map(po => (
                  <tr key={po._id} className="table-row">
                    <td className="px-4 py-3 font-mono text-xs text-emerald-400">{po.poNumber}</td>
                    <td className="px-4 py-3">
                      <div className="text-xs text-[hsl(var(--foreground))]">{po.rfq?.rfqNumber}</div>
                      <div className="text-[10px] text-[hsl(var(--muted-foreground))] truncate max-w-[120px]">{po.rfq?.title}</div>
                    </td>
                    <td className="px-4 py-3 font-medium text-[hsl(var(--foreground))]">{po.vendor?.vendorName}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-400">{formatCurrency(po.grandTotal)}</td>
                    <td className="px-4 py-3 text-[hsl(var(--foreground))]">{formatDate(po.deliveryDate)}</td>
                    <td className="px-4 py-3">
                      <select value={po.status} onChange={e => handleStatusChange(po._id, e.target.value)}
                        className="input-field text-xs py-1 w-auto">
                        <option value="issued">Issued</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <button onClick={() => setViewPO(po)} className="btn-secondary text-xs px-3 py-1.5">
                        <Eye size={12} /> View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      <Modal open={!!viewPO} onClose={() => setViewPO(null)} title={`PO: ${viewPO?.poNumber}`} size="xl">
        {viewPO && <PODetail po={viewPO} onClose={() => setViewPO(null)} onGenerateInvoice={handleGenerateInvoice} creating={creating} />}
      </Modal>
    </div>
  );
}
