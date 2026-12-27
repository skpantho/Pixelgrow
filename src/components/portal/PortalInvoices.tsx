import React, { useEffect, useState } from 'react';
import {
  Plus,
  X,
  Trash2,
  Printer,
  CreditCard,
  CheckCircle2,
  Loader2,
  Download,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import {
  createInvoiceWithItems,
  fetchInvoiceItems,
  recordInvoicePayment,
  updateInvoiceStatusByAdmin,
} from '../../lib/firestoreService';
import { Invoice, InvoiceLineItem, InvoiceStatus, Project } from '../../types';
import { formatCurrency, generateInvoiceNumber } from '../../lib/validation';

interface PortalInvoicesProps {
  invoices: Invoice[];
  projects: Project[];
  loading: boolean;
}

const STATUS_FILTERS: ('All' | InvoiceStatus)[] = ['All', 'Unpaid', 'Paid', 'Overdue'];

function invoiceStatusColor(status: InvoiceStatus): string {
  if (status === 'Paid') return 'text-[#15803D]';
  if (status === 'Overdue') return 'text-[#B91C1C]';
  return 'text-[#B45309]';
}

export const PortalInvoices: React.FC<PortalInvoicesProps> = ({
  invoices,
  projects,
  loading,
}) => {
  const { user, isAdmin } = useAuth();
  const [filter, setFilter] = useState<'All' | InvoiceStatus>('All');
  const [showCreate, setShowCreate] = useState(false);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [viewingItems, setViewingItems] = useState<InvoiceLineItem[]>([]);
  const [payingInvoice, setPayingInvoice] = useState<Invoice | null>(null);

  // Create invoice form state
  const [selectedProjId, setSelectedProjId] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState(generateInvoiceNumber());
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().split('T')[0];
  });
  const [taxRate, setTaxRate] = useState(0);
  const [notes, setNotes] = useState('Thank you for partnering with PixelGrow Digital Agency.');
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([
    { description: 'Brand Strategy & Design Sprint', quantity: 1, unitPrice: 2500, amount: 2500 },
  ]);
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

  // Payment modal state
  const [payMethod, setPayMethod] = useState('Credit / Debit Card');
  const [cardHolder, setCardHolder] = useState('');
  const [cardLast4, setCardLast4] = useState('');
  const [bankRef, setBankRef] = useState('');
  const [payError, setPayError] = useState('');
  const [paying, setPaying] = useState(false);

  useEffect(() => {
    if (!viewingInvoice) {
      setViewingItems([]);
      return;
    }
    fetchInvoiceItems(viewingInvoice.id).then(setViewingItems);
  }, [viewingInvoice?.id]);

  const filtered = invoices.filter((i) => filter === 'All' || i.status === filter);
  const totalPaid = invoices.filter((i) => i.status === 'Paid').reduce((s, i) => s + i.total, 0);
  const totalOutstanding = invoices
    .filter((i) => i.status !== 'Paid')
    .reduce((s, i) => s + i.total, 0);

  const subtotalDraft = lineItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0),
    0
  );
  const taxDraft = (subtotalDraft * Number(taxRate || 0)) / 100;
  const totalDraft = subtotalDraft + taxDraft;

  const handleCreateInvoice = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    if (!user) return;
    const project = projects.find((p) => p.id === selectedProjId);
    if (!project) {
      setCreateError('Select a project to bill.');
      return;
    }
    const cleanItems = lineItems.filter((i) => i.description.trim().length >= 2 && i.quantity > 0);
    if (cleanItems.length === 0) {
      setCreateError('Add at least one valid line item.');
      return;
    }

    setCreating(true);
    try {
      await createInvoiceWithItems({
        invoiceNumber: invoiceNumber.trim() || generateInvoiceNumber(),
        project,
        issueDate: new Date().toISOString().split('T')[0],
        dueDate,
        taxRate: Number(taxRate || 0),
        notes,
        items: cleanItems,
        createdBy: user.uid,
      });
      setShowCreate(false);
      setInvoiceNumber(generateInvoiceNumber());
      setLineItems([{ description: '', quantity: 1, unitPrice: 0, amount: 0 }]);
    } catch {
      setCreateError('Could not create invoice. Verify Firestore rules allow admin writes.');
    } finally {
      setCreating(false);
    }
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payingInvoice) return;
    setPayError('');

    let reference = '';
    if (payMethod === 'Credit / Debit Card') {
      if (cardHolder.trim().length < 2) {
        setPayError('Enter the cardholder name.');
        return;
      }
      const digits = cardLast4.replace(/\D/g, '');
      if (digits.length < 4) {
        setPayError('Enter the last 4 digits of the payment card.');
        return;
      }
      reference = `CARD-${digits.slice(-4)}-${Date.now().toString().slice(-6)}`;
    } else {
      if (bankRef.trim().length < 4) {
        setPayError('Enter your bank or wire transfer reference ID.');
        return;
      }
      reference = bankRef.trim();
    }

    setPaying(true);
    try {
      await recordInvoicePayment({
        invoiceId: payingInvoice.id,
        paymentMethod: payMethod,
        paymentReference: reference,
      });
      setPayingInvoice(null);
      setCardHolder('');
      setCardLast4('');
      setBankRef('');
    } catch {
      setPayError('Unable to record payment confirmation. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Financial Summary Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
          <p className="text-xs text-[#5A5A62]">Outstanding Balance</p>
          <p className="font-mono text-2xl font-semibold text-[#111113] tabular-nums mt-1">
            {formatCurrency(totalOutstanding)}
          </p>
        </div>
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
          <p className="text-xs text-[#5A5A62]">Paid to Date</p>
          <p className="font-mono text-2xl font-semibold text-[#15803D] tabular-nums mt-1">
            {formatCurrency(totalPaid)}
          </p>
        </div>
        <div className="bg-white border border-[#E4E4E0] rounded-xl p-5">
          <p className="text-xs text-[#5A5A62]">Total Invoices</p>
          <p className="font-mono text-2xl font-semibold text-[#111113] tabular-nums mt-1">
            {invoices.length}
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex items-center gap-1 p-1 bg-[#ECECE7] rounded-lg">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                filter === s
                  ? 'bg-white text-[#111113] shadow-xs'
                  : 'text-[#5A5A62] hover:text-[#111113]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const esc = (v: unknown) => {
                  const s = String(v ?? '');
                  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
                  return `"${safe.replace(/"/g, '""')}"`;
                };
                const rows = [
                  ['Invoice', 'Project', 'Client', 'Issue Date', 'Due Date', 'Status', 'Total'].join(','),
                  ...filtered.map((inv) =>
                    [
                      inv.invoiceNumber,
                      inv.projectTitle,
                      inv.clientCompany || inv.clientName,
                      inv.issueDate,
                      inv.dueDate,
                      inv.status,
                      inv.total.toFixed(2),
                    ]
                      .map(esc)
                      .join(',')
                  ),
                ];
                const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `pixelgrow-invoices-${new Date().toISOString().split('T')[0]}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#111113] bg-white border border-[#E4E4E0] hover:bg-[#F8F8F6] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </button>
          )}

          {isAdmin && (
            <button
              type="button"
              onClick={() => {
                if (projects[0] && !selectedProjId) setSelectedProjId(projects[0].id);
                setShowCreate(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Invoice
            </button>
          )}
        </div>
      </div>

      {/* Invoices Table */}
      <div className="bg-white border border-[#E4E4E0] rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-8 space-y-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-10 bg-[#F1F1EE] rounded" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-medium text-[#111113] mb-1">No invoices found</p>
            <p className="text-xs text-[#5A5A62]">
              {isAdmin
                ? 'Create an invoice linked to any active client project.'
                : 'Invoices issued for your projects will appear here with online payment confirmation.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#E4E4E0] text-left text-xs font-medium text-[#5A5A62] bg-[#FAFAF8]">
                  <th className="py-3 px-4">Invoice</th>
                  <th className="py-3 px-4">Project</th>
                  {isAdmin && <th className="py-3 px-4">Client</th>}
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F1EE]">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F8F8F6] transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-[#111113] whitespace-nowrap">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3 px-4 text-[#111113] max-w-[240px] truncate">
                      {inv.projectTitle}
                    </td>
                    {isAdmin && (
                      <td className="py-3 px-4 text-[#5A5A62] whitespace-nowrap">
                        {inv.clientCompany || inv.clientName}
                      </td>
                    )}
                    <td className="py-3 px-4 font-mono text-[#5A5A62] whitespace-nowrap tabular-nums">
                      {inv.dueDate}
                    </td>
                    <td className={`py-3 px-4 font-medium whitespace-nowrap ${invoiceStatusColor(inv.status)}`}>
                      {inv.status}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-medium text-[#111113] tabular-nums whitespace-nowrap">
                      {formatCurrency(inv.total)}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-3">
                      <button
                        type="button"
                        onClick={() => setViewingInvoice(inv)}
                        className="text-xs font-medium text-[#5A5A62] hover:text-[#111113] cursor-pointer"
                      >
                        View
                      </button>
                      {inv.status !== 'Paid' && (
                        <button
                          type="button"
                          onClick={() => setPayingInvoice(inv)}
                          className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                        >
                          Pay Invoice
                        </button>
                      )}
                      {isAdmin && inv.status !== 'Paid' && (
                        <button
                          type="button"
                          onClick={() => updateInvoiceStatusByAdmin(inv.id, 'Paid')}
                          className="text-xs font-medium text-[#15803D] hover:underline cursor-pointer"
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Invoice Modal (Admin) */}
      {showCreate && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowCreate(false);
          }}
        >
          <form
            onSubmit={handleCreateInvoice}
            className="bg-white border border-[#E4E4E0] rounded-xl w-full max-w-2xl p-6 sm:p-8 relative my-auto space-y-5"
          >
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="absolute top-4 right-4 p-2 text-[#5A5A62] hover:text-[#111113] rounded-lg hover:bg-[#F1F1EE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div>
              <h3 className="font-display text-xl font-semibold text-[#111113]">Create Invoice</h3>
              <p className="text-xs text-[#5A5A62] mt-1">
                Bill a client directly for a project milestone or retainer.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#111113] mb-1">Project</label>
                <select
                  required
                  value={selectedProjId}
                  onChange={(e) => setSelectedProjId(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
                >
                  <option value="">Select project...</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} ({p.clientName})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">Invoice #</label>
                <input
                  type="text"
                  required
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#E4E4E0] rounded-lg"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">Due Date</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#E4E4E0] rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">Tax Rate (%)</label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  step={0.5}
                  value={taxRate}
                  onChange={(e) => setTaxRate(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm font-mono border border-[#E4E4E0] rounded-lg"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-medium text-[#111113]">Line Items</label>
                <button
                  type="button"
                  onClick={() =>
                    setLineItems((prev) => [
                      ...prev,
                      { description: '', quantity: 1, unitPrice: 0, amount: 0 },
                    ])
                  }
                  className="text-xs font-medium text-[#1D4ED8] hover:underline cursor-pointer"
                >
                  + Add Line
                </button>
              </div>
              <div className="space-y-2">
                {lineItems.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="text"
                      required
                      placeholder="Deliverable description"
                      value={item.description}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLineItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, description: val } : row))
                        );
                      }}
                      className="col-span-6 px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
                    />
                    <input
                      type="number"
                      min={1}
                      step={1}
                      value={item.quantity}
                      onChange={(e) => {
                        const qty = Number(e.target.value);
                        setLineItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, quantity: qty } : row))
                        );
                      }}
                      className="col-span-2 px-2.5 py-2 text-sm font-mono border border-[#E4E4E0] rounded-lg"
                    />
                    <input
                      type="number"
                      min={0}
                      step={0.01}
                      value={item.unitPrice}
                      onChange={(e) => {
                        const price = Number(e.target.value);
                        setLineItems((prev) =>
                          prev.map((row, i) => (i === idx ? { ...row, unitPrice: price } : row))
                        );
                      }}
                      className="col-span-3 px-2.5 py-2 text-sm font-mono border border-[#E4E4E0] rounded-lg"
                    />
                    <button
                      type="button"
                      disabled={lineItems.length === 1}
                      onClick={() => setLineItems((prev) => prev.filter((_, i) => i !== idx))}
                      className="col-span-1 flex justify-center text-[#5A5A62] hover:text-[#B91C1C] disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-[#E4E4E0] pt-4 flex flex-col items-end space-y-1 text-sm font-mono tabular-nums">
              <div className="flex justify-between w-52 text-[#5A5A62]">
                <span>Subtotal</span>
                <span>{formatCurrency(subtotalDraft)}</span>
              </div>
              <div className="flex justify-between w-52 text-[#5A5A62]">
                <span>Tax ({taxRate}%)</span>
                <span>{formatCurrency(taxDraft)}</span>
              </div>
              <div className="flex justify-between w-52 font-semibold text-[#111113] text-base pt-1 border-t border-[#E4E4E0]">
                <span>Total</span>
                <span>{formatCurrency(totalDraft)}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#111113] mb-1">Notes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#E4E4E0] rounded-lg"
              />
            </div>

            {createError && (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                {createError}
              </p>
            )}

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 text-sm font-medium text-[#111113] border border-[#E4E4E0] rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-60 cursor-pointer"
              >
                {creating && <Loader2 className="w-4 h-4 animate-spin" />}
                Send Invoice
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Printable Invoice Receipt Modal */}
      {viewingInvoice && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setViewingInvoice(null);
          }}
        >
          <div className="bg-white border border-[#E4E4E0] rounded-xl w-full max-w-2xl p-8 relative my-auto">
            <div className="no-print absolute top-4 right-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[#E4E4E0] rounded-lg hover:bg-[#F8F8F6] cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print
              </button>
              <button
                type="button"
                onClick={() => setViewingInvoice(null)}
                className="p-1.5 text-[#5A5A62] hover:text-[#111113] rounded-lg hover:bg-[#F1F1EE] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-between items-start border-b border-[#E4E4E0] pb-6 mb-6">
              <div>
                <p className="font-display text-2xl font-bold tracking-tight text-[#111113]">
                  PixelGrow
                </p>
                <p className="text-xs text-[#5A5A62] mt-1">
                  Digital Marketing &amp; Graphic Design Agency
                </p>
              </div>
              <div className="text-right pr-24 print:pr-0">
                <p className="font-mono text-sm font-semibold text-[#111113]">
                  {viewingInvoice.invoiceNumber}
                </p>
                <p className={`text-xs font-medium mt-1 ${invoiceStatusColor(viewingInvoice.status)}`}>
                  {viewingInvoice.status}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 text-sm mb-8">
              <div>
                <p className="text-xs text-[#5A5A62] mb-1">Billed To</p>
                <p className="font-medium text-[#111113]">{viewingInvoice.clientName}</p>
                {viewingInvoice.clientCompany && (
                  <p className="text-[#5A5A62]">{viewingInvoice.clientCompany}</p>
                )}
                <p className="text-xs text-[#5A5A62] mt-2">{viewingInvoice.projectTitle}</p>
              </div>
              <div className="text-right font-mono tabular-nums text-xs space-y-1">
                <p className="text-[#5A5A62]">Issued: {viewingInvoice.issueDate}</p>
                <p className="text-[#111113] font-medium">Due: {viewingInvoice.dueDate}</p>
                {viewingInvoice.paymentReference && (
                  <p className="text-[#15803D] pt-2">
                    Ref: {viewingInvoice.paymentReference}
                  </p>
                )}
              </div>
            </div>

            <table className="w-full text-sm mb-6">
              <thead>
                <tr className="border-b border-[#E4E4E0] text-left text-xs text-[#5A5A62]">
                  <th className="py-2">Description</th>
                  <th className="py-2 text-right">Qty</th>
                  <th className="py-2 text-right">Rate</th>
                  <th className="py-2 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F1EE]">
                {viewingItems.length === 0 ? (
                  <tr>
                    <td className="py-3 text-[#111113]">{viewingInvoice.projectTitle}</td>
                    <td className="py-3 text-right font-mono">1</td>
                    <td className="py-3 text-right font-mono">
                      {formatCurrency(viewingInvoice.subtotal)}
                    </td>
                    <td className="py-3 text-right font-mono">
                      {formatCurrency(viewingInvoice.subtotal)}
                    </td>
                  </tr>
                ) : (
                  viewingItems.map((item, idx) => (
                    <tr key={item.id || idx}>
                      <td className="py-3 text-[#111113]">{item.description}</td>
                      <td className="py-3 text-right font-mono">{item.quantity}</td>
                      <td className="py-3 text-right font-mono">
                        {formatCurrency(item.unitPrice)}
                      </td>
                      <td className="py-3 text-right font-mono">{formatCurrency(item.amount)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            <div className="flex flex-col items-end space-y-1 text-sm font-mono tabular-nums border-t border-[#E4E4E0] pt-4">
              <div className="flex justify-between w-52 text-[#5A5A62]">
                <span>Subtotal</span>
                <span>{formatCurrency(viewingInvoice.subtotal)}</span>
              </div>
              <div className="flex justify-between w-52 text-[#5A5A62]">
                <span>Tax ({viewingInvoice.taxRate}%)</span>
                <span>{formatCurrency(viewingInvoice.taxAmount)}</span>
              </div>
              <div className="flex justify-between w-52 font-semibold text-[#111113] text-base pt-2 border-t border-[#E4E4E0]">
                <span>Total Due</span>
                <span>{formatCurrency(viewingInvoice.total)}</span>
              </div>
            </div>

            {viewingInvoice.notes && (
              <p className="text-xs text-[#5A5A62] mt-8 pt-4 border-t border-[#F1F1EE]">
                {viewingInvoice.notes}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Client Payment Confirmation Modal */}
      {payingInvoice && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPayingInvoice(null);
          }}
        >
          <form
            onSubmit={handlePaySubmit}
            className="bg-white border border-[#E4E4E0] rounded-xl w-full max-w-md p-6 sm:p-7 relative space-y-5"
          >
            <button
              type="button"
              onClick={() => setPayingInvoice(null)}
              className="absolute top-4 right-4 p-2 text-[#5A5A62] hover:text-[#111113] rounded-lg hover:bg-[#F1F1EE] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-[#5A5A62]">
              <CreditCard className="w-4 h-4 text-[#1D4ED8]" />
              <span>Invoice Payment Record</span>
            </div>

            <div>
              <h3 className="font-display text-xl font-semibold text-[#111113]">
                Pay {payingInvoice.invoiceNumber}
              </h3>
              <p className="font-mono text-2xl font-semibold text-[#111113] tabular-nums mt-1">
                {formatCurrency(payingInvoice.total)}
              </p>
              <p className="text-xs text-[#5A5A62] mt-1">{payingInvoice.projectTitle}</p>
            </div>

            <div className="flex p-1 bg-[#F1F1EE] rounded-lg">
              {['Credit / Debit Card', 'Bank / Wire Transfer'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPayMethod(m)}
                  className={`flex-1 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                    payMethod === m
                      ? 'bg-white text-[#111113] shadow-xs'
                      : 'text-[#5A5A62] hover:text-[#111113]'
                  }`}
                >
                  {m === 'Credit / Debit Card' ? 'Card' : 'Bank Transfer'}
                </button>
              ))}
            </div>

            {payMethod === 'Credit / Debit Card' ? (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-[#111113] mb-1">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    required
                    value={cardHolder}
                    onChange={(e) => setCardHolder(e.target.value)}
                    placeholder="Camille Moreau"
                    className="w-full px-3.5 py-2 text-sm border border-[#E4E4E0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111113] mb-1">
                    Last 4 Digits (confirmation record — no card stored)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={4}
                    value={cardLast4}
                    onChange={(e) => setCardLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="4242"
                    className="w-full px-3.5 py-2 text-sm font-mono border border-[#E4E4E0] rounded-lg"
                  />
                </div>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-medium text-[#111113] mb-1">
                  Transfer / Wire Reference ID
                </label>
                <input
                  type="text"
                  required
                  value={bankRef}
                  onChange={(e) => setBankRef(e.target.value)}
                  placeholder="WIRE-2026-88412"
                  className="w-full px-3.5 py-2 text-sm font-mono border border-[#E4E4E0] rounded-lg"
                />
              </div>
            )}

            <p className="text-[11px] text-[#5A5A62] leading-relaxed bg-[#F8F8F6] rounded-lg p-3">
              Payment confirmation records a verified receipt reference on your invoice inside Firestore. No full card numbers are collected or stored. Connect a live Stripe server endpoint to process automatic card charges.
            </p>

            {payError && (
              <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3 py-2">
                {payError}
              </p>
            )}

            <button
              type="submit"
              disabled={paying}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] hover:bg-[#1E40AF] rounded-lg disabled:opacity-60 cursor-pointer"
            >
              {paying ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              Confirm Payment ({formatCurrency(payingInvoice.total)})
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
