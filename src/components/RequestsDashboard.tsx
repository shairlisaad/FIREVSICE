import React, { useMemo, useState } from 'react';
import { UNIT_MAP } from '../data/studioData';
import { RequestStatus, SubmittedRequest } from '../types/studio';

interface RequestsDashboardProps {
  requests: SubmittedRequest[];
  loadingRequests: boolean;
  justSubmittedRequest: SubmittedRequest | null;
  onStartNewRequest: () => void;
  onLoadSamples: () => Promise<void>;
  onDismissBanner: () => void;
  onUpdateStatus: (request: SubmittedRequest, nextStatus: RequestStatus) => void;
}

type StatusFilter = 'all' | 'Submitted' | 'In Production';

export const RequestsDashboard: React.FC<RequestsDashboardProps> = ({
  requests,
  loadingRequests,
  justSubmittedRequest,
  onStartNewRequest,
  onLoadSamples,
  onDismissBanner,
  onUpdateStatus,
}) => {
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<SubmittedRequest | null>(null);
  const [seedingSamples, setSeedingSamples] = useState(false);

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((req) => {
      const matchesStatus = filter === 'all' || req.status === filter;
      const matchesSearch =
        !q ||
        req.id.toLowerCase().includes(q) ||
        req.projectTitle.toLowerCase().includes(q) ||
        req.unitLabels.some((u) => u.toLowerCase().includes(q));
      return matchesStatus && matchesSearch;
    });
  }, [requests, filter, searchQuery]);

  const submittedCount = requests.filter((r) => r.status === 'Submitted').length;
  const inProdCount = requests.filter((r) => r.status === 'In Production').length;

  const handleLoadSamplesClick = async () => {
    setSeedingSamples(true);
    try {
      await onLoadSamples();
    } finally {
      setSeedingSamples(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Emerald Confirmation Banner (shown right after submission) */}
      {justSubmittedRequest && (
        <section className="relative overflow-hidden rounded-xl bg-secondary/10 border border-secondary/30 p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-full bg-secondary/20 border border-secondary/40 flex items-center justify-center text-secondary shrink-0 mt-0.5">
                <span className="material-symbols-outlined material-symbols-filled text-[24px]">
                  check_circle
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-secondary/20 text-secondary border border-secondary/30">
                    Request Confirmed
                  </span>
                  <span className="text-[12px] font-medium text-on-surface-variant tabular-nums">
                    Request ID:{' '}
                    <strong className="text-on-surface font-semibold">
                      {justSubmittedRequest.id}
                    </strong>
                  </span>
                  <span className="text-outline-variant">·</span>
                  <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-secondary tabular-nums">
                    <span className="material-symbols-outlined text-[16px]">lock</span>
                    Locked Delivery: {justSubmittedRequest.deliveryDateFormatted}
                  </span>
                </div>
                <h1 className="text-[22px] leading-[30px] font-semibold text-on-surface">
                  {justSubmittedRequest.projectTitle}
                </h1>
                <p className="text-[14px] leading-[22px] text-on-surface-variant max-w-3xl">
                  Your production brief has been logged to Firestore and routed to the assigned
                  creative units. Production leads will review your deliverables and confirm kickoff
                  milestones shortly.
                </p>
              </div>
            </div>
            <div className="shrink-0 flex items-center gap-3">
              <button
                type="button"
                onClick={onStartNewRequest}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-on-primary-container text-[14px] font-semibold hover:bg-primary transition-colors duration-200 whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                <span>Start New Request</span>
              </button>
              <button
                type="button"
                aria-label="Dismiss confirmation banner"
                onClick={onDismissBanner}
                className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Standard Dashboard Header when not arriving directly from submission */}
      {!justSubmittedRequest && (
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-[26px] leading-[34px] md:text-[32px] md:leading-[40px] font-semibold tracking-[-0.015em] text-on-surface">
              My Creative Requests
            </h1>
            <p className="text-[14px] leading-[22px] text-on-surface-variant mt-1">
              Track active production briefs, assigned creative units, and locked broadcast delivery
              dates.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartNewRequest}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary-container text-on-primary-container text-[14px] font-semibold hover:bg-primary transition-colors duration-200 whitespace-nowrap self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>Start New Request</span>
          </button>
        </div>
      )}

      {/* My Submitted Requests Table Card */}
      <section className="bg-surface-container-low border border-outline-variant rounded-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-[18px] leading-[26px] font-semibold text-on-surface">
              My Submitted Requests
            </h2>
            <p className="text-[13px] text-on-surface-variant mt-0.5">
              Click any brief row to inspect full unit specs, readiness status, and delivery SLA.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[17px] pointer-events-none">
                search
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ID or project..."
                className="bg-surface-container-lowest border border-outline-variant rounded-lg pl-9 pr-3 py-1.5 text-[13px] text-on-surface placeholder:text-outline focus:outline-none focus:ring-2 focus:ring-primary-container w-52"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {(
                [
                  { key: 'all', label: `All (${requests.length})` },
                  { key: 'Submitted', label: `Submitted (${submittedCount})` },
                  { key: 'In Production', label: `In Production (${inProdCount})` },
                ] as { key: StatusFilter; label: string }[]
              ).map((tab) => {
                const active = filter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors duration-200 whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-surface-container-high text-on-surface border border-outline-variant'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high border border-transparent'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container/60">
                <th className="py-3.5 px-6 text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                  Request ID
                </th>
                <th className="py-3.5 px-6 text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                  Project Title
                </th>
                <th className="py-3.5 px-6 text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                  Assigned Units
                </th>
                <th className="py-3.5 px-6 text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider">
                  Delivery Date
                </th>
                <th className="py-3.5 px-6 text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider text-right">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {loadingRequests ? (
                Array.from({ length: 3 }).map((_, idx) => (
                  <tr key={`skeleton-${idx}`} className="animate-pulse">
                    <td className="py-4 px-6">
                      <div className="h-4 w-24 rounded bg-surface-container-high" />
                    </td>
                    <td className="py-4 px-6 space-y-2">
                      <div className="h-4 w-64 rounded bg-surface-container-high" />
                      <div className="h-3 w-40 rounded bg-surface-container" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-5 w-36 rounded-full bg-surface-container-high" />
                    </td>
                    <td className="py-4 px-6">
                      <div className="h-4 w-24 rounded bg-surface-container-high" />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="h-6 w-24 rounded-full bg-surface-container-high ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 px-6 text-center">
                    <p className="text-[15px] font-medium text-on-surface mb-1">
                      {requests.length === 0
                        ? 'No creative requests submitted yet.'
                        : 'No matching production requests found.'}
                    </p>
                    <p className="text-[13px] text-on-surface-variant mb-5">
                      {requests.length === 0
                        ? 'Start a new brief or load sample broadcast briefs to preview your dashboard.'
                        : 'Adjust your filter or start a new creative request.'}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <button
                        type="button"
                        onClick={onStartNewRequest}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container text-[13px] font-semibold hover:bg-primary transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]">add</span>
                        <span>Start New Request</span>
                      </button>
                      {requests.length === 0 && (
                        <button
                          type="button"
                          disabled={seedingSamples}
                          onClick={handleLoadSamplesClick}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-outline-variant bg-surface-container text-on-surface text-[13px] font-medium hover:bg-surface-container-high transition-colors disabled:opacity-60"
                        >
                          <span className="material-symbols-outlined text-[16px]">dataset</span>
                          <span>
                            {seedingSamples ? 'Loading Samples...' : 'Load Sample Briefs'}
                          </span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => {
                  const isNewlyConfirmed = justSubmittedRequest?.id === req.id;
                  const isSubmitted = req.status === 'Submitted';

                  return (
                    <tr
                      key={req.docId || req.id}
                      onClick={() => setSelectedRequest(req)}
                      className={`cursor-pointer transition-colors duration-150 ${
                        isNewlyConfirmed
                          ? 'bg-secondary/5 hover:bg-secondary/10'
                          : 'hover:bg-surface-container-high/50'
                      }`}
                    >
                      <td
                        className={`py-4 px-6 text-[14px] font-medium whitespace-nowrap tabular-nums ${
                          isNewlyConfirmed ? 'text-primary' : 'text-on-surface'
                        }`}
                      >
                        {req.id}
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-[14px] text-on-surface font-medium">
                          {req.projectTitle}
                        </div>
                        <div className="text-[13px] text-on-surface-variant">
                          {req.departmentLine}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1.5">
                          {req.unitLabels.map((label) => (
                            <span
                              key={label}
                              className="px-2.5 py-0.5 rounded-full bg-surface-container-highest text-on-surface text-[11px] font-semibold border border-outline-variant whitespace-nowrap"
                            >
                              {label}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-6 text-[14px] text-on-surface whitespace-nowrap tabular-nums">
                        {req.deliveryDateFormatted}
                      </td>
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border ${
                            isSubmitted
                              ? 'bg-secondary/15 text-secondary border-secondary/30'
                              : 'bg-tertiary/15 text-tertiary border-tertiary/30'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSubmitted ? 'bg-secondary' : 'bg-tertiary'
                            }`}
                          />
                          {req.status}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Request Detail Modal */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="w-full max-w-2xl bg-surface-container-low border border-outline-variant rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-outline-variant flex items-center justify-between bg-surface-container">
              <div>
                <p className="text-[12px] font-semibold text-primary tabular-nums">
                  {selectedRequest.id} · Submitted {selectedRequest.submittedAtLabel}
                </p>
                <h3 className="text-[18px] font-semibold text-on-surface mt-0.5">
                  {selectedRequest.projectTitle}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close request details"
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="bg-surface border border-outline-variant rounded-lg p-3.5">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                    Locked Delivery
                  </p>
                  <p className="text-[14px] font-semibold text-secondary tabular-nums">
                    {selectedRequest.deliveryDateFormatted}
                  </p>
                </div>
                <div className="bg-surface border border-outline-variant rounded-lg p-3.5">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                    Calculated SLA
                  </p>
                  <p className="text-[14px] font-medium text-on-surface tabular-nums">
                    {selectedRequest.totalWorkingDays} Working Days
                  </p>
                </div>
                <div className="bg-surface border border-outline-variant rounded-lg p-3.5">
                  <p className="text-[11px] font-semibold text-on-surface-variant mb-1">
                    Requester
                  </p>
                  <p className="text-[14px] text-on-surface truncate">
                    {selectedRequest.requesterName}
                  </p>
                </div>
              </div>

              {selectedRequest.draftSnapshot?.synopsis && (
                <div>
                  <p className="text-[12px] font-semibold text-on-surface-variant mb-1.5">
                    Programme Synopsis
                  </p>
                  <p className="text-[14px] text-on-surface leading-[22px] bg-surface border border-outline-variant rounded-lg p-3.5">
                    {selectedRequest.draftSnapshot.synopsis}
                  </p>
                </div>
              )}

              <div>
                <p className="text-[12px] font-semibold text-on-surface-variant mb-2">
                  Assigned Creative Units &amp; Readiness
                </p>
                <div className="flex flex-wrap gap-2">
                  {selectedRequest.units.map((id) => (
                    <span
                      key={id}
                      className="px-3 py-1 rounded-full bg-surface-container-high border border-outline-variant text-[12px] text-on-surface"
                    >
                      {UNIT_MAP[id]?.name || id}
                    </span>
                  ))}
                  {selectedRequest.draftSnapshot && (
                    <>
                      <span className="px-3 py-1 rounded-full bg-surface border border-outline-variant text-[12px] text-on-surface-variant">
                        Shooting: {selectedRequest.draftSnapshot.shootingInvolved}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-surface border border-outline-variant text-[12px] text-on-surface-variant">
                        KV: {selectedRequest.draftSnapshot.kvAvailability}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-outline-variant bg-surface-container flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[12px] text-on-surface-variant">Production Status:</span>
                {(['Submitted', 'In Production'] as RequestStatus[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      onUpdateStatus(selectedRequest, st);
                      setSelectedRequest({ ...selectedRequest, status: st });
                    }}
                    className={`px-3 py-1 rounded-lg text-[12px] font-medium border transition-colors ${
                      selectedRequest.status === st
                        ? 'bg-primary-container text-on-primary-container border-primary-container'
                        : 'bg-surface border-outline-variant text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setSelectedRequest(null)}
                className="px-4 py-2 rounded-lg bg-surface-container-high text-[13px] font-medium text-on-surface hover:bg-surface-bright transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
