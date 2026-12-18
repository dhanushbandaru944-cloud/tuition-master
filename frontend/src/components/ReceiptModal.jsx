import { useRef } from 'react';
import { Download, GraduationCap, Printer } from 'lucide-react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import Modal from './Modal';
import { formatCurrency, formatMonthLabel } from '../lib/api';

gsap.registerPlugin(useGSAP);

export default function ReceiptModal({ receipt, onClose }) {
  const paperRef = useRef(null);

  useGSAP(
    () => {
      if (!receipt || !paperRef.current) return;
      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          paperRef.current,
          { y: -12, opacity: 0.4, scaleY: 0.96, transformOrigin: 'top center' },
          {
            y: 0,
            opacity: 1,
            scaleY: 1,
            duration: 0.42,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      });

      return () => mm.revert();
    },
    { scope: paperRef, dependencies: [receipt?.receipt_number] }
  );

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
        ref={paperRef}
        id="printable-receipt"
        className="apple-product-shadow overflow-hidden rounded-[18px] border border-[#e0e0e0] bg-[#ffffff] text-[#1d1d1f]"
      >
        <div className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#f0f0f0] pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-[11px] bg-[#1d1d1f] text-white">
                <GraduationCap className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-display text-xl font-semibold leading-none text-[#1d1d1f]">
                  TuitionMaster Academy
                </h4>
                <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-[#7a7a7a]">
                  Official Fee Receipt
                </p>
              </div>
            </div>
            <div className="text-right">
              <span
                className={`receipt-stamp text-xs ${
                  receipt.fee_status === 'Paid'
                    ? 'border-[#1a7f37] text-[#1a7f37]'
                    : 'border-[#0066cc] text-[#0066cc]'
                }`}
              >
                {receipt.fee_status}
              </span>
              <p className="font-mono-code mt-2 text-xs font-semibold text-[#333333]">
                {receipt.receipt_number}
              </p>
            </div>
          </div>

          <div className="font-data mt-5 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7a7a7a]">
                Student
              </p>
              <p className="mt-0.5 font-semibold text-[#1d1d1f]">{receipt.student_name}</p>
              <p className="text-xs text-[#7a7a7a]">
                {receipt.grade} • {receipt.school_college}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7a7a7a]">
                Parent / Guardian
              </p>
              <p className="mt-0.5 font-semibold text-[#1d1d1f]">{receipt.parent_name}</p>
              <p className="text-xs text-[#7a7a7a]">{receipt.parent_phone}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7a7a7a]">
                Batch
              </p>
              <p className="mt-0.5 font-normal text-[#333333]">
                {receipt.batch_name || 'Unassigned'}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7a7a7a]">
                Billing Month
              </p>
              <p className="mt-0.5 font-normal text-[#333333]">
                {formatMonthLabel(receipt.billing_month)}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7a7a7a]">
                Payment Date
              </p>
              <p className="mt-0.5 font-normal text-[#333333]">{receipt.payment_date}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#7a7a7a]">
                Payment Mode
              </p>
              <p className="mt-0.5 font-normal text-[#333333]">{receipt.payment_mode}</p>
            </div>
          </div>

          <div className="font-data mt-6 rounded-[11px] border border-[#e0e0e0] bg-[#f5f5f7] p-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#7a7a7a]">Monthly Fee</span>
              <span className="font-semibold text-[#1d1d1f]">
                {formatCurrency(receipt.monthly_fee)}
              </span>
            </div>
            <div className="mt-2 flex items-center justify-between text-base font-semibold text-[#1d1d1f]">
              <span>Amount Received (This Receipt)</span>
              <span className="text-[#0066cc]">{formatCurrency(receipt.amount_paid)}</span>
            </div>
            <div className="mt-2.5 flex items-center justify-between border-t border-[#e0e0e0] pt-2.5 text-sm">
              <span className="text-[#7a7a7a]">Total Paid for Month</span>
              <span className="font-semibold text-[#1d1d1f]">
                {formatCurrency(receipt.total_paid_for_month)}
              </span>
            </div>
            <div className="mt-1 flex items-center justify-between text-sm">
              <span className="text-[#7a7a7a]">Remaining Balance</span>
              <span className="font-semibold text-[#1d1d1f]">
                {formatCurrency(receipt.balance_remaining)}
              </span>
            </div>
          </div>

          {receipt.notes && (
            <p className="mt-4 text-xs text-[#7a7a7a]">
              <span className="font-semibold text-[#1d1d1f]">Notes:</span> {receipt.notes}
            </p>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-[#f0f0f0] pt-4 text-xs text-[#7a7a7a]">
            <span>TuitionMaster Academy</span>
            <span>Authorized Tutor Signature</span>
          </div>
        </div>
      </div>

      <div className="no-print mt-5 flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={handleDownload}
          className="btn-secondary inline-flex items-center gap-2 text-sm"
        >
          <Download className="h-4 w-4" />
          Download Receipt
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="btn-primary inline-flex items-center gap-2 text-sm"
        >
          <Printer className="h-4 w-4" />
          Print / Save PDF
        </button>
      </div>
    </Modal>
  );
}
