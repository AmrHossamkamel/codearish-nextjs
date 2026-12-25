'use client';

import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Award, Printer } from 'lucide-react';

interface DiplomaCardProps {
  studentName: string;
  university: string;
  trackTitle: string;
  percentage: number;
  completedDate: string;
  verifyUrl: string;
}

export function DiplomaCard({
  studentName,
  university,
  trackTitle,
  percentage,
  completedDate,
  verifyUrl,
}: DiplomaCardProps) {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-extrabold text-[var(--accent-ink)]"
        >
          <Printer className="h-4 w-4" />
          طباعة / حفظ كـ PDF
        </button>
      </div>

      <div
        id="diploma-print-area"
        className="rounded-2xl border-2 border-[var(--accent)] bg-[var(--bg-surface)] p-8 text-center shadow-2xl sm:p-12"
      >
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)]">
          <Award className="h-8 w-8" />
        </div>

        <div className="mb-2 inline-block rounded-full border border-[var(--accent)]/40 bg-[var(--accent-subtle)] px-4 py-1 text-xs font-extrabold text-[var(--accent)]">
          {university}
        </div>

        <h1 className="mt-2 text-3xl font-extrabold">شهادة إتمام وتفوّق رسمية</h1>
        <p className="mt-3 text-sm text-[var(--ink-secondary)]">
          تشهد <strong className="text-[var(--ink-primary)]">أكاديمية كود عريش (CodeArish)</strong> بأن الطالب/ـة:
        </p>

        <div className="my-5 text-3xl font-extrabold text-[var(--accent)] sm:text-4xl">
          {studentName}
        </div>

        <p className="text-sm leading-relaxed text-[var(--ink-secondary)]">
          قد أتمّ بنجاح جميع المتطلبات العملية واجتاز اختبار مسار:
          <br />
          <strong className="mt-1 inline-block text-lg text-[var(--ink-primary)]">{trackTitle}</strong>
        </p>

        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-[var(--success-subtle)] px-5 py-1.5 text-sm font-extrabold text-[var(--success)]">
          النتيجة المعتمدة: {percentage}%
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-6 border-t border-[var(--border-hairline)] pt-6 text-right">
          <div>
            <div className="text-xs font-bold text-[var(--ink-primary)]">تاريخ الإصدار</div>
            <div className="tnum mt-0.5 text-xs text-[var(--ink-muted)]">{completedDate}</div>
            <div className="mt-2 text-[11px] text-[var(--ink-muted)]">
              أكاديمية كود عريش · نظام إدارة التعلّم التفاعلي
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-[var(--border-hairline)] bg-white p-2.5 text-slate-900">
            <QRCodeSVG value={verifyUrl} size={68} />
            <div className="text-right text-[10px] leading-snug">
              <div className="font-bold">شهادة موثّقة</div>
              <div className="text-slate-600">امسح الرمز للتحقق</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
