import { Download, GraduationCap, Printer } from 'lucide-react';
import Modal from './Modal';
import { formatCurrency, formatMonthLabel } from '../lib/api';

export default function ReceiptModal({ receipt, onClose }) {
  if (!receipt) return null;

  const handleDownload = () => {
    const text = [
      '========================================',
      '        TUITION MASTER ACADEMY          ',
      '           OFFICIAL FEE RECEIPT         ',
      '========================================',
      `Receipt No     : ${receipt.receipt_number}`,
      `Payment Date   : ${receipt.payment_date}`,
      `Billing Month  : ${formatMonthLabel(receipt.billing_month)}`,
      '----------------------------------------',
      `Student Name   : ${receipt.student_name}`,
      `Class / Grade  : ${receipt.grade}`,
      `Batch          : ${receipt.batch_name || 'N/A'}`,
      `Parent Name    : ${receipt.parent_name}`,
      `Parent Phone   : ${receipt.parent_phone}`,
      '----------------------------------------',
      `Monthly Fee    : ${formatCurrency(receipt.monthly_fee)}`,
      `Amount Paid    : ${formatCurrency(receipt.amount_paid)}`,
      `Payment Mode   : ${receipt.payment_mode}`,
      `Month Total    : ${formatCurrency(receipt.total_paid_for_month)}`,
      `Balance Due    : ${formatCurrency(receipt.balance_remaining)}`,
      `Status         : ${receipt.fee_status}`,
      receipt.notes ? `Notes          : ${receipt.notes}` : '',
      '========================================',
      'Thank you for your payment!',
    ]
      .filter(Boolean)
      .join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Receipt-${receipt.receipt_number}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Modal isOpen={Boolean(receipt)} onClose={onClose} title="Official Fee Receipt" maxWidth="max-w-xl">
      <div
        id="printable-receipt"
        className="rounded-lg border-2 border-[#7C4D2B] bg-[#FAF6EC] p-6 text-[#1E3329]"
      >
        <div className="mb-4 h-1.5 w-full rounded-full bg-[#7C4D2B]" />
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-dashed border-[#7C4D2B]/40 pb-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border-2 border-[#7C4D2B] bg-[#1E3329] text-[#D4AF37]">
              <GraduationCap className="h-6 w-6" />
            </div>
            <div>
              <h4 className="font-chalk text-2xl leading-none text-[#1E3329]">
                Tuition Master Academy
              </h4>
              <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#5C361C]">
                Official Fee Receipt
              </p>
            </div>
          </div>
          <div className="text-right">
            <span
              className={`inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${
                receipt.fee_status === 'Paid'
                  ? 'bg-[#1E3329] text-[#8FD19E]'
                  : 'bg-[#7C4D2B] text-[#FAF6EC]'
              }`}
            >
              {receipt.fee_status}
            </span>
            <p className="font-data mt-1.5 font-mono text-sm font-bold text-[#1E3329]">
              {receipt.receipt_number}
            </p>
          </div>
        </div>

        <div className="font-data mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7C4D2B]">Student</p>
            <p className="mt-0.5 font-bold">{receipt.student_name}</p>
            <p className="text-xs text-[#4A5A51]">
              {receipt.grade} • {receipt.school_college}
            </p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7C4D2B]">
              Parent / Guardian
            </p>
            <p className="mt-0.5 font-bold">{receipt.parent_name}</p>
            <p className="text-xs text-[#4A5A51]">{receipt.parent_phone}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7C4D2B]">Batch</p>
            <p className="mt-0.5 font-medium">{receipt.batch_name || 'Unassigned'}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7C4D2B]">
              Billing Month
            </p>
            <p className="mt-0.5 font-medium">{formatMonthLabel(receipt.billing_month)}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7C4D2B]">
              Payment Date
            </p>
            <p className="mt-0.5 font-medium">{receipt.payment_date}</p>
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#7C4D2B]">
              Payment Mode
            </p>
            <p className="mt-0.5 font-medium">{receipt.payment_mode}</p>
          </div>
        </div>

        <div className="font-data mt-6 rounded-lg border border-dashed border-[#7C4D2B]/45 bg-[#F2ECDC] p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#4A5A51]">Monthly Fee</span>
            <span className="font-semibold">{formatCurrency(receipt.monthly_fee)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-base font-bold text-[#1E3329]">
            <span>Amount Received (This Receipt)</span>
            <span>{formatCurrency(receipt.amount_paid)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-dashed border-[#7C4D2B]/35 pt-2 text-sm">
            <span className="text-[#4A5A51]">Total Paid for Month</span>
            <span className="font-semibold">{formatCurrency(receipt.total_paid_for_month)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-sm">
            <span className="text-[#4A5A51]">Remaining Balance</span>
            <span className="font-bold text-[#7C4D2B]">
              {formatCurrency(receipt.balance_remaining)}
            </span>
          </div>
        </div>

        {receipt.notes && (
          <p className="mt-4 text-xs text-[#4A5A51]">
            <span className="font-bold text-[#1E3329]">Notes:</span> {receipt.notes}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-dashed border-[#7C4D2B]/35 pt-4 text-xs text-[#5C361C]">
          <span>Generated by Tuition Master</span>
          <span>Authorized Tutor Signature</span>
        </div>
      </div>

      <div className="no-print mt-5 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className="btn-chalk-outline inline-flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          <Download className="h-4 w-4" />
          Download Receipt
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-brass inline-flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>
      </div>
    </Modal>
  );
}
