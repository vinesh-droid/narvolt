'use client';
import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { useUi } from '@/store/ui';

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const say = useUi((s) => s.say);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          say(`Copied ${text}`);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          say('Copy failed. Select the part number and copy it manually.');
        }
      }}
      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-ctl border border-line bg-white px-2.5 text-sm font-semibold transition duration-fast hover:border-ink active:scale-[0.98]"
      aria-label={copied ? 'Copied' : `${label} ${text}`}
    >
      {copied ? (
        <Check size={14} aria-hidden="true" className="text-ok" />
      ) : (
        <Copy size={14} aria-hidden="true" />
      )}
      {copied ? 'Copied' : label}
    </button>
  );
}
