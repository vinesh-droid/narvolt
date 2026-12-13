import { describe, expect, it } from 'vitest';
import { panels, STAGE } from '@/data/panels';
import { getCategory } from '@/lib/catalog';

describe('explorer panels', () => {
  for (const panel of panels) {
    it(`${panel.name}: every part stays inside the stage, assembled and exploded`, () => {
      expect(panel.parts).toHaveLength(10);
      for (const p of panel.parts) {
        for (const [x, y] of [
          [p.x, p.y],
          [p.x + p.dx, p.y + p.dy],
        ] as const) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(x + p.w).toBeLessThanOrEqual(STAGE.w);
          expect(y + p.h).toBeLessThanOrEqual(STAGE.h);
        }
      }
    });

    it(`${panel.name}: every part links to a real category`, () => {
      for (const p of panel.parts) expect(getCategory(p.categorySlug), p.label).toBeDefined();
    });
  }
});
