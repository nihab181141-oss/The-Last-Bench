import React, { useEffect, useState } from 'react';
import { Ruler, X } from 'lucide-react';
import { LayoutGroup, motion } from 'motion/react';
import { TlbStackedCrestSvg } from './TlbStackedCrestSvg';

export type SizeChartCategory =
  | 'hoodies'
  | 'oversized-tees'
  | 'regular-tees'
  | 'varsity'
  | 'sweatshirts';

interface SizeRow {
  size: string;
  chest: number;
  length: number;
  shoulder: number;
  sleeve?: number;
}

interface ChartConfig {
  id: SizeChartCategory;
  label: string;
  fitNote: string;
  hasSleeve: boolean;
  rows: SizeRow[];
}

const SIZE_CHARTS: ChartConfig[] = [
  {
    id: 'hoodies',
    label: 'Hoodies',
    fitNote: 'Relaxed unisex campus fit with pre-shrunk fleece allowance.',
    hasSleeve: true,
    rows: [
      { size: 'XS', chest: 38, length: 25.5, shoulder: 18, sleeve: 23 },
      { size: 'S', chest: 40, length: 26.5, shoulder: 19, sleeve: 23.5 },
      { size: 'M', chest: 42, length: 27.5, shoulder: 20, sleeve: 24.5 },
      { size: 'L', chest: 44, length: 28.5, shoulder: 21, sleeve: 25 },
      { size: 'XL', chest: 46, length: 29.5, shoulder: 22, sleeve: 25.5 },
      { size: 'XXL', chest: 48, length: 30.5, shoulder: 23, sleeve: 26 },
    ],
  },
  {
    id: 'oversized-tees',
    label: 'Oversized Tees',
    fitNote: 'Boxy dropped-shoulder silhouette crafted for everyday comfort.',
    hasSleeve: true,
    rows: [
      { size: 'XS', chest: 40, length: 26, shoulder: 20, sleeve: 8.5 },
      { size: 'S', chest: 42, length: 27, shoulder: 21, sleeve: 9 },
      { size: 'M', chest: 44, length: 28, shoulder: 22, sleeve: 9.5 },
      { size: 'L', chest: 46, length: 29, shoulder: 23, sleeve: 10 },
      { size: 'XL', chest: 48, length: 30, shoulder: 24, sleeve: 10.5 },
      { size: 'XXL', chest: 50, length: 31, shoulder: 25, sleeve: 11 },
    ],
  },
  {
    id: 'regular-tees',
    label: 'Regular Tees',
    fitNote: 'Classic true-to-size institutional fit suitable for all batches.',
    hasSleeve: true,
    rows: [
      { size: 'XS', chest: 36, length: 25, shoulder: 16.5, sleeve: 7.5 },
      { size: 'S', chest: 38, length: 26, shoulder: 17.5, sleeve: 8 },
      { size: 'M', chest: 40, length: 27, shoulder: 18.5, sleeve: 8.5 },
      { size: 'L', chest: 42, length: 28, shoulder: 19.5, sleeve: 9 },
      { size: 'XL', chest: 44, length: 29, shoulder: 20.5, sleeve: 9.5 },
      { size: 'XXL', chest: 46, length: 30, shoulder: 21.5, sleeve: 10 },
    ],
  },
  {
    id: 'varsity',
    label: 'Varsity Jackets',
    fitNote: 'Structured layering cut designed to sit comfortably over tees or hoodies.',
    hasSleeve: true,
    rows: [
      { size: 'XS', chest: 40, length: 25, shoulder: 18, sleeve: 23.5 },
      { size: 'S', chest: 42, length: 26, shoulder: 19, sleeve: 24 },
      { size: 'M', chest: 44, length: 27, shoulder: 20, sleeve: 25 },
      { size: 'L', chest: 46, length: 28, shoulder: 21, sleeve: 25.5 },
      { size: 'XL', chest: 48, length: 29, shoulder: 22, sleeve: 26 },
      { size: 'XXL', chest: 50, length: 30, shoulder: 23, sleeve: 26.5 },
    ],
  },
  {
    id: 'sweatshirts',
    label: 'Sweatshirts',
    fitNote: 'Clean unisex crewneck with ribbed cuffs and hem for crisp layering.',
    hasSleeve: true,
    rows: [
      { size: 'XS', chest: 38, length: 25, shoulder: 17.5, sleeve: 22.5 },
      { size: 'S', chest: 40, length: 26, shoulder: 18.5, sleeve: 23.5 },
      { size: 'M', chest: 42, length: 27, shoulder: 19.5, sleeve: 24 },
      { size: 'L', chest: 44, length: 28, shoulder: 20.5, sleeve: 24.5 },
      { size: 'XL', chest: 46, length: 29, shoulder: 21.5, sleeve: 25.5 },
      { size: 'XXL', chest: 48, length: 30, shoulder: 22.5, sleeve: 26 },
    ],
  },
];

export function detectSizeChartCategory(categoryName?: string): SizeChartCategory {
  const lower = (categoryName || '').toLowerCase();
  if (lower.includes('varsity') || lower.includes('jacket')) return 'varsity';
  if (lower.includes('sweatshirt') || lower.includes('crewneck')) return 'sweatshirts';
  if (lower.includes('oversized')) return 'oversized-tees';
  if (lower.includes('tee') || lower.includes('t-shirt') || lower.includes('farewell')) {
    return 'regular-tees';
  }
  return 'hoodies';
}

interface SizeChartModalProps {
  open: boolean;
  initialCategory?: string;
  onClose: () => void;
}

function formatMeasure(inches: number, unit: 'in' | 'cm'): string {
  if (unit === 'in') {
    return `${Number.isInteger(inches) ? inches : inches.toFixed(1)}"`;
  }
  return `${Math.round(inches * 2.54 * 10) / 10} cm`;
}

export const SizeChartModal: React.FC<SizeChartModalProps> = ({
  open,
  initialCategory,
  onClose,
}) => {
  const [selected, setSelected] = useState<SizeChartCategory>(() =>
    detectSizeChartCategory(initialCategory),
  );
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  useEffect(() => {
    if (open) {
      setSelected(detectSizeChartCategory(initialCategory));
    }
  }, [open, initialCategory]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const activeChart = SIZE_CHARTS.find((c) => c.id === selected) || SIZE_CHARTS[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.16 }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="tlb-no-print fixed inset-0 z-[70] bg-[#0F1A16]/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tlb-size-chart-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-[24px] bg-[#FFFFFF] border border-[#D4E5DC] shadow-[0_24px_60px_-15px_rgba(7,61,48,0.3)] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-[#073D30] text-[#FFFFFF] px-5 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <TlbStackedCrestSvg className="w-7 h-7 shrink-0 text-[#D2EFE0]" />
            <div className="min-w-0">
              <div className="font-ethnocentric text-[10px] uppercase tracking-[0.12em] text-[#D2EFE0]">
                GARMENT FIT GUIDE
              </div>
              <h2
                id="tlb-size-chart-title"
                className="font-bauhaus uppercase text-xl sm:text-2xl leading-tight truncate"
              >
                XS – XXL Size Chart
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size chart"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-[#FFFFFF]/25 text-[#FFFFFF] hover:bg-[#0B5241] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {/* Controls Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {SIZE_CHARTS.map((chart) => {
                const isActive = chart.id === selected;
                return (
                  <button
                    key={chart.id}
                    type="button"
                    onClick={() => setSelected(chart.id)}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-full font-sugo text-xs font-bold uppercase tracking-[0.05em] border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#073D30] text-[#FFFFFF] border-[#073D30]'
                        : 'bg-[#F2FBF6] text-[#0F1A16] border-[#D4E5DC] hover:bg-[#E1F6EA]'
                    }`}
                  >
                    {chart.label}
                  </button>
                );
              })}
            </div>

            <LayoutGroup id="tlb-size-unit-toggle">
              <div
                className="inline-flex self-start sm:self-auto items-center rounded-full bg-[#E1F6EA] border border-[#D4E5DC] p-1 shrink-0"
                role="group"
                aria-label="Measurement unit"
              >
                {(['in', 'cm'] as const).map((u) => {
                  const active = unit === u;
                  return (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setUnit(u)}
                      className={`relative min-w-[54px] min-h-[32px] px-3 py-1 rounded-full font-mono text-xs font-bold uppercase transition-colors cursor-pointer ${
                        active ? 'text-[#FFFFFF]' : 'text-[#4D5E57] hover:text-[#0F1A16]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="tlb-unit-pill"
                          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#073D30]"
                          aria-hidden="true"
                        />
                      )}
                      <span className="relative z-10">{u === 'in' ? 'Inches' : 'CM'}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>
          </div>

          {/* Fit note */}
          <div className="flex items-start gap-2.5 rounded-2xl bg-[#F2FBF6] border border-[#D4E5DC] px-4 py-3 text-xs text-[#4D5E57]">
            <Ruler className="w-4 h-4 text-[#073D30] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-[#0F1A16]">{activeChart.label}:</strong> {activeChart.fitNote}{' '}
              Standard studio tolerance is ±{unit === 'in' ? '0.5"' : '1.2 cm'}.
            </p>
          </div>

          {/* Measurement Table */}
          <div className="overflow-x-auto rounded-2xl border border-[#D4E5DC]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#E1F6EA] text-[#073D30] border-b border-[#D4E5DC]">
                <tr>
                  <th className="px-4 py-3 font-sugo font-bold uppercase tracking-[0.06em]">
                    Size
                  </th>
                  <th className="px-4 py-3 font-sugo font-bold uppercase tracking-[0.06em]">
                    Chest (Around)
                  </th>
                  <th className="px-4 py-3 font-sugo font-bold uppercase tracking-[0.06em]">
                    Length
                  </th>
                  <th className="px-4 py-3 font-sugo font-bold uppercase tracking-[0.06em]">
                    Shoulder
                  </th>
                  {activeChart.hasSleeve && (
                    <th className="px-4 py-3 font-sugo font-bold uppercase tracking-[0.06em]">
                      Sleeve
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D4E5DC] bg-[#FFFFFF]">
                {activeChart.rows.map((row) => (
                  <tr key={row.size} className="hover:bg-[#F2FBF6]/80 transition-colors">
                    <td className="px-4 py-3 font-sugo font-bold text-[#073D30]">{row.size}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#0F1A16]">
                      {formatMeasure(row.chest, unit)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#0F1A16]">
                      {formatMeasure(row.length, unit)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#0F1A16]">
                      {formatMeasure(row.shoulder, unit)}
                    </td>
                    {activeChart.hasSleeve && (
                      <td className="px-4 py-3 font-mono tabular-nums text-[#0F1A16]">
                        {row.sleeve !== undefined ? formatMeasure(row.sleeve, unit) : '—'}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* How to measure */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] space-y-1">
              <div className="font-sugo font-bold uppercase text-[#073D30]">Chest</div>
              <p className="text-[#4D5E57] leading-relaxed">
                Lay your best-fitting garment flat, measure armhole to armhole, then double it.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] space-y-1">
              <div className="font-sugo font-bold uppercase text-[#073D30]">Length</div>
              <p className="text-[#4D5E57] leading-relaxed">
                Measure straight down from the highest shoulder seam next to the collar to the hem.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl border border-[#D4E5DC] bg-[#F2FBF6] space-y-1">
              <div className="font-sugo font-bold uppercase text-[#073D30]">Between Sizes?</div>
              <p className="text-[#4D5E57] leading-relaxed">
                Size up for a relaxed campus drape, especially for hoodies and varsity jackets.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[#D4E5DC] bg-[#F2FBF6] flex flex-wrap items-center justify-between gap-2 shrink-0 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <span className="text-xs text-[#4D5E57]">
            Bulk orders include sample sizing confirmation before cutting.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-full tlb-btn-primary font-newmotor text-xs font-bold uppercase tracking-wider cursor-pointer"
          >
            Got It
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
