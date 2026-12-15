import React from 'react';
import {
  UNIT_MAP,
  calculateLeadTime,
  formatLongDeliveryDate,
} from '../data/studioData';
import { IntakeDraft, StaffProfile } from '../types/studio';

interface Step4FinalReviewProps {
  draft: IntakeDraft;
  staff: StaffProfile;
  onJumpToStep: (step: 1 | 2 | 3 | 4) => void;
  onBack: () => void;
  onSaveDraft: () => void;
  onSubmitRequest: () => void;
}

export const Step4FinalReview: React.FC<Step4FinalReviewProps> = ({
  draft,
  staff,
  onJumpToStep,
  onBack,
  onSaveDraft,
  onSubmitRequest,
}) => {
  const leadCalc = calculateLeadTime(draft);
  const deliveryIso =
    draft.selectedDeliveryDateIso && draft.selectedDeliveryDateIso >= leadCalc.earliestDateIso
      ? draft.selectedDeliveryDateIso
      : leadCalc.earliestDateIso;
  const deliveryLabel = formatLongDeliveryDate(deliveryIso);
  const modifierDays = leadCalc.totalDays - leadCalc.baseDays;

  return (
    <>
      <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold text-primary tracking-[0.06em] mb-1">
            Step 4 of 4
          </p>
          <h1 className="text-[24px] leading-[32px] md:text-[32px] md:leading-[40px] font-semibold tracking-[-0.015em] text-on-surface">
            Final Brief Review
          </h1>
        </div>
        <p className="text-[13px] leading-[20px] text-on-surface-variant max-w-md">
          Verify all production details, unit specifications, and your locked delivery timeline
          before submitting to Creative Services.
        </p>
      </div>

      {/* 12-Column Fluid Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 8 Columns: Structured Summary Cards */}
        <div className="lg:col-span-8 space-y-6">
          {/* Card 1: Requester Details & Project Title */}
          <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary text-xl">person</span>
                <h2 className="text-[18px] font-semibold text-on-surface">
                  1. Requester Details &amp; Project Title
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onJumpToStep(2)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:text-primary-fixed transition-colors"
              >
                <span className="material-symbols-outlined text-base">edit</span>
                <span>Edit</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="bg-surface border border-outline-variant rounded-lg p-4">
                <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                  Project Title
                </p>
                <p className="text-[18px] font-semibold text-on-surface">
                  {draft.projectTitle || 'Untitled Creative Request'}
                </p>
                {!draft.synopsisNotReady && draft.synopsis.trim() && (
                  <p className="text-[13px] text-on-surface-variant mt-2">{draft.synopsis}</p>
                )}
                {draft.synopsisNotReady && (
                  <p className="text-[13px] text-tertiary mt-2">
                    Synopsis marked as pending — to be supplied before kickoff.
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-surface border border-outline-variant rounded-lg p-3.5">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                    Requester
                  </p>
                  <p className="text-[14px] text-on-surface">{staff.name}</p>
                </div>
                <div className="bg-surface border border-outline-variant rounded-lg p-3.5">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                    Department
                  </p>
                  <p className="text-[14px] text-on-surface">{staff.department}</p>
                </div>
                <div className="bg-surface border border-outline-variant rounded-lg p-3.5">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-1">Email</p>
                  <p className="text-[14px] text-on-surface truncate">{staff.email}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: Selected Units */}
          <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary text-xl">layers</span>
                <h2 className="text-[18px] font-semibold text-on-surface">2. Selected Units</h2>
              </div>
              <button
                type="button"
                onClick={() => onJumpToStep(1)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:text-primary-fixed transition-colors"
              >
                <span className="material-symbols-outlined text-base">edit</span>
                <span>Edit</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {draft.selectedUnits.map((id) => (
                <span
                  key={id}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-surface-container-high border border-outline-variant text-[12px] font-medium text-on-surface"
                >
                  {UNIT_MAP[id].name}
                </span>
              ))}
            </div>
          </section>

          {/* Card 3: Readiness Status */}
          <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary text-xl">verified</span>
                <h2 className="text-[18px] font-semibold text-on-surface">
                  3. Readiness Status
                </h2>
              </div>
              <button
                type="button"
                onClick={() => onJumpToStep(2)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:text-primary-fixed transition-colors"
              >
                <span className="material-symbols-outlined text-base">edit</span>
                <span>Edit</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-[12px] font-medium ${
                  draft.shootingInvolved === 'Yes'
                    ? 'bg-secondary/15 border-secondary/30 text-secondary'
                    : 'bg-surface-container-high border-outline-variant text-on-surface'
                }`}
              >
                Shooting Involved: {draft.shootingInvolved}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-[12px] font-medium ${
                  draft.kvAvailability === 'Ready'
                    ? 'bg-secondary/15 border-secondary/30 text-secondary'
                    : 'bg-tertiary/15 border-tertiary/30 text-tertiary'
                }`}
              >
                KV Availability: {draft.kvAvailability}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-[12px] font-medium ${
                  draft.rawFootage === 'Available Now'
                    ? 'bg-secondary/15 border-secondary/30 text-secondary'
                    : 'bg-tertiary/15 border-tertiary/30 text-tertiary'
                }`}
              >
                Raw Footage: {draft.rawFootage}
              </span>
            </div>
          </section>

          {/* Card 4: Unit Specs */}
          <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary text-xl">tune</span>
                <h2 className="text-[18px] font-semibold text-on-surface">4. Unit Specs</h2>
              </div>
              <button
                type="button"
                onClick={() => onJumpToStep(2)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:text-primary-fixed transition-colors"
              >
                <span className="material-symbols-outlined text-base">edit</span>
                <span>Edit</span>
              </button>
            </div>

            <div className="divide-y divide-outline-variant">
              {draft.selectedUnits.includes('oap_radio') && (
                <div className="py-4 first:pt-0">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-2.5">
                    OAP &amp; Radio Ad
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {draft.unitSpecs.oapDeliverables.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1 rounded-lg bg-surface border border-outline-variant text-[13px] text-on-surface"
                      >
                        {item}
                      </span>
                    ))}
                    <span
                      className={`px-3 py-1 rounded-lg border text-[13px] tabular-nums ${
                        draft.unitSpecs.promoEditor === 'vendor'
                          ? 'bg-tertiary/15 border-tertiary/30 text-tertiary'
                          : 'bg-surface border-outline-variant text-on-surface'
                      }`}
                    >
                      {draft.unitSpecs.promoEditor === 'vendor'
                        ? 'Vendor - Promo Editor +3d'
                        : 'In-House Editor'}
                    </span>
                  </div>
                </div>
              )}

              {draft.selectedUnits.includes('audio') && (
                <div className="py-4 first:pt-0">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-2">
                    Audio Requirements
                  </p>
                  <div className="flex items-center justify-between bg-surface border border-outline-variant rounded-lg px-4 py-2.5">
                    <span className="text-[14px] text-on-surface tabular-nums">
                      {draft.unitSpecs.audioSource === 'budget'
                        ? `Budget Allocation for Music: ${draft.unitSpecs.musicBudget || 'TBD'}`
                        : 'Music from Studio Library'}
                    </span>
                    <span className="text-[11px] font-semibold text-secondary">Confirmed</span>
                  </div>
                </div>
              )}

              {draft.selectedUnits.includes('set_design') && (
                <div className="py-4 first:pt-0 last:pb-0">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-2">
                    Set Design
                  </p>
                  {draft.unitSpecs.setFiles.length > 0 ? (
                    <div className="space-y-2">
                      {draft.unitSpecs.setFiles.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between bg-surface border border-outline-variant rounded-lg px-4 py-2.5"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="material-symbols-outlined text-primary text-lg shrink-0">
                              description
                            </span>
                            <span className="text-[14px] text-on-surface truncate">
                              {file.name}
                            </span>
                          </div>
                          <span className="text-[11px] font-semibold text-on-surface-variant shrink-0 ml-3">
                            {file.sizeLabel} · Attached
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-[13px] text-on-surface-variant">
                      {draft.unitSpecs.setNotes || 'Standard stage brief.'}
                    </p>
                  )}
                </div>
              )}

              {draft.selectedUnits.includes('graphic_design') && (
                <div className="py-4 first:pt-0 last:pb-0">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-2">
                    Graphic Design
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {draft.unitSpecs.graphicDeliverables.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1 rounded-lg bg-surface border border-outline-variant text-[13px] text-on-surface"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {draft.selectedUnits.includes('motion_design') && (
                <div className="py-4 first:pt-0 last:pb-0">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-2">
                    Motion Design
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {draft.unitSpecs.motionDeliverables.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1 rounded-lg bg-surface border border-outline-variant text-[13px] text-on-surface"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {draft.selectedUnits.includes('copywriting') && (
                <div className="py-4 first:pt-0 last:pb-0">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-2">
                    Creative Copywriting
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {draft.unitSpecs.copyDeliverables.map((item) => (
                      <span
                        key={item}
                        className="px-3 py-1 rounded-lg bg-surface border border-outline-variant text-[13px] text-on-surface"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* Right 4 Columns: Locked Delivery Date Card & Submission Summary */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
          {/* Card 5: Locked Delivery Date */}
          <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-secondary text-xl">
                  calendar_today
                </span>
                <h2 className="text-[18px] font-semibold text-on-surface">Locked Delivery Date</h2>
              </div>
              <button
                type="button"
                onClick={() => onJumpToStep(3)}
                className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:text-primary-fixed transition-colors"
              >
                <span className="material-symbols-outlined text-base">edit</span>
                <span>Edit</span>
              </button>
            </div>

            <div className="bg-secondary/10 border border-secondary/30 rounded-xl p-4 mb-4">
              <p className="text-[11px] font-semibold text-secondary mb-1">Confirmed Target</p>
              <p className="text-[22px] leading-[30px] font-semibold text-secondary tabular-nums">
                {deliveryLabel} — {leadCalc.totalDays} Working Days
              </p>
            </div>

            <div className="space-y-3 pt-2 border-t border-outline-variant">
              <div className="flex items-center justify-between text-[13px]">
                <span className="text-on-surface-variant">Base Production SLA</span>
                <span className="text-on-surface tabular-nums">
                  {leadCalc.baseDays} Working Days
                </span>
              </div>
              {modifierDays > 0 && (
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-on-surface-variant">Readiness &amp; Resource Modifiers</span>
                  <span className="text-tertiary tabular-nums">+{modifierDays} Working Days</span>
                </div>
              )}
            </div>
          </section>

          {/* Pre-Submission Notice */}
          <div className="bg-surface-container-low border border-outline-variant rounded-xl p-5">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary text-xl shrink-0 mt-0.5">
                schedule
              </span>
              <div>
                <p className="text-[14px] font-medium text-on-surface mb-1">
                  Ready for Studio Triage
                </p>
                <p className="text-[13px] leading-[20px] text-on-surface-variant">
                  Upon submission, your brief will be routed to the Traffic Manager and assigned to
                  the {draft.selectedUnits.length} selected creative{' '}
                  {draft.selectedUnits.length === 1 ? 'unit' : 'units'}.
                </p>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky Bottom Glassmorphic Action Bar */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 bg-surface-container-low/85 backdrop-blur-md border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2.5 rounded-lg text-[14px] font-medium text-on-surface-variant hover:text-on-surface transition-colors inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-lg">arrow_back</span>
              <span className="hidden sm:inline">Back</span>
            </button>
            <button
              type="button"
              onClick={onSaveDraft}
              className="px-4 py-2.5 rounded-lg bg-surface-container-low border border-outline-variant text-[14px] font-medium text-on-surface hover:bg-surface-container-high transition-colors whitespace-nowrap"
            >
              Save Draft
            </button>
          </div>
          <button
            type="button"
            onClick={onSubmitRequest}
            className="px-6 py-2.5 rounded-lg bg-primary-container text-on-primary-container hover:bg-primary text-[14px] font-semibold transition-colors inline-flex items-center gap-2 whitespace-nowrap"
          >
            <span>Submit Creative Request</span>
            <span className="material-symbols-outlined text-lg">send</span>
          </button>
        </div>
      </footer>
    </>
  );
};
