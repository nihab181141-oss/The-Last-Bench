import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, Ruler, Shirt, X } from 'lucide-react';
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
      className="tlb-no-print fixed inset-0 z-[70] bg-[#02120C]/72 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tlb-size-chart-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
        className="w-full max-w-3xl max-h-[90dvh] flex flex-col rounded-[24px] bg-[#FFFFFF] border border-[#D9DFCE] shadow-[0_28px_70px_-15px_rgba(0,31,25,0.55)] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-[#001F19] tlb-bg-grid-dark text-[#FFFFFF] px-5 sm:px-6 py-4 flex items-center justify-between gap-3 shrink-0 border-b border-[#C8F34A]/18">
          <div className="flex items-center gap-3.5 min-w-0">
            <TlbStackedCrestSvg className="w-12 h-12 shrink-0" />
            <div className="min-w-0">
              <div className="font-heading text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C8F34A] inline-flex items-center gap-1.5">
                <Ruler className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Garment Fit Guide</span>
              </div>
              <h2
                id="tlb-size-chart-title"
                className="font-serif font-medium text-2xl sm:text-3xl leading-tight truncate"
              >
                XS – XXL Size Chart
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size chart"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-[12px] border border-[#FFFFFF]/22 bg-[#FFFFFF]/6 text-[#FFFFFF] hover:border-[#C8F34A] hover:text-[#C8F34A] transition-colors cursor-pointer shrink-0"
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
                    className={`min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-heading text-[10px] font-semibold uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#001F19] text-[#C8F34A] border-[#001F19] shadow-[0_6px_16px_-8px_rgba(0,31,25,0.5)]'
                        : 'bg-[#FFFFFF] text-[#001F19] border-[#D9DFCE] hover:bg-[#F5F4DC]'
                    }`}
                  >
                    <Shirt className="w-3 h-3" aria-hidden="true" />
                    <span>{chart.label}</span>
                  </button>
                );
              })}
            </div>

            <LayoutGroup id="tlb-size-unit-toggle">
              <div
                className="inline-flex self-start sm:self-auto items-center rounded-full bg-[#F5F4DC] border border-[#D9DFCE] p-1 shrink-0"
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
                      className={`relative min-w-[58px] min-h-[32px] px-3.5 py-1 rounded-full font-mono text-xs font-bold uppercase transition-colors cursor-pointer ${
                        active ? 'text-[#C8F34A]' : 'text-[#43544B] hover:text-[#001F19]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="tlb-unit-rect"
                          transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#001F19]"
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
          <div className="flex items-start gap-2.5 rounded-2xl bg-[#FFFFFF] border border-[#D9DFCE] px-4 py-3 text-xs text-[#43544B]">
            <Ruler className="w-4 h-4 text-[#063D30] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-[#001F19]">{activeChart.label}:</strong> {activeChart.fitNote}{' '}
              Standard studio tolerance is ±{unit === 'in' ? '0.5"' : '1.2 cm'}.
            </p>
          </div>

          {/* Measurement Table */}
          <div className="overflow-x-auto rounded-2xl border border-[#D9DFCE]">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-[#001F19] text-[#C8F34A] border-b border-[#001F19]">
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
              <tbody className="divide-y divide-[#D9DFCE] bg-[#FFFFFF]">
                {activeChart.rows.map((row) => (
                  <tr key={row.size} className="hover:bg-[#FFFFFF]/80 transition-colors">
                    <td className="px-4 py-3 font-sugo font-bold text-[#063D30]">{row.size}</td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#001F19]">
                      {formatMeasure(row.chest, unit)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#001F19]">
                      {formatMeasure(row.length, unit)}
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums text-[#001F19]">
                      {formatMeasure(row.shoulder, unit)}
                    </td>
                    {activeChart.hasSleeve && (
                      <td className="px-4 py-3 font-mono tabular-nums text-[#001F19]">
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
            <div className="p-3.5 rounded-2xl border border-[#D9DFCE] bg-[#FFFFFF] space-y-1">
              <div className="font-sugo font-bold uppercase text-[#063D30]">Chest</div>
              <p className="text-[#43544B] leading-relaxed">
                Lay your best-fitting garment flat, measure armhole to armhole, then double it.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl border border-[#D9DFCE] bg-[#FFFFFF] space-y-1">
              <div className="font-sugo font-bold uppercase text-[#063D30]">Length</div>
              <p className="text-[#43544B] leading-relaxed">
                Measure straight down from the highest shoulder seam next to the collar to the hem.
              </p>
            </div>
            <div className="p-3.5 rounded-2xl border border-[#D9DFCE] bg-[#FFFFFF] space-y-1">
              <div className="font-sugo font-bold uppercase text-[#063D30]">Between Sizes?</div>
              <p className="text-[#43544B] leading-relaxed">
                Size up for a relaxed campus drape, especially for hoodies and varsity jackets.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-[#D9DFCE] bg-[#F5F4DC] flex flex-wrap items-center justify-between gap-2 shrink-0 pb-[max(0.875rem,env(safe-area-inset-bottom))]">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#43544B]">
            <Info className="w-3.5 h-3.5 text-[#063D30]" aria-hidden="true" />
            Bulk orders include sample sizing confirmation before cutting.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] inline-flex items-center gap-1.5 px-5 py-2 tlb-btn-primary font-heading text-[11px] font-semibold uppercase tracking-[0.14em] cursor-pointer"
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Got It</span>
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};
