import { useState } from 'react';
import { useGetInvoicesQuery, useUpdateInvoiceMutation, useEmailInvoiceMutation } from '../../store/api/invoiceApi';
import { Receipt, Download, Mail, Eye, CheckCircle } from 'lucide-react';
import { formatCurrency, formatDate } from '../../lib/utils';
import { Card, CardContent, Badge, Modal, EmptyState, LoadingPage, Alert } from '../../components/shared';

function InvoiceDetail({ invoice }) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {/* Bill To */}
        <div className="bg-[hsl(var(--secondary))] rounded-lg p-4 text-sm">
          <p className="font-semibold text-[hsl(var(--foreground))] mb-2">Bill To</p>
          <p className="text-[hsl(var(--foreground))]">Your Organization Name</p>
          <p className="text-[hsl(var(--muted-foreground))] text-xs">123 Business Park, Ahmedabad</p>
          <p className="text-[hsl(var(--muted-foreground))] text-xs">GSTIN: 25383438AFB</p>
        </div>
        {/* Vendor */}
        <div className="bg-[hsl(var(--secondary))] rounded-lg p-4 text-sm">
          <p className="font-semibold text-[hsl(var(--foreground))] mb-2">Vendor</p>
          <p className="text-[hsl(var(--foreground))]">{invoice.vendor?.vendorName}</p>
          <p className="text-[hsl(var(--muted-foreground))] text-xs">{invoice.vendor?.address || '—'}</p>
          <p className="text-[hsl(var(--muted-foreground))] text-xs">GSTIN: {invoice.vendor?.gstNumber || '—'}</p>
        </div>
      </div>

      {/* Dates */}
      <div className="flex gap-6 text-sm">
        <div><span className="text-[hsl(var(--muted-foreground))]">Invoice Date: </span><span>{formatDate(invoice.invoiceDate)}</span></div>
        <div><span className="text-[hsl(var(--muted-foreground))]">Due Date: </span><span className={new Date(invoice.dueDate) < new Date() && invoice.status !== 'paid' ? 'text-red-400 font-semibold' : ''}>{formatDate(invoice.dueDate)}</span></div>
      </div>

      {/* Items */}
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
            {(invoice.items || []).map((item, i) => (
              <tr key={i} className="border-t border-[hsl(var(--border))]">
                <td className="px-3 py-2">{item.itemName}</td>
                <td className="px-3 py-2">{item.quantity}</td>
                <td className="px-3 py-2">{formatCurrency(item.unitPrice)}</td>
                <td className="px-3 py-2">{item.taxPercent}%</td>
                <td className="px-3 py-2 font-medium">{formatCurrency(item.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="flex flex-col items-end gap-1 text-sm">
        <div className="flex gap-10"><span className="text-[hsl(var(--muted-foreground))]">Subtotal</span><span>{formatCurrency(invoice.subtotal)}</span></div>
        <div className="flex gap-10"><span className="text-[hsl(var(--muted-foreground))]">CGST (9%)</span><span>{formatCurrency(invoice.totalTax / 2)}</span></div>
        <div className="flex gap-10"><span className="text-[hsl(var(--muted-foreground))]">SGST (9%)</span><span>{formatCurrency(invoice.totalTax / 2)}</span></div>
        <div className="flex gap-10 font-bold text-base border-t border-[hsl(var(--border))] pt-2">
          <span>Grand Total</span><span className="text-emerald-400">{formatCurrency(invoice.grandTotal)}</span>
        </div>
      </div>
    </div>
  );
}

export default function Invoices() {
  const { data, isLoading } = useGetInvoicesQuery();
  const [updateInvoice] = useUpdateInvoiceMutation();
  const [emailInvoice, { isLoading: emailing }] = useEmailInvoiceMutation();
  const [viewInv, setViewInv] = useState(null);
  const [success, setSuccess] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const invoices = (data?.data || []).filter(i => !statusFilter || i.status === statusFilter);

  const handleMarkPaid = async (id) => {
    await updateInvoice({ id, status: 'paid', paidAt: new Date() });
  };

  const handleEmail = async (id) => {
    try {
      await emailInvoice(id).unwrap();
      setSuccess('Invoice emailed to vendor!');
      setTimeout(() => setSuccess(''), 3000);
    } catch {}
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Invoices</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">Manage and track vendor invoices</p>
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="input-field w-auto">
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="paid">Paid</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      {success && <Alert type="success">{success}</Alert>}

      <Card>
        <div className="overflow-x-auto">
          {isLoading ? <LoadingPage /> : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[hsl(var(--border))]">
                  {['Invoice #', 'PO Number', 'Vendor', 'Invoice Date', 'Due Date', 'Amount', 'Status', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-[hsl(var(--muted-foreground))] uppercase whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {invoices.length === 0 ? (
                  <tr><td colSpan={8}>
                    <EmptyState icon={Receipt} title="No invoices yet" description="Invoices are generated from Purchase Orders" />
                  </td></tr>
                ) : invoices.map(inv => {
                  const isOverdue = new Date(inv.dueDate) < new Date() && inv.status === 'pending';
                  return (
                    <tr key={inv._id} className={`table-row ${isOverdue ? 'bg-red-500/5' : ''}`}>
                      <td className="px-4 py-3 font-mono text-xs text-emerald-400">{inv.invoiceNumber}</td>
                      <td className="px-4 py-3 font-mono text-xs text-[hsl(var(--muted-foreground))]">{inv.purchaseOrder?.poNumber || '—'}</td>
                      <td className="px-4 py-3 font-medium text-[hsl(var(--foreground))]">{inv.vendor?.vendorName}</td>
                      <td className="px-4 py-3 text-[hsl(var(--foreground))]">{formatDate(inv.invoiceDate)}</td>
                      <td className="px-4 py-3">
                        <span className={isOverdue ? 'text-red-400 font-medium' : 'text-[hsl(var(--foreground))]'}>
                          {formatDate(inv.dueDate)} {isOverdue && '⚠️'}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-semibold text-emerald-400">{formatCurrency(inv.grandTotal)}</td>
                      <td className="px-4 py-3"><Badge status={inv.status} /></td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => setViewInv(inv)} className="btn-ghost p-1.5 rounded-lg" title="View">
                            <Eye size={14} />
                          </button>
                          <a href={`/api/invoices/${inv._id}/download`} target="_blank" rel="noreferrer"
                            className="btn-ghost p-1.5 rounded-lg" title="Download PDF">
                            <Download size={14} />
                          </a>
                          <button onClick={() => handleEmail(inv._id)} disabled={emailing} className="btn-ghost p-1.5 rounded-lg" title="Email">
                            <Mail size={14} />
                          </button>
                          {inv.status !== 'paid' && (
                            <button onClick={() => handleMarkPaid(inv._id)} className="btn-ghost p-1.5 rounded-lg text-emerald-400" title="Mark Paid">
                              <CheckCircle size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Invoice Detail Modal */}
      <Modal open={!!viewInv} onClose={() => setViewInv(null)} title={`Invoice: ${viewInv?.invoiceNumber}`} size="xl">
        {viewInv && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <Badge status={viewInv.status} />
              <span className="text-sm font-semibold text-emerald-400">Status: Pending Payment</span>
            </div>
            <InvoiceDetail invoice={viewInv} />
            <div className="flex gap-3">
              <a href={`/api/invoices/${viewInv._id}/download`} target="_blank" rel="noreferrer" className="btn-secondary text-sm flex-1 justify-center">
                <Download size={14} /> Download PDF
              </a>
              <button onClick={() => handleEmail(viewInv._id)} className="btn-secondary text-sm flex-1 justify-center">
                <Mail size={14} /> Email Invoice
              </button>
              {viewInv.status !== 'paid' && (
                <button onClick={() => { handleMarkPaid(viewInv._id); setViewInv(null); }}
                  className="btn-primary text-sm flex-1 justify-center">
                  <CheckCircle size={14} /> Mark as Paid
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
