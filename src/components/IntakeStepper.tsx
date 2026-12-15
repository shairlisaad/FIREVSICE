import React from 'react';

interface IntakeStepperProps {
  currentStep: 1 | 2 | 3 | 4;
  onJumpToStep: (step: 1 | 2 | 3 | 4) => void;
}

const STEPS: { num: 1 | 2 | 3 | 4; label: string }[] = [
  { num: 1, label: '1. Select Units' },
  { num: 2, label: '2. Requirements & Readiness' },
  { num: 3, label: '3. Smart Timeline' },
  { num: 4, label: '4. Review & Submit' },
];

export const IntakeStepper: React.FC<IntakeStepperProps> = ({ currentStep, onJumpToStep }) => {
  const current = STEPS.find((s) => s.num === currentStep) ?? STEPS[0];
  const progressPct = `${(currentStep / 4) * 100}%`;

  return (
    <section aria-label="Intake Progress" className="mb-8">
      {/* Desktop Stepper */}
      <div className="hidden md:flex items-center justify-between bg-surface-container-low border border-outline-variant rounded-xl px-6 py-4">
        {STEPS.map((step, index) => {
          const isCompleted = step.num < currentStep;
          const isActive = step.num === currentStep;
          const isUpcoming = step.num > currentStep;
          const canClick = step.num < currentStep;

          return (
            <React.Fragment key={step.num}>
              <button
                type="button"
                disabled={!canClick}
                onClick={() => canClick && onJumpToStep(step.num)}
                className={`flex items-center gap-3 text-left transition-opacity ${
                  canClick ? 'cursor-pointer hover:opacity-90' : 'cursor-default'
                } ${isUpcoming ? 'opacity-60' : ''}`}
              >
                {isCompleted ? (
                  <span className="w-7 h-7 rounded-full bg-secondary/15 border border-secondary text-secondary flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[16px]">check</span>
                  </span>
                ) : isActive ? (
                  <span className="w-7 h-7 rounded-full bg-primary-container text-on-primary-container text-[12px] font-semibold flex items-center justify-center shadow-[0_0_12px_rgba(128,131,255,0.45)] shrink-0 tabular-nums">
                    {step.num}
                  </span>
                ) : (
                  <span className="w-7 h-7 rounded-full border border-outline-variant text-on-surface-variant text-[12px] font-medium flex items-center justify-center shrink-0 tabular-nums">
                    {step.num}
                  </span>
                )}

                <div>
                  {currentStep > 1 && (
                    <p
                      className={`text-[11px] leading-[14px] font-semibold tracking-[0.04em] ${
                        isCompleted
                          ? 'text-secondary'
                          : isActive
                            ? 'text-primary'
                            : 'text-on-surface-variant'
                      }`}
                    >
                      {isCompleted ? 'Completed' : isActive ? 'In Progress' : 'Upcoming'}
                    </p>
                  )}
                  <p
                    className={`text-[14px] leading-[20px] whitespace-nowrap ${
                      isActive
                        ? 'text-on-surface font-semibold'
                        : isCompleted
                          ? 'text-on-surface font-medium'
                          : 'text-on-surface-variant font-medium'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              </button>

              {index < STEPS.length - 1 && (
                <div
                  className={`flex-1 h-px mx-4 ${
                    step.num < currentStep
                      ? 'bg-secondary/40'
                      : step.num === currentStep
                        ? 'bg-primary/40'
                        : 'bg-outline-variant'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Mobile Compact Stepper */}
      <div className="md:hidden bg-surface-container-low border border-outline-variant rounded-xl p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[14px] font-semibold text-on-surface">{current.label}</span>
          <span className="text-[11px] font-semibold text-primary tabular-nums">
            Step {currentStep} of 4
          </span>
        </div>
        <div className="w-full h-1.5 bg-surface-container-high rounded-full overflow-hidden">
          <div
            className="h-full bg-primary-container rounded-full transition-all duration-200"
            style={{ width: progressPct }}
          />
        </div>
      </div>
    </section>
  );
};
