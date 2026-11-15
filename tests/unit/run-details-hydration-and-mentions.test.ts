import { describe, it, expect } from 'vitest';

describe('Run Details Client — Hydration & Mentions Logic', () => {
  describe('Entity Name and Sentiment Mapping', () => {
    function formatMentionDisplay(m: {
      entityName?: string;
      mentionType: 'PRIMARY_BRAND' | 'COMPETITOR' | 'OTHER';
      competitor?: { canonicalName: string };
      isPrimaryBrand?: boolean;
      sentiment?: string;
      listPosition?: number | null;
    }) {
      const isPrimary = m.mentionType === 'PRIMARY_BRAND' || Boolean(m.isPrimaryBrand);
      let displayName = m.entityName;
      if (!displayName) {
        if (isPrimary) {
          displayName = 'Primary Brand';
        } else if (m.mentionType === 'COMPETITOR') {
          displayName = m.competitor?.canonicalName || 'Competitor';
        } else {
          displayName = 'Unmatched Mention';
        }
      }

      return {
        label: isPrimary ? `★ ${displayName}` : displayName,
        position: m.listPosition,
        sentiment: m.sentiment || 'NOT_EVALUATED',
        isPrimary,
      };
    }

    it('renders real entity names for primary brand (e.g., Zomato)', () => {
      const result = formatMentionDisplay({
        entityName: 'Zomato',
        mentionType: 'PRIMARY_BRAND',
        sentiment: 'POSITIVE',
        listPosition: 1,
      });

      expect(result.label).toBe('★ Zomato');
      expect(result.position).toBe(1);
      expect(result.sentiment).toBe('POSITIVE');
      expect(result.isPrimary).toBe(true);
    });

    it('renders real entity names for competitors (e.g., Swiggy, Magicpin)', () => {
      const swiggy = formatMentionDisplay({
        entityName: 'Swiggy',
        mentionType: 'COMPETITOR',
        sentiment: 'NEUTRAL',
        listPosition: 2,
      });
      expect(swiggy.label).toBe('Swiggy');
      expect(swiggy.position).toBe(2);
      expect(swiggy.sentiment).toBe('NEUTRAL');
      expect(swiggy.isPrimary).toBe(false);

      const magicpin = formatMentionDisplay({
        entityName: 'Magicpin',
        mentionType: 'COMPETITOR',
        sentiment: 'NEGATIVE',
        listPosition: null,
      });
      expect(magicpin.label).toBe('Magicpin');
      expect(magicpin.position).toBeNull();
      expect(magicpin.sentiment).toBe('NEGATIVE');
    });

    it('provides appropriate fallback for genuinely unmatched entities without inventing names', () => {
      const unmatchedOther = formatMentionDisplay({
        mentionType: 'OTHER',
        sentiment: 'NOT_EVALUATED',
      });
      expect(unmatchedOther.label).toBe('Unmatched Mention');
      expect(unmatchedOther.isPrimary).toBe(false);

      const unnamedCompetitor = formatMentionDisplay({
        mentionType: 'COMPETITOR',
        sentiment: 'NEUTRAL',
      });
      expect(unnamedCompetitor.label).toBe('Competitor');
    });

    it('preserves all sentiment labels accurately', () => {
      const sentiments = ['POSITIVE', 'NEUTRAL', 'NEGATIVE', 'MIXED', 'NOT_EVALUATED'];
      for (const s of sentiments) {
        const result = formatMentionDisplay({
          entityName: 'TestBrand',
          mentionType: 'PRIMARY_BRAND',
          sentiment: s,
        });
        expect(result.sentiment).toBe(s);
      }
    });
  });

  describe('Running Tokens and Cost Accumulation', () => {
    it('aggregates live tokens and costs from loaded prompt runs during execution', () => {
      const run = {
        status: 'RUNNING',
        totalInputTokens: 0,
        totalOutputTokens: 0,
        actualCostPaise: 0,
        estimatedCostPaise: 157,
        promptRuns: [
          { inputTokens: 15, outputTokens: 1231, actualCostPaise: 40 },
          { inputTokens: 13, outputTokens: 475, actualCostPaise: 16 },
        ],
      };

      const promptRunsTokens =
        run.promptRuns?.reduce(
          (acc, pr) => acc + (pr.inputTokens || 0) + (pr.outputTokens || 0),
          0
        ) || 0;
      const promptRunsCostPaise =
        run.promptRuns?.reduce((acc, pr) => acc + (pr.actualCostPaise || 0), 0) || 0;

      const totalTokens =
        (run.totalInputTokens || 0) + (run.totalOutputTokens || 0) || promptRunsTokens;
      const costPaise =
        run.actualCostPaise > 0
          ? run.actualCostPaise
          : promptRunsCostPaise > 0
          ? promptRunsCostPaise
          : run.estimatedCostPaise ?? 0;

      expect(totalTokens).toBe(15 + 1231 + 13 + 475);
      expect(costPaise).toBe(56);
      expect((costPaise / 100).toFixed(3)).toBe('0.560');
    });

    it('uses final trackingRun values when run completes', () => {
      const run = {
        status: 'COMPLETED',
        totalInputTokens: 143,
        totalOutputTokens: 9106,
        actualCostPaise: 298,
        estimatedCostPaise: 157,
        promptRuns: [
          { inputTokens: 143, outputTokens: 9106, actualCostPaise: 298 },
        ],
      };

      const totalTokens = (run.totalInputTokens || 0) + (run.totalOutputTokens || 0);
      const costPaise = run.actualCostPaise > 0 ? run.actualCostPaise : (run.estimatedCostPaise ?? 0);

      expect(totalTokens).toBe(9249);
      expect(costPaise).toBe(298);
      expect((costPaise / 100).toFixed(3)).toBe('2.980');
    });
  });

  describe('Hydration-Safe Date Formatting', () => {
    it('produces deterministic ISO/UTC string for SSR fallback', () => {
      const isoDate = '2026-11-15T11:57:30.203Z';
      const d = new Date(isoDate);
      const fallback = d.toISOString().replace('T', ' ').substring(0, 19) + ' UTC';

      expect(fallback).toBe('2026-11-15 11:57:30 UTC');
    });
  });

  describe('Execution Status State Identification', () => {
    function getStatusFlags(status: string) {
      return {
        isSuccess: status === 'COMPLETED',
        isPartial: status === 'PARTIALLY_COMPLETED' || status === 'PARTIAL',
        isRunning: status === 'RUNNING',
        isQueued: status === 'QUEUED',
        isFailed: status === 'FAILED',
      };
    }

    it('accurately identifies RUNNING state with live evaluation', () => {
      const flags = getStatusFlags('RUNNING');
      expect(flags.isRunning).toBe(true);
      expect(flags.isSuccess).toBe(false);
      expect(flags.isFailed).toBe(false);
    });

    it('accurately identifies COMPLETED state', () => {
      const flags = getStatusFlags('COMPLETED');
      expect(flags.isSuccess).toBe(true);
      expect(flags.isRunning).toBe(false);
    });

    it('accurately identifies PARTIALLY_COMPLETED and PARTIAL states', () => {
      expect(getStatusFlags('PARTIALLY_COMPLETED').isPartial).toBe(true);
      expect(getStatusFlags('PARTIAL').isPartial).toBe(true);
    });

    it('accurately identifies QUEUED state', () => {
      expect(getStatusFlags('QUEUED').isQueued).toBe(true);
    });
  });
});
