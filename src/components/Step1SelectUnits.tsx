import React from 'react';
import { CREATIVE_UNITS, calculateBaseLeadDays } from '../data/studioData';
import { CreativeUnitId } from '../types/studio';

interface Step1SelectUnitsProps {
  selectedUnits: CreativeUnitId[];
  onToggleUnit: (unitId: CreativeUnitId) => void;
  onSaveDraft: () => void;
  onContinue: () => void;
}

export const Step1SelectUnits: React.FC<Step1SelectUnitsProps> = ({
  selectedUnits,
  onToggleUnit,
  onSaveDraft,
  onContinue,
}) => {
  const count = selectedUnits.length;
  const maxDays = calculateBaseLeadDays(selectedUnits);
  const unitLabel = count === 1 ? 'Unit' : 'Units';
  const dayLabel = maxDays === 1 ? 'Working Day' : 'Working Days';

  return (
    <>
      <div className="mb-8">
        <h1 className="text-[24px] leading-[32px] md:text-[32px] md:leading-[40px] font-semibold tracking-[-0.015em] text-on-surface mb-2">
          Select Creative Units
        </h1>
        <p className="text-[14px] leading-[22px] text-on-surface-variant max-w-2xl">
          Choose all production units required for this campaign. Your base lead time is calculated
          automatically from the longest selected unit.
        </p>
      </div>

      {/* 3x2 Multi-Select Cards Grid */}
      <section
        aria-label="Creative Units"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {CREATIVE_UNITS.map((unit) => {
          const isSelected = selectedUnits.includes(unit.id);

          return (
            <button
              key={unit.id}
              type="button"
              onClick={() => onToggleUnit(unit.id)}
              aria-pressed={isSelected}
              className={`group text-left rounded-xl p-6 transition-all duration-200 flex flex-col justify-between gap-5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? 'bg-surface-container border border-primary-container ring-1 ring-primary-container/50 shadow-[0_0_24px_rgba(128,131,255,0.14)]'
                  : 'bg-surface-container-low border border-outline-variant hover:bg-surface-container'
              }`}
            >
              <div className="flex items-start justify-between gap-4 w-full">
                <div
                  className={`w-11 h-11 rounded-lg border flex items-center justify-center transition-colors ${
                    isSelected
                      ? 'bg-primary-container/20 border-primary-container/40 text-primary'
                      : 'bg-surface-container-high border-outline-variant text-on-surface-variant group-hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined">{unit.icon}</span>
                </div>
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-primary-container text-on-primary-container'
                      : 'border border-outline-variant text-transparent'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">check</span>
                </div>
              </div>

              <div>
                <h2 className="text-[18px] leading-[26px] font-semibold text-on-surface mb-1.5">
                  {unit.name}
                </h2>
                <p className="text-[13px] leading-[20px] text-on-surface-variant">
                  {unit.description}
                </p>
              </div>

              <div className="pt-1">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] leading-[16px] tracking-[0.04em] font-semibold tabular-nums ${
                    isSelected
                      ? 'bg-primary-container/15 text-primary'
                      : 'bg-surface-container-high text-on-surface-variant'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">schedule</span>+{unit.baseDays}{' '}
                  working days
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Sticky Bottom Glassmorphic Action Bar */}
      <footer className="fixed bottom-0 inset-x-0 z-40 bg-surface-container-low/85 backdrop-blur-md border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className={`w-2.5 h-2.5 rounded-full ${count > 0 ? 'bg-secondary' : 'bg-outline'}`}
            />
            <p className="text-[14px] leading-[20px] font-medium text-on-surface tabular-nums">
              {count} {unitLabel} Selected · Base Lead Time: {maxDays} {dayLabel}
            </p>
          </div>
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onSaveDraft}
              className="flex-1 sm:flex-none px-4 py-2.5 rounded-lg font-medium text-[14px] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors whitespace-nowrap"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={count === 0}
              onClick={onContinue}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary-container text-[14px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
            >
              <span>Continue to Requirements</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
};
