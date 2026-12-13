import type { CSSProperties } from 'react';
import type { PartStyle } from '@/types/catalog';

/** Visual style for each kind of part on the explorer stage. */
export const partStyles: Record<PartStyle, { style: CSSProperties; text: string }> = {
  // Light grey modules with 2px dividers every 32px
  module: {
    style: {
      background: 'repeating-linear-gradient(90deg, #E8ECF2 0 30px, #C3CBD8 30px 32px)',
      boxShadow: 'inset 0 10px 0 #D5DBE5',
    },
    text: '#334155',
  },
  busbar: {
    style: { background: 'linear-gradient(#D49B3A, #C08A2E 55%, #9C6F22)' },
    text: '#3b2a0a',
  },
  drive: {
    style: { background: '#1E3A8A', boxShadow: 'inset 0 0 0 6px #1b347c' },
    text: '#DBEAFE',
  },
  meter: {
    style: {
      background: '#1E3A8A',
      boxShadow: 'inset 0 0 0 10px #1b347c, inset 0 0 0 30px #0f1f4d',
    },
    text: '#DBEAFE',
  },
  mccb: { style: { background: '#0F172A', boxShadow: 'inset 0 0 0 1px #334155' }, text: '#CBD5E1' },
  network: {
    style: {
      background: 'repeating-linear-gradient(180deg, #0F172A 0 14px, #1e293b 14px 16px)',
      boxShadow: 'inset 0 0 0 1px #334155',
    },
    text: '#CBD5E1',
  },
  terminals: {
    style: { background: 'repeating-linear-gradient(90deg, #9AA4B2 0 6px, #C9D0DA 6px 12px)' },
    text: '#0F172A',
  },
  duct: {
    style: {
      background: 'repeating-linear-gradient(90deg, #CFD6E0 0 14px, #B5BECB 14px 20px)',
      boxShadow: 'inset 0 -14px 0 #CFD6E0',
    },
    text: '#334155',
  },
  safety: {
    style: { background: '#FFB020', boxShadow: 'inset 0 10px 0 #E09612' },
    text: '#0B1220',
  },
  psu: {
    style: {
      background: 'linear-gradient(90deg, #D7DDE6, #EEF1F5)',
      boxShadow: 'inset 0 0 0 1px #AEB7C4',
    },
    text: '#334155',
  },
  hmi: {
    style: { background: '#0F172A', boxShadow: 'inset 0 0 0 7px #334155, inset 0 0 0 9px #1E3A8A' },
    text: '#93C5FD',
  },
  gland: {
    style: {
      background:
        'radial-gradient(circle at center, #6B7587 0 9px, #9AA4B2 9px 14px, transparent 15px) 0 0 / 40px 40px, #2a3447',
    },
    text: '#E2E8F0',
  },
};
