import React, { useRef, useState } from 'react';
import { UNIT_MAP, calculateLeadTime } from '../data/studioData';
import {
  CreativeUnitId,
  IntakeDraft,
  KvAvailabilityChoice,
  RawFootageChoice,
  ShootingChoice,
} from '../types/studio';

interface Step2RequirementsProps {
  draft: IntakeDraft;
  onUpdateDraft: (updater: (prev: IntakeDraft) => IntakeDraft) => void;
  onBack: () => void;
  onSaveDraft: () => void;
  onContinue: () => void;
}

export const Step2Requirements: React.FC<Step2RequirementsProps> = ({
  draft,
  onUpdateDraft,
  onBack,
  onSaveDraft,
  onContinue,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);

  const leadCalc = calculateLeadTime(draft);
  const minRange = Math.max(1, leadCalc.totalDays - 2);
  const maxRange = leadCalc.totalDays;
  const liveRangeLabel =
    leadCalc.totalDays <= 3
      ? `${leadCalc.totalDays} Working Days`
      : `${minRange}–${maxRange} Working Days`;

  const kvLeadBadge =
    draft.kvAvailability === 'Not Available'
      ? '+2 working days lead time'
      : draft.kvAvailability === 'Partial'
        ? '+1 working day lead time'
        : 'No extra lead time';

  const handleContinue = () => {
    if (!draft.projectTitle.trim()) {
      setTitleError('Please enter a Project Title before calculating your timeline.');
      return;
    }
    setTitleError(null);
    onContinue();
  };

  const toggleDeliverable = (
    field: 'oapDeliverables' | 'graphicDeliverables' | 'motionDeliverables' | 'copyDeliverables',
    item: string,
  ) => {
    onUpdateDraft((prev) => {
      const current = prev.unitSpecs[field];
      const exists = current.includes(item);
      const next = exists ? current.filter((d) => d !== item) : [...current, item];
      return {
        ...prev,
        unitSpecs: {
          ...prev.unitSpecs,
          [field]: next,
        },
      };
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const added = Array.from(files).map((file, idx) => {
      const mb = file.size / (1024 * 1024);
      const sizeLabel = mb >= 0.1 ? `${mb.toFixed(1)} MB` : `${Math.max(1, Math.round(file.size / 1024))} KB`;
      return {
        id: `file-${Date.now()}-${idx}`,
        name: file.name,
        sizeLabel,
        uploadedAtLabel: 'Uploaded just now',
      };
    });

    onUpdateDraft((prev) => ({
      ...prev,
      unitSpecs: {
        ...prev.unitSpecs,
        setFiles: [...prev.unitSpecs.setFiles, ...added],
      },
    }));

    e.target.value = '';
  };

  const removeFile = (fileId: string) => {
    onUpdateDraft((prev) => ({
      ...prev,
      unitSpecs: {
        ...prev.unitSpecs,
        setFiles: prev.unitSpecs.setFiles.filter((f) => f.id !== fileId),
      },
    }));
  };

  const getUnitSummaryDetail = (unitId: CreativeUnitId): string => {
    switch (unitId) {
      case 'oap_radio': {
        const items = draft.unitSpecs.oapDeliverables;
        return items.length > 0 ? items.slice(0, 2).join(', ') : 'Select deliverables';
      }
      case 'audio':
        return draft.unitSpecs.audioSource === 'budget'
          ? `Budget: ${draft.unitSpecs.musicBudget || 'TBD'}`
          : 'Library Stock Music';
      case 'set_design': {
        const count = draft.unitSpecs.setFiles.length;
        return count > 0
          ? `${count} Reference ${count === 1 ? 'File' : 'Files'}`
          : draft.unitSpecs.setNotes.trim()
            ? 'Notes provided'
            : 'Brief pending';
      }
      case 'graphic_design': {
        const items = draft.unitSpecs.graphicDeliverables;
        return items.length > 0 ? items.slice(0, 2).join(', ') : 'Key Art & Toolkit';
      }
      case 'motion_design': {
        const items = draft.unitSpecs.motionDeliverables;
        return items.length > 0 ? items.slice(0, 2).join(', ') : draft.unitSpecs.motionSpec;
      }
      case 'copywriting': {
        const items = draft.unitSpecs.copyDeliverables;
        return items.length > 0 ? items.slice(0, 2).join(', ') : 'Promo Copy';
      }
    }
  };

  // Ordered display of selected units matching Stitch spec card order
  const orderedSelectedUnits: CreativeUnitId[] = (
    ['oap_radio', 'audio', 'set_design', 'graphic_design', 'motion_design', 'copywriting'] as CreativeUnitId[]
  ).filter((id) => draft.selectedUnits.includes(id));

  return (
    <>
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-[26px] leading-[34px] md:text-[32px] md:leading-[40px] font-semibold tracking-[-0.015em] text-on-surface mb-2">
          Project Requirements &amp; Asset Readiness
        </h1>
        <p className="text-[14px] leading-[22px] text-on-surface-variant max-w-3xl">
          Provide your programme details, confirm asset availability, and specify deliverables for
          each selected creative unit. Realistic lead times update automatically.
        </p>
      </div>

      {/* Two-Column Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Form (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1) Project Title & Programme Synopsis */}
          <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-outline-variant">
              <span className="material-symbols-outlined text-primary text-[20px]">description</span>
              <h2 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                1. Project Identity &amp; Synopsis
              </h2>
            </div>

            <div>
              <label
                className="block text-[14px] leading-[20px] font-medium text-on-surface mb-2"
                htmlFor="project-title"
              >
                Project Title <span className="text-error">*</span>
              </label>
              <input
                className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-[14px] leading-[22px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all"
                id="project-title"
                type="text"
                placeholder="e.g. Jejak Rindu — Ramadan Primetime Drama Launch"
                value={draft.projectTitle}
                onChange={(e) => {
                  setTitleError(null);
                  onUpdateDraft((prev) => ({ ...prev, projectTitle: e.target.value }));
                }}
              />
              {titleError && <p className="mt-1.5 text-[12px] text-error">{titleError}</p>}
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label
                  className="text-[14px] leading-[20px] font-medium text-on-surface"
                  htmlFor="synopsis"
                >
                  Programme / Drama Synopsis
                </label>
                <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    className="sr-only peer"
                    id="synopsis-toggle"
                    type="checkbox"
                    checked={draft.synopsisNotReady}
                    onChange={(e) =>
                      onUpdateDraft((prev) => ({
                        ...prev,
                        synopsisNotReady: e.target.checked,
                      }))
                    }
                  />
                  <div className="w-9 h-5 bg-surface-container-high border border-outline-variant rounded-full peer peer-checked:bg-primary-container peer-checked:border-primary-container relative transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-on-surface after:rounded-full after:h-3.5 after:w-3.5 after:transition-all peer-checked:after:translate-x-4" />
                  <span className="text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Synopsis Not Ready Yet
                  </span>
                </label>
              </div>
              <textarea
                className={`w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-3 text-[14px] leading-[22px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container transition-all ${
                  draft.synopsisNotReady ? 'opacity-50 cursor-not-allowed' : ''
                }`}
                disabled={draft.synopsisNotReady}
                id="synopsis"
                placeholder="Briefly describe the storyline, key cast, emotional tone, and target primetime audience..."
                rows={3}
                value={draft.synopsis}
                onChange={(e) =>
                  onUpdateDraft((prev) => ({ ...prev, synopsis: e.target.value }))
                }
              />
            </div>
          </section>

          {/* 2) Production Readiness Segmented Toggles */}
          <section className="bg-surface-container-low border border-outline-variant rounded-xl p-6 space-y-5">
            <div className="flex items-center gap-2.5 pb-3 border-b border-outline-variant">
              <span className="material-symbols-outlined text-primary text-[20px]">fact_check</span>
              <h2 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                2. Production Readiness
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Shooting Involved? */}
              <div>
                <p className="text-[14px] leading-[20px] font-medium text-on-surface mb-2.5">
                  Shooting Involved?
                </p>
                <div
                  aria-label="Shooting Involved"
                  className="grid grid-cols-2 gap-2 p-1 bg-surface-container-lowest border border-outline-variant rounded-lg"
                  role="group"
                >
                  {(['Yes', 'No'] as ShootingChoice[]).map((choice) => {
                    const active = draft.shootingInvolved === choice;
                    return (
                      <button
                        key={choice}
                        type="button"
                        onClick={() =>
                          onUpdateDraft((prev) => ({ ...prev, shootingInvolved: choice }))
                        }
                        className={`py-2 px-3 rounded-md text-[14px] leading-[20px] transition-all ${
                          active
                            ? 'bg-primary-container text-on-primary-container font-semibold'
                            : 'text-on-surface-variant hover:text-on-surface font-medium'
                        }`}
                      >
                        {choice}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Raw Footage Availability */}
              <div>
                <p className="text-[14px] leading-[20px] font-medium text-on-surface mb-2.5">
                  Raw Footage Availability
                </p>
                <div
                  aria-label="Raw Footage Availability"
                  className="grid grid-cols-3 gap-1.5 p-1 bg-surface-container-lowest border border-outline-variant rounded-lg"
                  role="group"
                >
                  {(['Available Now', 'Available by Date', 'N/A'] as RawFootageChoice[]).map(
                    (choice) => {
                      const active = draft.rawFootage === choice;
                      return (
                        <button
                          key={choice}
                          type="button"
                          onClick={() =>
                            onUpdateDraft((prev) => ({ ...prev, rawFootage: choice }))
                          }
                          className={`py-2 px-2 rounded-md text-[12px] leading-[16px] transition-all whitespace-nowrap truncate ${
                            active
                              ? 'bg-primary-container text-on-primary-container font-semibold'
                              : 'text-on-surface-variant hover:text-on-surface font-medium'
                          }`}
                        >
                          {choice}
                        </button>
                      );
                    },
                  )}
                </div>
              </div>
            </div>

            {draft.rawFootage === 'Available by Date' && (
              <div className="max-w-xs">
                <label
                  htmlFor="raw-footage-date"
                  className="block text-[12px] font-medium text-on-surface-variant mb-1.5"
                >
                  Expected Raw Footage Ingest Date
                </label>
                <input
                  id="raw-footage-date"
                  type="date"
                  value={draft.rawFootageDate}
                  onChange={(e) =>
                    onUpdateDraft((prev) => ({ ...prev, rawFootageDate: e.target.value }))
                  }
                  className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-3.5 py-2 text-[13px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                />
              </div>
            )}

            {/* Materials & Key Visual (KV) Availability */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <p className="text-[14px] leading-[20px] font-medium text-on-surface">
                  Materials &amp; Key Visual (KV) Availability
                </p>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] leading-[16px] font-semibold tabular-nums ${
                    draft.kvAvailability === 'Ready'
                      ? 'bg-secondary/15 text-secondary'
                      : 'bg-tertiary/15 text-tertiary'
                  }`}
                >
                  <span className="material-symbols-outlined text-[14px]">schedule</span>
                  {kvLeadBadge}
                </span>
              </div>
              <div
                aria-label="Materials and Key Visual Availability"
                className="grid grid-cols-3 gap-2 p-1 bg-surface-container-lowest border border-outline-variant rounded-lg"
                role="group"
              >
                {(['Ready', 'Partial', 'Not Available'] as KvAvailabilityChoice[]).map((choice) => {
                  const active = draft.kvAvailability === choice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      onClick={() =>
                        onUpdateDraft((prev) => ({ ...prev, kvAvailability: choice }))
                      }
                      className={`py-2 px-3 rounded-md text-[14px] leading-[20px] transition-all ${
                        active
                          ? 'bg-primary-container text-on-primary-container font-semibold'
                          : 'text-on-surface-variant hover:text-on-surface font-medium'
                      }`}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 3) Conditional Unit Cards */}
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                3. Selected Creative Unit Specifications
              </h2>
              <span className="text-[12px] font-medium text-on-surface-variant tabular-nums">
                {orderedSelectedUnits.length}{' '}
                {orderedSelectedUnits.length === 1 ? 'Unit' : 'Units'} Active
              </span>
            </div>

            {orderedSelectedUnits.map((unitId, idx) => {
              const unit = UNIT_MAP[unitId];
              const unitIndexLabel = `UNIT ${String(idx + 1).padStart(2, '0')}`;

              if (unitId === 'oap_radio') {
                return (
                  <div
                    key={unitId}
                    className="bg-surface-container-low border border-outline-variant rounded-xl p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-[20px]">
                            {unit.specIcon}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                            {unit.name}
                          </h3>
                          <p className="text-[13px] leading-[20px] text-on-surface-variant">
                            {unit.specSubtitle}
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface text-[11px] font-semibold tracking-[0.04em] tabular-nums">
                        {unitIndexLabel}
                      </span>
                    </div>

                    {/* Deliverable Checkboxes */}
                    <div>
                      <p className="text-[14px] font-medium text-on-surface mb-3">
                        Required Deliverables
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {unit.deliverables.map((deliv) => {
                          const checked = draft.unitSpecs.oapDeliverables.includes(deliv);
                          return (
                            <label
                              key={deliv}
                              className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                                checked
                                  ? 'bg-surface-container border-primary/50 text-on-surface'
                                  : 'bg-surface-container-lowest border-outline-variant hover:border-outline text-on-surface-variant'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleDeliverable('oapDeliverables', deliv)}
                                className="w-4 h-4 rounded bg-surface-container-lowest border-outline-variant text-primary-container focus:ring-primary-container accent-[#8083ff]"
                              />
                              <span className="text-[14px]">{deliv}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Promo Editor Resource Selector */}
                    <div>
                      <p className="text-[14px] font-medium text-on-surface mb-3">
                        Promo Editor Resource
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label
                          className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                            draft.unitSpecs.promoEditor === 'in-house'
                              ? 'bg-surface-container border-primary-container'
                              : 'bg-surface-container-lowest border-outline-variant hover:border-outline'
                          }`}
                        >
                          <input
                            type="radio"
                            name="promo-editor"
                            value="in-house"
                            checked={draft.unitSpecs.promoEditor === 'in-house'}
                            onChange={() =>
                              onUpdateDraft((prev) => ({
                                ...prev,
                                unitSpecs: { ...prev.unitSpecs, promoEditor: 'in-house' },
                              }))
                            }
                            className="mt-1 w-4 h-4 accent-[#8083ff]"
                          />
                          <div>
                            <p className="text-[14px] font-medium text-on-surface">
                              In-House Editor
                            </p>
                            <p className="text-[13px] text-on-surface-variant">
                              Standard internal edit bay queue
                            </p>
                          </div>
                        </label>

                        <label
                          className={`flex items-start justify-between gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                            draft.unitSpecs.promoEditor === 'vendor'
                              ? 'bg-surface-container border-primary-container'
                              : 'bg-surface-container-lowest border-outline-variant hover:border-outline'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <input
                              type="radio"
                              name="promo-editor"
                              value="vendor"
                              checked={draft.unitSpecs.promoEditor === 'vendor'}
                              onChange={() =>
                                onUpdateDraft((prev) => ({
                                  ...prev,
                                  unitSpecs: { ...prev.unitSpecs, promoEditor: 'vendor' },
                                }))
                              }
                              className="mt-1 w-4 h-4 accent-[#8083ff]"
                            />
                            <div>
                              <p className="text-[14px] font-semibold text-on-surface">
                                Vendor - Promo Editor
                              </p>
                              <p className="text-[13px] text-on-surface-variant">
                                External post-house specialist
                              </p>
                            </div>
                          </div>
                          <span className="shrink-0 px-2.5 py-1 rounded-full bg-tertiary/15 text-tertiary text-[11px] font-semibold tabular-nums">
                            +3 working days
                          </span>
                        </label>
                      </div>
                    </div>
                  </div>
                );
              }

              if (unitId === 'audio') {
                return (
                  <div
                    key={unitId}
                    className="bg-surface-container-low border border-outline-variant rounded-xl p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-[20px]">
                            {unit.specIcon}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                            {unit.name}
                          </h3>
                          <p className="text-[13px] leading-[20px] text-on-surface-variant">
                            {unit.specSubtitle}
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface text-[11px] font-semibold tracking-[0.04em] tabular-nums">
                        {unitIndexLabel}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label
                        className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                          draft.unitSpecs.audioSource === 'library'
                            ? 'bg-surface-container border-primary-container'
                            : 'bg-surface-container-lowest border-outline-variant hover:border-outline'
                        }`}
                      >
                        <input
                          type="radio"
                          name="audio-source"
                          value="library"
                          checked={draft.unitSpecs.audioSource === 'library'}
                          onChange={() =>
                            onUpdateDraft((prev) => ({
                              ...prev,
                              unitSpecs: { ...prev.unitSpecs, audioSource: 'library' },
                            }))
                          }
                          className="mt-1 w-4 h-4 accent-[#8083ff]"
                        />
                        <div>
                          <p className="text-[14px] font-medium text-on-surface">
                            Music from Library
                          </p>
                          <p className="text-[13px] text-on-surface-variant">
                            Pre-cleared studio stock catalogue
                          </p>
                        </div>
                      </label>

                      <label
                        className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer transition-colors ${
                          draft.unitSpecs.audioSource === 'budget'
                            ? 'bg-surface-container border-primary-container'
                            : 'bg-surface-container-lowest border-outline-variant hover:border-outline'
                        }`}
                      >
                        <input
                          type="radio"
                          name="audio-source"
                          value="budget"
                          checked={draft.unitSpecs.audioSource === 'budget'}
                          onChange={() =>
                            onUpdateDraft((prev) => ({
                              ...prev,
                              unitSpecs: { ...prev.unitSpecs, audioSource: 'budget' },
                            }))
                          }
                          className="mt-1 w-4 h-4 accent-[#8083ff]"
                        />
                        <div>
                          <p className="text-[14px] font-semibold text-on-surface">
                            Budget Allocation for Music
                          </p>
                          <p className="text-[13px] text-on-surface-variant">
                            Custom composition or commercial license
                          </p>
                        </div>
                      </label>
                    </div>

                    {draft.unitSpecs.audioSource === 'budget' && (
                      <div>
                        <label
                          className="block text-[14px] font-medium text-on-surface mb-2"
                          htmlFor="music-budget"
                        >
                          Allocated Music Budget
                        </label>
                        <div className="relative max-w-xs">
                          <input
                            id="music-budget"
                            type="text"
                            value={draft.unitSpecs.musicBudget}
                            onChange={(e) =>
                              onUpdateDraft((prev) => ({
                                ...prev,
                                unitSpecs: { ...prev.unitSpecs, musicBudget: e.target.value },
                              }))
                            }
                            className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-[14px] text-on-surface tabular-nums focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              }

              if (unitId === 'set_design') {
                return (
                  <div
                    key={unitId}
                    className="bg-surface-container-low border border-outline-variant rounded-xl p-6 space-y-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
                          <span className="material-symbols-outlined text-[20px]">
                            {unit.specIcon}
                          </span>
                        </div>
                        <div>
                          <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                            {unit.name}
                          </h3>
                          <p className="text-[13px] leading-[20px] text-on-surface-variant">
                            {unit.specSubtitle}
                          </p>
                        </div>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface text-[11px] font-semibold tracking-[0.04em] tabular-nums">
                        {unitIndexLabel}
                      </span>
                    </div>

                    <div>
                      <p className="text-[14px] font-medium text-on-surface mb-2">
                        Reference Moodboard / Floorplan
                      </p>
                      <div className="border border-dashed border-outline-variant rounded-xl p-4 bg-surface-container-lowest space-y-3">
                        {draft.unitSpecs.setFiles.map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center justify-between gap-3 p-3 rounded-lg bg-surface-container border border-outline-variant"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-9 rounded-lg bg-secondary/15 text-secondary flex items-center justify-center shrink-0">
                                <span className="material-symbols-outlined text-[20px]">
                                  picture_as_pdf
                                </span>
                              </div>
                              <div className="min-w-0">
                                <p className="text-[14px] font-medium text-on-surface truncate">
                                  {file.name}
                                </p>
                                <p className="text-[13px] text-on-surface-variant tabular-nums">
                                  {file.sizeLabel} · {file.uploadedAtLabel}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              aria-label={`Remove ${file.name}`}
                              onClick={() => removeFile(file.id)}
                              className="p-1.5 rounded-lg text-on-surface-variant hover:text-error hover:bg-surface-container-high transition-colors"
                            >
                              <span className="material-symbols-outlined text-[18px]">close</span>
                            </button>
                          </div>
                        ))}

                        <div className="flex items-center justify-center pt-1">
                          <input
                            ref={fileInputRef}
                            type="file"
                            multiple
                            accept=".pdf,.png,.jpg,.jpeg,.webp"
                            onChange={handleFileUpload}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-primary hover:underline"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              upload_file
                            </span>
                            {draft.unitSpecs.setFiles.length > 0
                              ? 'Upload additional reference'
                              : 'Upload reference moodboard or floorplan'}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label
                        className="block text-[14px] font-medium text-on-surface mb-2"
                        htmlFor="set-notes"
                      >
                        Set Design Notes
                      </label>
                      <textarea
                        id="set-notes"
                        rows={2}
                        placeholder="Specify key props, lighting mood, or studio bay dimensions..."
                        value={draft.unitSpecs.setNotes}
                        onChange={(e) =>
                          onUpdateDraft((prev) => ({
                            ...prev,
                            unitSpecs: { ...prev.unitSpecs, setNotes: e.target.value },
                          }))
                        }
                        className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container focus:border-primary-container"
                      />
                    </div>
                  </div>
                );
              }

              // Graphic Design, Motion Design, or Creative Copywriting
              const deliverablesField =
                unitId === 'graphic_design'
                  ? 'graphicDeliverables'
                  : unitId === 'motion_design'
                    ? 'motionDeliverables'
                    : 'copyDeliverables';
              const selectedDeliverables = draft.unitSpecs[deliverablesField];

              return (
                <div
                  key={unitId}
                  className="bg-surface-container-low border border-outline-variant rounded-xl p-6 space-y-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-surface-container-high border border-outline-variant flex items-center justify-center text-primary">
                        <span className="material-symbols-outlined text-[20px]">
                          {unit.specIcon}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                          {unit.name}
                        </h3>
                        <p className="text-[13px] leading-[20px] text-on-surface-variant">
                          {unit.specSubtitle}
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-surface-container-high text-on-surface text-[11px] font-semibold tracking-[0.04em] tabular-nums">
                      {unitIndexLabel}
                    </span>
                  </div>

                  <div>
                    <p className="text-[14px] font-medium text-on-surface mb-3">
                      Required Deliverables
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {unit.deliverables.map((deliv) => {
                        const checked = selectedDeliverables.includes(deliv);
                        return (
                          <label
                            key={deliv}
                            className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                              checked
                                ? 'bg-surface-container border-primary/50 text-on-surface'
                                : 'bg-surface-container-lowest border-outline-variant hover:border-outline text-on-surface-variant'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleDeliverable(deliverablesField, deliv)}
                              className="w-4 h-4 rounded accent-[#8083ff]"
                            />
                            <span className="text-[14px]">{deliv}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {unitId === 'graphic_design' && (
                    <div>
                      <label
                        htmlFor="graphic-notes"
                        className="block text-[14px] font-medium text-on-surface mb-2"
                      >
                        Format &amp; Adaptation Notes
                      </label>
                      <input
                        id="graphic-notes"
                        type="text"
                        value={draft.unitSpecs.graphicNotes}
                        onChange={(e) =>
                          onUpdateDraft((prev) => ({
                            ...prev,
                            unitSpecs: { ...prev.unitSpecs, graphicNotes: e.target.value },
                          }))
                        }
                        className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                      />
                    </div>
                  )}

                  {unitId === 'motion_design' && (
                    <div>
                      <label
                        htmlFor="motion-spec"
                        className="block text-[14px] font-medium text-on-surface mb-2"
                      >
                        Broadcast Delivery Format
                      </label>
                      <input
                        id="motion-spec"
                        type="text"
                        value={draft.unitSpecs.motionSpec}
                        onChange={(e) =>
                          onUpdateDraft((prev) => ({
                            ...prev,
                            unitSpecs: { ...prev.unitSpecs, motionSpec: e.target.value },
                          }))
                        }
                        className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                      />
                    </div>
                  )}

                  {unitId === 'copywriting' && (
                    <div>
                      <label
                        htmlFor="copy-notes"
                        className="block text-[14px] font-medium text-on-surface mb-2"
                      >
                        Tone &amp; Messaging Direction
                      </label>
                      <input
                        id="copy-notes"
                        type="text"
                        value={draft.unitSpecs.copyNotes}
                        onChange={(e) =>
                          onUpdateDraft((prev) => ({
                            ...prev,
                            unitSpecs: { ...prev.unitSpecs, copyNotes: e.target.value },
                          }))
                        }
                        className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg px-4 py-2.5 text-[14px] text-on-surface focus:outline-none focus:ring-2 focus:ring-primary-container"
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </div>

        {/* Right Column: Live Requirement Summary Sidebar (4 cols) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <div className="bg-surface-container-low border border-outline-variant rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-outline-variant">
              <h2 className="text-[18px] leading-[26px] font-semibold text-on-surface">
                Live Requirement Summary
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-primary/15 text-primary text-[11px] font-semibold tracking-[0.04em]">
                LIVE
              </span>
            </div>

            {/* Selected Units */}
            <div className="space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.04em] text-on-surface-variant tabular-nums">
                SELECTED UNITS ({orderedSelectedUnits.length})
              </p>
              <div className="divide-y divide-outline-variant border border-outline-variant rounded-lg bg-surface-container-lowest">
                {orderedSelectedUnits.map((unitId) => (
                  <div key={unitId} className="p-3 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[14px] font-medium text-on-surface truncate">
                        {UNIT_MAP[unitId].name}
                      </p>
                      <p className="text-[13px] text-on-surface-variant truncate">
                        {getUnitSummaryDetail(unitId)}
                      </p>
                    </div>
                    <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary text-[11px] font-semibold">
                      Scoped
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Readiness Impacts */}
            <div className="space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.04em] text-on-surface-variant">
                READINESS &amp; RESOURCE IMPACTS
              </p>
              <ul className="space-y-2.5">
                {draft.kvAvailability !== 'Ready' && (
                  <li className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="text-on-surface-variant">
                      {draft.kvAvailability === 'Not Available'
                        ? 'KV Not Available'
                        : 'KV Partial'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-tertiary/15 text-tertiary text-[11px] font-semibold tabular-nums">
                      {draft.kvAvailability === 'Not Available'
                        ? '+2 working days'
                        : '+1 working day'}
                    </span>
                  </li>
                )}

                {draft.selectedUnits.includes('oap_radio') &&
                  draft.unitSpecs.promoEditor === 'vendor' && (
                    <li className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="text-on-surface-variant">Vendor - Promo Editor</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-tertiary/15 text-tertiary text-[11px] font-semibold tabular-nums">
                        +3 working days
                      </span>
                    </li>
                  )}

                {draft.shootingInvolved === 'Yes' && (
                  <li className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="text-on-surface-variant">Shooting Involved</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-surface-container-high text-on-surface text-[11px] font-semibold">
                      Shoot Window Req. (+5d)
                    </span>
                  </li>
                )}

                {draft.kvAvailability === 'Ready' &&
                  draft.shootingInvolved === 'No' &&
                  (!draft.selectedUnits.includes('oap_radio') ||
                    draft.unitSpecs.promoEditor === 'in-house') && (
                    <li className="flex items-center justify-between gap-2 text-[13px]">
                      <span className="text-on-surface-variant">All Readiness Checks</span>
                      <span className="px-2.5 py-0.5 rounded-full bg-secondary/15 text-secondary text-[11px] font-semibold">
                        Optimal SLA
                      </span>
                    </li>
                  )}
              </ul>
            </div>

            {/* Total Estimate Box */}
            <div className="p-4 rounded-xl bg-surface-container border border-outline-variant flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.04em] text-on-surface-variant">
                  EST. LEAD TIME
                </p>
                <p className="text-[22px] leading-[30px] font-semibold text-on-surface tabular-nums">
                  {liveRangeLabel}
                </p>
              </div>
              <span className="material-symbols-outlined text-primary text-[28px]">
                event_upcoming
              </span>
            </div>
          </div>
        </aside>
      </div>

      {/* Sticky Bottom Glassmorphic Action Bar */}
      <footer className="fixed bottom-0 inset-x-0 z-40 bg-surface-container-low/85 backdrop-blur-md border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2.5 rounded-lg font-medium text-[14px] text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors whitespace-nowrap"
            >
              Back
            </button>
            <button
              type="button"
              onClick={onSaveDraft}
              className="hidden sm:inline-flex px-4 py-2.5 rounded-lg border border-outline-variant bg-surface-container text-on-surface font-medium text-[14px] hover:bg-surface-container-high transition-colors whitespace-nowrap"
            >
              Save Draft
            </button>
          </div>

          <div className="flex items-center gap-4 ml-auto">
            <div className="hidden md:block text-right">
              <p className="text-[11px] font-semibold tracking-[0.04em] text-on-surface-variant">
                LIVE ESTIMATE
              </p>
              <p className="text-[14px] font-medium text-on-surface tabular-nums">
                {liveRangeLabel}
                {draft.selectedUnits.includes('audio') && draft.unitSpecs.audioSource === 'budget'
                  ? ` · ${draft.unitSpecs.musicBudget || 'RM 0'}`
                  : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={handleContinue}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary-container text-on-primary-container text-[14px] font-semibold hover:bg-primary transition-colors whitespace-nowrap"
            >
              <span>Calculate Realistic Timeline</span>
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
};
