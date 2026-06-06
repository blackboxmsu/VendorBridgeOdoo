import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Star, TrendingDown, Clock, Send } from 'lucide-react';
import { useGetQuotationsQuery } from '../../store/api/quotationApi';
import { useGetRFQsQuery } from '../../store/api/rfqApi';
import { useCreateApprovalMutation } from '../../store/api/approvalApi';
import { formatCurrency } from '../../lib/utils';
import { Card, CardContent, CardHeader, CardTitle, Button, Badge, LoadingPage, Alert } from '../../components/shared';
import { StarRating } from '../../components/shared';

export default function QuotationCompare() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const rfqIdParam = searchParams.get('rfqId') || '';
  const [rfqId, setRfqId] = useState(rfqIdParam);
  const [success, setSuccess] = useState('');
  const [sortBy, setSortBy] = useState('price');

  const { data: rfqsData } = useGetRFQsQuery({ limit: 100 });
  const { data: quotationsRes, isLoading } = useGetQuotationsQuery(
    rfqId ? { rfqId } : {},
    { skip: !rfqId }
  );
  const [createApproval, { isLoading: submitting, error: approvalError }] = useCreateApprovalMutation();

  const rfqs = rfqsData?.data || [];
  const quotations = quotationsRes?.data || [];
  const selectedRFQ = rfqs.find(r => r._id === rfqId);

  const sorted = [...quotations].sort((a, b) =>
    sortBy === 'price' ? a.grandTotal - b.grandTotal
    : sortBy === 'delivery' ? (a.deliveryDays || 999) - (b.deliveryDays || 999)
    : b.vendor?.rating - a.vendor?.rating
  );

  const lowest = sorted[0];

  const submitApproval = async (q) => {
    try {
      await createApproval({
        rfq: rfqId,
        quotation: q._id,
        vendor: q.vendor?._id,
      }).unwrap();
      setSuccess('Approval workflow initiated!');
      setTimeout(() => navigate('/approvals'), 1500);
    } catch {}
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center gap-4 flex-wrap">
        <button onClick={() => navigate('/quotations')} className="btn-ghost p-2 rounded-lg">
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="page-title">Quotation Comparison</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">Compare quotes and select the best vendor</p>
        </div>
      </div>

      {success && <Alert type="success">{success}</Alert>}
      {approvalError && <Alert type="error">{approvalError.data?.message || 'Failed to submit approval'}</Alert>}

      {/* RFQ Selector */}
      <Card>
        <CardContent className="py-4">
          <div className="flex flex-wrap gap-3 items-center">
            <select value={rfqId} onChange={e => setRfqId(e.target.value)} className="input-field max-w-sm">
              <option value="">Select an RFQ to compare</option>
              {rfqs.map(r => <option key={r._id} value={r._id}>{r.rfqNumber} – {r.title}</option>)}
            </select>
            {rfqId && (
              <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="input-field w-40">
                <option value="price">Sort: Lowest Price</option>
                <option value="delivery">Sort: Fastest Delivery</option>
                <option value="rating">Sort: Highest Rating</option>
              </select>
            )}
          </div>
        </CardContent>
      </Card>

      {!rfqId ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="text-4xl mb-3">📊</div>
            <p className="text-[hsl(var(--muted-foreground))]">Select an RFQ above to compare quotations</p>
          </CardContent>
        </Card>
      ) : isLoading ? <LoadingPage /> : !sorted.length ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="text-4xl mb-3">📭</div>
            <p className="text-[hsl(var(--muted-foreground))]">No quotations received for this RFQ yet</p>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Summary Banner */}
          {selectedRFQ && (
            <Card className="border-emerald-500/20 bg-emerald-500/5">
              <CardContent className="py-4">
                <div className="flex items-center gap-3">
                  <CheckCircle size={18} className="text-emerald-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[hsl(var(--foreground))]">{selectedRFQ.rfqNumber} – {selectedRFQ.title}</p>
                    <p className="text-xs text-[hsl(var(--muted-foreground))]">{sorted.length} quotation{sorted.length !== 1 ? 's' : ''} received</p>
                  </div>
                  {lowest && (
                    <div className="ml-auto text-right">
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Lowest Bid</p>
                      <p className="text-lg font-bold text-emerald-400">{formatCurrency(lowest.grandTotal)}</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Comparison Grid */}
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${Math.min(sorted.length, 3)}, 1fr)` }}>
            {sorted.map((q, idx) => {
              const isWinner = q._id === lowest?._id;
              return (
                <Card key={q._id} className={`relative transition-all ${isWinner ? 'border-emerald-500/50 shadow-emerald-500/10 shadow-lg' : 'hover:border-[hsl(var(--border))]'}`}>
                  {isWinner && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="badge-green px-3 py-1 text-xs font-semibold">
                        <TrendingDown size={10} className="mr-1" />Best Price
                      </span>
                    </div>
                  )}
                  <CardHeader className={isWinner ? 'bg-emerald-500/5' : ''}>
                    <div className="text-center">
                      <div className="w-10 h-10 rounded-xl bg-[hsl(var(--secondary))] flex items-center justify-center text-lg font-bold text-emerald-400 mx-auto mb-2">
                        {idx + 1}
                      </div>
                      <CardTitle>{q.vendor?.vendorName}</CardTitle>
                      <div className="flex justify-center mt-1">
                        <StarRating rating={Math.round(q.vendor?.rating || 0)} />
                      </div>
                      <Badge status={q.status} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Price Breakdown */}
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-[hsl(var(--muted-foreground))]">Subtotal</span>
                        <span className="text-[hsl(var(--foreground))]">{formatCurrency(q.subtotal)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-[hsl(var(--muted-foreground))]">Tax</span>
                        <span className="text-[hsl(var(--foreground))]">{formatCurrency(q.totalTax)}</span>
                      </div>
                      <div className="flex justify-between text-base font-bold pt-2 border-t border-[hsl(var(--border))]">
                        <span className="text-[hsl(var(--foreground))]">Grand Total</span>
                        <span className={isWinner ? 'text-emerald-400' : 'text-[hsl(var(--foreground))]'}>
                          {formatCurrency(q.grandTotal)}
                        </span>
                      </div>
                    </div>

                    {/* Line Items */}
                    <div>
                      <p className="text-xs text-[hsl(var(--muted-foreground))] mb-2 uppercase tracking-wider">Items</p>
                      <div className="space-y-1">
                        {q.items?.map((item, i) => (
                          <div key={i} className="flex justify-between text-xs">
                            <span className="text-[hsl(var(--foreground))] truncate">{item.itemName} ×{item.quantity}</span>
                            <span className="text-[hsl(var(--muted-foreground))] ml-2">{formatCurrency(item.total)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[hsl(var(--border))]">
                      <div className="text-center p-2 bg-[hsl(var(--secondary))] rounded-lg">
                        <Clock size={14} className="mx-auto mb-1 text-[hsl(var(--muted-foreground))]" />
                        <div className="text-sm font-semibold text-[hsl(var(--foreground))]">{q.deliveryDays || '—'}</div>
                        <div className="text-[10px] text-[hsl(var(--muted-foreground))]">Days delivery</div>
                      </div>
                      <div className="text-center p-2 bg-[hsl(var(--secondary))] rounded-lg">
                        <Star size={14} className="mx-auto mb-1 text-yellow-400" />
                        <div className="text-sm font-semibold text-[hsl(var(--foreground))]">{(q.vendor?.rating || 0).toFixed(1)}</div>
                        <div className="text-[10px] text-[hsl(var(--muted-foreground))]">Rating</div>
                      </div>
                    </div>

                    {q.paymentTerms && (
                      <div className="text-xs text-[hsl(var(--muted-foreground))]">
                        <span className="font-medium">Payment:</span> {q.paymentTerms}
                      </div>
                    )}
                    {q.notes && (
                      <div className="text-xs text-[hsl(var(--muted-foreground))] bg-[hsl(var(--secondary))] rounded-lg p-2">
                        {q.notes}
                      </div>
                    )}

                    {/* Action */}
                    {q.status === 'submitted' && (
                      <Button className="w-full justify-center"
                        onClick={() => submitApproval(q)}
                        loading={submitting}
                        variant={isWinner ? 'primary' : 'secondary'}>
                        <Send size={13} /> Submit for Approval
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Comparison Table */}
          <Card>
            <CardHeader><CardTitle>Side-by-Side Comparison</CardTitle></CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[hsl(var(--border))]">
                    <th className="text-left px-4 py-3 text-xs font-semibold text-[hsl(var(--muted-foreground))] w-32">Criteria</th>
                    {sorted.map(q => (
                      <th key={q._id} className="text-center px-4 py-3 text-xs font-semibold text-[hsl(var(--muted-foreground))]">
                        {q.vendor?.vendorName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    { label: 'Grand Total', fn: q => <span className={q._id === lowest?._id ? 'text-emerald-400 font-bold' : ''}>{formatCurrency(q.grandTotal)}</span> },
                    { label: 'Subtotal', fn: q => formatCurrency(q.subtotal) },
                    { label: 'Total Tax', fn: q => formatCurrency(q.totalTax) },
                    { label: 'Delivery Days', fn: q => q.deliveryDays ? `${q.deliveryDays} days` : '—' },
                    { label: 'Payment Terms', fn: q => q.paymentTerms || '—' },
                    { label: 'Vendor Rating', fn: q => <StarRating rating={Math.round(q.vendor?.rating || 0)} /> },
                    { label: 'Status', fn: q => <Badge status={q.status} /> },
                  ].map(({ label, fn }) => (
                    <tr key={label} className="table-row">
                      <td className="px-4 py-3 text-[hsl(var(--muted-foreground))] font-medium text-xs">{label}</td>
                      {sorted.map(q => (
                        <td key={q._id} className="px-4 py-3 text-center text-[hsl(var(--foreground))]">{fn(q)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
