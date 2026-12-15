import React, { useMemo, useState } from 'react';
import {
  calculateLeadTime,
  formatLongDeliveryDate,
  formatMonthYear,
  parseIsoDate,
  toIsoDate,
} from '../data/studioData';
import { IntakeDraft } from '../types/studio';

interface Step3SmartTimelineProps {
  draft: IntakeDraft;
  onSelectDeliveryDate: (isoDate: string) => void;
  onBack: () => void;
  onContinue: () => void;
}

export const Step3SmartTimeline: React.FC<Step3SmartTimelineProps> = ({
  draft,
  onSelectDeliveryDate,
  onBack,
  onContinue,
}) => {
  const leadCalc = useMemo(() => calculateLeadTime(draft), [draft]);
  const earliestDate = useMemo(() => parseIsoDate(leadCalc.earliestDateIso), [leadCalc.earliestDateIso]);

  const activeDeliveryIso =
    draft.selectedDeliveryDateIso && draft.selectedDeliveryDateIso >= leadCalc.earliestDateIso
      ? draft.selectedDeliveryDateIso
      : leadCalc.earliestDateIso;

  const activeDeliveryDate = useMemo(() => parseIsoDate(activeDeliveryIso), [activeDeliveryIso]);

  const [viewMonth, setViewMonth] = useState<{ year: number; month: number }>(() => ({
    year: activeDeliveryDate.getFullYear(),
    month: activeDeliveryDate.getMonth(),
  }));

  const earliestMonthKey = earliestDate.getFullYear() * 12 + earliestDate.getMonth();
  const currentMonthKey = viewMonth.year * 12 + viewMonth.month;
  const canGoPrev = currentMonthKey > earliestMonthKey;

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    setViewMonth((prev) => {
      const m = prev.month - 1;
      return m < 0 ? { year: prev.year - 1, month: 11 } : { year: prev.year, month: m };
    });
  };

  const handleNextMonth = () => {
    setViewMonth((prev) => {
      const m = prev.month + 1;
      return m > 11 ? { year: prev.year + 1, month: 0 } : { year: prev.year, month: m };
    });
  };

  // Build Mon-Sun calendar grid for viewMonth
  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewMonth.year, viewMonth.month, 1);
    const daysInMonth = new Date(viewMonth.year, viewMonth.month + 1, 0).getDate();
    // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const leadingEmpty = (firstDay.getDay() + 6) % 7;

    const cells: Array<{
      key: string;
      dayNum: number | null;
      iso: string | null;
      isLocked: boolean;
      isEarliest: boolean;
      isSelected: boolean;
      isWeekend: boolean;
    }> = [];

    for (let i = 0; i < leadingEmpty; i++) {
      cells.push({
        key: `empty-${i}`,
        dayNum: null,
        iso: null,
        isLocked: false,
        isEarliest: false,
        isSelected: false,
        isWeekend: false,
      });
    }

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const d = new Date(viewMonth.year, viewMonth.month, dayNum);
      const iso = toIsoDate(d);
      const dow = d.getDay();
      const isWeekend = dow === 0 || dow === 6;
      const isLocked = iso < leadCalc.earliestDateIso;
      const isEarliest = iso === leadCalc.earliestDateIso;
      const isSelected = iso === activeDeliveryIso;

      cells.push({
        key: iso,
        dayNum,
        iso,
        isLocked,
        isEarliest,
        isSelected,
        isWeekend,
      });
    }

    return cells;
  }, [viewMonth, leadCalc.earliestDateIso, activeDeliveryIso]);

  const earliestFormatted = formatLongDeliveryDate(leadCalc.earliestDateIso);
  const selectedFormatted = formatLongDeliveryDate(activeDeliveryIso);

  return (
    <>
      {/* Page Title */}
      <div className="mb-6">
        <h1 className="text-[24px] leading-[32px] md:text-[32px] md:leading-[40px] font-semibold tracking-[-0.015em] text-on-surface">
          Smart Timeline &amp; Lead Time Breakdown
        </h1>
        <p className="text-[14px] leading-[22px] text-on-surface-variant mt-1">
          Calculated from your selected creative units, production dependencies, and current studio
          capacity.
        </p>
      </div>

      {/* 12-Column Asymmetric Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): Hero Delivery Card + Itemized Breakdown */}
        <div className="lg:col-span-7 space-y-6">
          {/* 1) Highlighted Hero Card with Emerald Accent */}
          <section className="bg-surface-container border border-secondary/40 rounded-xl p-6 relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary/15 text-secondary text-[11px] font-semibold tracking-[0.04em]">
                <span className="material-symbols-outlined text-[15px]">verified</span>
                Earliest Realistic Delivery Date
              </div>
              <span className="text-[12px] font-medium text-on-surface-variant">
                Excludes weekends &amp; public holidays
              </span>
            </div>

            <h2 className="text-[22px] leading-[30px] font-semibold tracking-[-0.01em] text-on-surface tabular-nums">
              {earliestFormatted} —{' '}
              <span className="text-secondary">{leadCalc.totalDays} Working Days</span>
            </h2>
            <p className="text-[13px] leading-[20px] text-on-surface-variant mt-2">
              This baseline guarantees full QA, broadcast compliance checks, and production buffer
              for your selected creative units and readiness requirements.
            </p>
          </section>

          {/* 2) Transparent Itemized Breakdown List */}
          <section className="bg-surface-container border border-outline-variant rounded-xl overflow-hidden">
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container-low">
              <div>
                <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                  Lead Time Breakdown
                </h3>
                <p className="text-[13px] text-on-surface-variant">
                  Transparent calculation of every production modifier
                </p>
              </div>
              <span className="text-[12px] font-medium text-on-surface-variant bg-surface-container-high px-3 py-1 rounded-full border border-outline-variant tabular-nums">
                {leadCalc.factors.length} {leadCalc.factors.length === 1 ? 'Factor' : 'Factors'}
              </span>
            </div>

            <ul className="divide-y divide-outline-variant">
              {leadCalc.factors.map((factor) => (
                <li
                  key={factor.id}
                  className="px-6 py-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${
                        factor.isModifier
                          ? 'bg-tertiary/10 border-tertiary/30 text-tertiary'
                          : 'bg-surface-container-high border-outline-variant text-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">
                        {factor.icon}
                      </span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[14px] font-medium text-on-surface">{factor.label}</p>
                        {factor.isModifier && (
                          <span className="px-2.5 py-0.5 rounded-full bg-tertiary/15 text-tertiary text-[11px] font-semibold">
                            Lead-Time Added
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-on-surface-variant mt-0.5">
                        {factor.description}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[14px] font-semibold whitespace-nowrap tabular-nums ${
                      factor.isModifier ? 'text-tertiary' : 'text-on-surface'
                    }`}
                  >
                    +{factor.days} {factor.days === 1 ? 'day' : 'days'}
                  </span>
                </li>
              ))}
            </ul>

            {/* Total Footer Row */}
            <div className="px-6 py-4 bg-surface-container-low border-t border-outline-variant flex items-center justify-between">
              <span className="text-[14px] font-medium text-on-surface">
                Total Calculated Lead Time
              </span>
              <span className="text-[18px] font-semibold text-secondary tabular-nums">
                {leadCalc.totalDays} Working Days
              </span>
            </div>
          </section>
        </div>

        {/* Right Column (5 cols): Interactive Calendar Picker */}
        <aside className="lg:col-span-5 bg-surface-container border border-outline-variant rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                Select Target Delivery
              </h3>
              <p className="text-[13px] text-on-surface-variant">
                {formatMonthYear(viewMonth.year, viewMonth.month)}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous month"
                disabled={!canGoPrev}
                onClick={handlePrevMonth}
                className={`w-8 h-8 rounded-lg border border-outline-variant flex items-center justify-center transition-colors ${
                  canGoPrev
                    ? 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                    : 'text-on-surface-variant/40 cursor-not-allowed'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">chevron_left</span>
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={handleNextMonth}
                className="w-8 h-8 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high flex items-center justify-center transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">chevron_right</span>
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
              <span key={d} className="text-[11px] font-semibold text-on-surface-variant py-1">
                {d}
              </span>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell) => {
              if (!cell.dayNum || !cell.iso) {
                return <div key={cell.key} className="h-11" />;
              }

              if (cell.isLocked) {
                return (
                  <button
                    key={cell.key}
                    type="button"
                    disabled
                    title="Locked: Before earliest realistic delivery"
                    className="h-11 rounded-lg bg-surface-container-lowest/60 border border-outline-variant/40 text-on-surface-variant/40 flex flex-col items-center justify-center cursor-not-allowed tabular-nums"
                  >
                    <span className="text-[12px] leading-none">{cell.dayNum}</span>
                    <span className="material-symbols-outlined text-[11px] mt-0.5">lock</span>
                  </button>
                );
              }

              if (cell.isSelected && cell.isEarliest) {
                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => onSelectDeliveryDate(cell.iso!)}
                    className="h-11 rounded-lg bg-secondary/20 border-2 border-secondary text-secondary text-[14px] font-semibold flex items-center justify-center transition-all tabular-nums"
                  >
                    {cell.dayNum}
                  </button>
                );
              }

              if (cell.isSelected) {
                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => onSelectDeliveryDate(cell.iso!)}
                    className="h-11 rounded-lg bg-primary-container/25 border-2 border-primary text-primary text-[14px] font-semibold flex items-center justify-center transition-all tabular-nums"
                  >
                    {cell.dayNum}
                  </button>
                );
              }

              if (cell.isEarliest) {
                return (
                  <button
                    key={cell.key}
                    type="button"
                    onClick={() => onSelectDeliveryDate(cell.iso!)}
                    className="h-11 rounded-lg bg-secondary/10 border border-secondary/50 text-secondary hover:bg-secondary/20 text-[12px] font-semibold flex items-center justify-center transition-colors tabular-nums"
                  >
                    {cell.dayNum}
                  </button>
                );
              }

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => onSelectDeliveryDate(cell.iso!)}
                  className={`h-11 rounded-lg bg-surface-container-low border hover:border-primary hover:bg-surface-container-high text-[12px] font-medium flex items-center justify-center transition-colors tabular-nums ${
                    cell.isWeekend
                      ? 'border-outline-variant/60 text-on-surface-variant'
                      : 'border-outline-variant text-on-surface'
                  }`}
                >
                  {cell.dayNum}
                </button>
              );
            })}
          </div>

          {/* Legend & Selected Date Readout */}
          <div className="mt-5 pt-4 border-t border-outline-variant space-y-3">
            <div className="flex items-center justify-between text-[12px] gap-2">
              <span className="text-on-surface-variant">Selected Delivery:</span>
              <span className="text-secondary text-[14px] font-semibold tabular-nums text-right">
                {selectedFormatted}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-[11px] font-semibold text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary inline-block" />
                Earliest Available
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <span className="material-symbols-outlined text-[13px]">lock</span>
                Locked (&lt; {leadCalc.totalDays} Days)
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky Bottom Glassmorphic Action Bar */}
      <footer className="fixed bottom-0 inset-x-0 z-40 bg-surface-container-low/85 backdrop-blur-md border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2.5 rounded-lg border border-outline-variant text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high text-[14px] font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Back</span>
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="px-6 py-2.5 rounded-lg bg-primary-container text-on-primary-container hover:bg-primary text-[14px] font-semibold inline-flex items-center gap-2 transition-colors shadow-[0_0_20px_rgba(128,131,255,0.25)] whitespace-nowrap"
          >
            <span>Review Complete Brief</span>
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          </button>
        </div>
      </footer>
    </>
  );
};
