'use client';

import React, { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';

const DEFAULT_HTML = `<div style="font-family:sans-serif;direction:rtl;background:#14171F;color:#F3F4F0;padding:20px;border-radius:12px;border:1px solid #F5A623;">
  <span style="font-size:11px;color:#F5A623;font-weight:700;">LIVE STUDIO PREVIEW</span>
  <h2 style="margin:6px 0;font-size:20px;">أهلاً بك في أكاديمية كود عريش</h2>
  <p style="color:#A6B0C2;font-size:13px;margin:0 0 12px;">جرّب تعديل هذا الكود واضغط تشغيل لترى التغيير فوراً!</p>
  <button onclick="this.textContent='تم التفاعل بنجاح ✓';this.style.background='#10B981'" style="background:#F5A623;color:#0C0E12;border:0;padding:8px 16px;border-radius:7px;font-weight:700;cursor:pointer;">
    اضغط للتجربة
  </button>
</div>`;

export function LiveMiniLab() {
  const [code, setCode] = useState(DEFAULT_HTML);
  const [rendered, setRendered] = useState(DEFAULT_HTML);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          <span className="font-mono-code mr-2 text-xs font-semibold text-[var(--ink-secondary)]">
            preview.html · Live Lab
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setCode(DEFAULT_HTML);
              setRendered(DEFAULT_HTML);
            }}
            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-strong)] px-2.5 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            استعادة
          </button>
          <button
            type="button"
            onClick={() => setRendered(code)}
            className="inline-flex items-center gap-1 rounded-md bg-[var(--accent)] px-3 py-1 text-xs font-bold text-[var(--accent-ink)] hover:opacity-90"
          >
            <Play className="h-3.5 w-3.5" />
            تشغيل الكود
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 divide-y divide-[var(--border-hairline)] md:grid-cols-2 md:divide-x md:divide-y-0 md:divide-x-reverse">
        <textarea
          value={code}
          onChange={(e) => setCode(e.target.value)}
          spellCheck={false}
          aria-label="محرر المعاينة الحية"
          className="font-mono-code ltr h-60 w-full resize-none bg-[var(--bg-code)] p-4 text-xs leading-relaxed text-[#E2E8F0] focus:outline-none"
        />
        <div className="h-60 bg-[#0A0D13] p-3">
          <iframe
            title="معاينة الكود المباشرة"
            sandbox="allow-scripts"
            srcDoc={`<!DOCTYPE html><html lang="ar" dir="rtl"><body style="margin:0;padding:8px;background:#0A0D13;">${rendered}</body></html>`}
            className="h-full w-full rounded-lg border border-[var(--border-hairline)] bg-[#0A0D13]"
          />
        </div>
      </div>
    </div>
  );
}
