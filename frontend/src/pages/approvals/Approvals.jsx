import { useState } from 'react';
import { useGetApprovalsQuery, useApproveStageMutation } from '../../store/api/approvalApi';
import { useCreatePOMutation } from '../../store/api/purchaseOrderApi';

import { CheckSquare, Clock, XCircle, CheckCircle, ChevronRight, FileText } from 'lucide-react';
import { formatDate, formatCurrency, getStatusConfig } from '../../lib/utils';
import { Card, CardContent, CardHeader, CardTitle, Badge, Modal, EmptyState, LoadingPage, Alert } from '../../components/shared';

const STAGES = [
  { key: 'submitted',   label: 'Submitted',   icon: FileText },
  { key: 'l1_review',   label: 'L1 Review',   icon: Clock },
  { key: 'l2_approval', label: 'L2 Approval', icon: CheckSquare },
  { key: 'generate_po', label: 'Generate PO', icon: CheckCircle },
];

function StageProgress({ currentStage, stages }) {
  const stageKeys = ['submitted', 'l1_review', 'l2_approval', 'generate_po'];
  const curIdx = stageKeys.indexOf(currentStage);
  return (
    <div className="flex items-center gap-1 my-4">
      {STAGES.map((s, i) => {
        const stageData = stages?.find(st => st.stage === s.key);
        const isDone = i < curIdx || (i === curIdx && stageData?.status === 'approved');
        const isCurrent = i === curIdx && stageData?.status !== 'rejected';
        const isRejected = stageData?.status === 'rejected';
        return (
          <div key={s.key} className="flex items-center gap-1 flex-1">
            <div className={`flex flex-col items-center flex-1 ${i > 0 ? 'min-w-0' : ''}`}>
              {i > 0 && (
                <div className={`h-0.5 w-full mb-2 rounded ${isDone ? 'bg-emerald-500' : 'bg-[hsl(var(--border))]'}`} />
              )}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0
                ${isRejected ? 'bg-red-500/20 text-red-400 border-2 border-red-500'
                : isDone ? 'bg-emerald-500 text-white'
                : isCurrent ? 'bg-emerald-500/20 text-emerald-400 border-2 border-emerald-500'
                : 'bg-[hsl(var(--secondary))] text-[hsl(var(--muted-foreground))] border-2 border-[hsl(var(--border))]'}`}>
                {isRejected ? <XCircle size={14} /> : isDone ? <CheckCircle size={14} /> : i + 1}
              </div>
              <span className="text-[10px] text-[hsl(var(--muted-foreground))] mt-1 text-center">{s.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ApprovalCard({ approval, onAction, onGeneratePO }) {
  const [modal, setModal] = useState(null); // 'approve' | 'reject'
  const [remarks, setRemarks] = useState('');
  const [approveStage, { isLoading }] = useApproveStageMutation();

  const stageMap = { submitted: 'l1_review', l1_review: 'l1_review', l2_approval: 'l2_approval' };
  const actionStage = stageMap[approval.currentStage] || approval.currentStage;

  const handleAction = async (status) => {
    await approveStage({ id: approval._id, stage: actionStage, status, remarks });
    setModal(null); setRemarks('');
  };

  const isPending = approval.status === 'pending';
  const isApproved = approval.status === 'approved';
  const isRejected = approval.status === 'rejected';

  return (
    <Card className={`transition-all ${isApproved ? 'border-emerald-500/30' : isRejected ? 'border-red-500/30' : ''}`}>
      <CardContent className="p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <div className="text-xs text-[hsl(var(--muted-foreground))] mb-1">
              {approval.rfq?.rfqNumber} • {formatDate(approval.createdAt)}
            </div>
            <h3 className="text-sm font-semibold text-[hsl(var(--foreground))]">{approval.rfq?.title}</h3>
            <p className="text-xs text-emerald-400 mt-0.5">{approval.vendor?.vendorName}</p>
          </div>
          <Badge status={approval.status} />
        </div>

        {/* Stage Progress */}
        <StageProgress currentStage={approval.currentStage} stages={approval.stages} />

        {/* Quotation Summary */}
        {approval.quotation && (
          <div className="bg-[hsl(var(--secondary))] rounded-lg p-3 mb-4 text-sm">
            <div className="flex justify-between">
              <span className="text-[hsl(var(--muted-foreground))]">Grand Total</span>
              <span className="font-bold text-emerald-400">{formatCurrency(approval.quotation.grandTotal)}</span>
            </div>
            {approval.quotation.deliveryDays && (
              <div className="flex justify-between mt-1">
                <span className="text-[hsl(var(--muted-foreground))]">Delivery</span>
                <span className="text-[hsl(var(--foreground))]">{approval.quotation.deliveryDays} days</span>
              </div>
            )}
          </div>
        )}

        {/* Remarks from stages */}
        {approval.stages?.filter(s => s.remarks).map((s, i) => (
          <div key={i} className="text-xs text-[hsl(var(--muted-foreground))] bg-[hsl(var(--secondary))] rounded p-2 mb-2">
            <span className="font-medium capitalize">{s.stage}:</span> {s.remarks}
          </div>
        ))}

        {/* Actions */}
        <div className="flex gap-2 mt-3">
          {isPending && (
            <>
              <button onClick={() => setModal('approve')}
                className="flex-1 btn-primary text-xs py-2 justify-center">
                <CheckCircle size={13} /> Approve
              </button>
              <button onClick={() => setModal('reject')}
                className="flex-1 btn-ghost text-xs py-2 justify-center text-red-400 hover:text-red-300 border border-red-500/20">
                <XCircle size={13} /> Reject
              </button>
            </>
          )}
          {approval.currentStage === 'generate_po' && isApproved && (
            <button onClick={() => onGeneratePO(approval)}
              className="flex-1 btn-primary text-xs py-2 justify-center bg-emerald-600 hover:bg-emerald-500">
              <FileText size={13} /> Generate PO
            </button>
          )}
        </div>
      </CardContent>

      {/* Approve/Reject Modal */}
      <Modal open={!!modal} onClose={() => setModal(null)} title={modal === 'approve' ? 'Approve Request' : 'Reject Request'}>
        <div className="space-y-4">
          <p className="text-sm text-[hsl(var(--muted-foreground))]">
            {modal === 'approve' ? 'Add any remarks for approval:' : 'Please provide reason for rejection:'}
          </p>
          <textarea value={remarks} onChange={e => setRemarks(e.target.value)}
            className="input-field resize-none" rows={3}
            placeholder={modal === 'approve' ? 'Approved - meets all criteria...' : 'Rejection reason...'} />
          <div className="flex gap-3 justify-end">
            <button onClick={() => setModal(null)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={() => handleAction(modal === 'approve' ? 'approved' : 'rejected')}
              disabled={isLoading}
              className={modal === 'approve' ? 'btn-primary text-sm' : 'px-4 py-2 bg-red-500/20 text-red-400 hover:bg-red-500/30 rounded-lg text-sm transition-colors'}>
              {modal === 'approve' ? 'Confirm Approve' : 'Confirm Reject'}
            </button>
          </div>
        </div>
      </Modal>
    </Card>
  );
}

export default function Approvals() {
  const { data, isLoading } = useGetApprovalsQuery();
  const [createPO, { isLoading: creatingPO }] = useCreatePOMutation();
  const [success, setSuccess] = useState('');
  const [activeTab, setActiveTab] = useState('all');

  const approvals = data?.data || [];
  const filtered = activeTab === 'all' ? approvals : approvals.filter(a => a.status === activeTab);

  const handleGeneratePO = async (approval) => {
    try {
      const q = approval.quotation;
      await createPO({
        rfq: approval.rfq?._id,
        quotation: approval.quotation?._id || approval.quotation,
        vendor: approval.vendor?._id,
        approval: approval._id,
        items: q?.items || [],
        subtotal: q?.subtotal,
        totalTax: q?.totalTax,
        grandTotal: q?.grandTotal,
        paymentTerms: q?.paymentTerms,
        deliveryDate: q?.deliveryDays ? new Date(Date.now() + q.deliveryDays * 86400000) : undefined,
      }).unwrap();
      setSuccess('Purchase Order generated successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  const tabs = [
    { key: 'all', label: 'All', count: approvals.length },
    { key: 'pending', label: 'Pending', count: approvals.filter(a => a.status === 'pending').length },
    { key: 'approved', label: 'Approved', count: approvals.filter(a => a.status === 'approved').length },
    { key: 'rejected', label: 'Rejected', count: approvals.filter(a => a.status === 'rejected').length },
  ];

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="page-title">Approval Workflow</h1>
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-0.5">Multi-stage procurement approval chain</p>
        </div>
      </div>

      {success && <Alert type="success">{success}</Alert>}

      {/* Tabs */}
      <Card>
        <CardContent className="py-3">
          <div className="flex gap-1 flex-wrap">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2
                  ${activeTab === t.key ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))]'}`}>
                {t.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === t.key ? 'bg-emerald-500/30' : 'bg-[hsl(var(--secondary))]'}`}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {isLoading ? <LoadingPage /> : filtered.length === 0 ? (
        <Card><CardContent><EmptyState icon={CheckSquare} title="No approvals found" description="Approvals appear when quotations are submitted for review" /></CardContent></Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map(a => (
            <ApprovalCard key={a._id} approval={a} onGeneratePO={handleGeneratePO} />
          ))}
        </div>
      )}
    </div>
  );
}
