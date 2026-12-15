import { useEffect, useState } from 'react';
import { IntakeStepper } from './components/IntakeStepper';
import { LoginScreen } from './components/LoginScreen';
import { RequestsDashboard } from './components/RequestsDashboard';
import { Step1SelectUnits } from './components/Step1SelectUnits';
import { Step2Requirements } from './components/Step2Requirements';
import { Step3SmartTimeline } from './components/Step3SmartTimeline';
import { Step4FinalReview } from './components/Step4FinalReview';
import { TopNav } from './components/TopNav';
import {
  INITIAL_REQUESTS,
  STAFF_PROFILE,
  UNIT_MAP,
  calculateLeadTime,
  createDefaultDraft,
  createEmptyDraft,
  formatShortDeliveryDate,
} from './data/studioData';
import {
  CreativeUnitId,
  IntakeDraft,
  RequestStatus,
  StaffProfile,
  SubmittedRequest,
} from './types/studio';

const STORAGE_KEYS = {
  AUTH: 'csi_authenticated_email_v1',
  DRAFT: 'csi_active_draft_v1',
  REQUESTS: 'csi_submitted_requests_v1',
};

function loadInitialRequests(): SubmittedRequest[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.REQUESTS);
    if (raw) {
      const parsed = JSON.parse(raw) as SubmittedRequest[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to initial requests
  }
  return INITIAL_REQUESTS;
}

function loadInitialDraft(): IntakeDraft {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DRAFT);
    if (raw) {
      const parsed = JSON.parse(raw) as IntakeDraft;
      if (parsed && Array.isArray(parsed.selectedUnits)) return parsed;
    }
  } catch {
    // Fallback to default pre-populated draft
  }
  return createDefaultDraft();
}

export default function App() {
  const [signedInEmail, setSignedInEmail] = useState<string | null>(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.AUTH);
    } catch {
      return null;
    }
  });

  const [activeTab, setActiveTab] = useState<'intake' | 'requests'>('intake');
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [draft, setDraft] = useState<IntakeDraft>(loadInitialDraft);
  const [requests, setRequests] = useState<SubmittedRequest[]>(loadInitialRequests);
  const [justSubmitted, setJustSubmitted] = useState<SubmittedRequest | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests));
    } catch {
      // Ignore storage quota errors
    }
  }, [requests]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3000);
  };

  const staff: StaffProfile = {
    ...STAFF_PROFILE,
    email: signedInEmail || STAFF_PROFILE.email,
  };

  const handleLoginSuccess = (email: string) => {
    setSignedInEmail(email);
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, email);
    } catch {
      // Ignore
    }
    setActiveTab('intake');
    setStep(1);
  };

  const handleSignOut = () => {
    setSignedInEmail(null);
    try {
      localStorage.removeItem(STORAGE_KEYS.AUTH);
    } catch {
      // Ignore
    }
  };

  const handleToggleUnit = (unitId: CreativeUnitId) => {
    setDraft((prev) => {
      const exists = prev.selectedUnits.includes(unitId);
      const nextUnits = exists
        ? prev.selectedUnits.filter((id) => id !== unitId)
        : [...prev.selectedUnits, unitId];
      return {
        ...prev,
        selectedUnits: nextUnits,
        selectedDeliveryDateIso: null,
      };
    });
  };

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(STORAGE_KEYS.DRAFT, JSON.stringify(draft));
      showToast('Draft saved to your studio workspace.');
    } catch {
      showToast('Draft updated for this session.');
    }
  };

  const handleSubmitRequest = () => {
    const leadCalc = calculateLeadTime(draft);
    const deliveryIso =
      draft.selectedDeliveryDateIso && draft.selectedDeliveryDateIso >= leadCalc.earliestDateIso
        ? draft.selectedDeliveryDateIso
        : leadCalc.earliestDateIso;

    // Next sequential ID starting at #CS-2026-084
    const maxNumeric = requests.reduce((max, r) => {
      const match = r.id.match(/(\d+)$/);
      const num = match ? parseInt(match[1], 10) : 0;
      return num > max ? num : max;
    }, 83);
    const nextNum = Math.max(84, maxNumeric + 1);
    const requestId = `#CS-2026-${String(nextNum).padStart(3, '0')}`;

    const newRequest: SubmittedRequest = {
      id: requestId,
      projectTitle: draft.projectTitle.trim() || 'Untitled Creative Request',
      departmentLine: `${staff.department} · Campaign Launch`,
      requesterName: staff.name,
      requesterEmail: staff.email,
      units: [...draft.selectedUnits],
      unitLabels: draft.selectedUnits.map((id) => UNIT_MAP[id].shortName),
      deliveryDateIso: deliveryIso,
      deliveryDateFormatted: formatShortDeliveryDate(deliveryIso),
      totalWorkingDays: leadCalc.totalDays,
      baseSlaDays: leadCalc.baseDays,
      status: 'Submitted',
      submittedAtLabel: '14 Dec 2026',
      draftSnapshot: draft,
    };

    setRequests((prev) => [newRequest, ...prev]);
    setJustSubmitted(newRequest);
    setActiveTab('requests');
    setStep(1);
    setDraft(createEmptyDraft());
    try {
      localStorage.removeItem(STORAGE_KEYS.DRAFT);
    } catch {
      // Ignore
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartNewRequest = () => {
    setJustSubmitted(null);
    setDraft(createEmptyDraft());
    setActiveTab('intake');
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateRequestStatus = (requestId: string, nextStatus: RequestStatus) => {
    setRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: nextStatus } : r)),
    );
  };

  const goToStep = (targetStep: 1 | 2 | 3 | 4) => {
    setStep(targetStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!signedInEmail) {
    return <LoginScreen onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="bg-background text-on-background min-h-screen flex flex-col">
      <TopNav
        activeTab={activeTab}
        staff={staff}
        requestCount={requests.length}
        onNavigateTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'requests') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
        onSignOut={handleSignOut}
      />

      <main
        className={`flex-1 w-full max-w-7xl mx-auto px-4 sm:px-8 pt-8 ${
          activeTab === 'intake' ? 'pb-32' : 'pb-12'
        }`}
      >
        {activeTab === 'intake' ? (
          <>
            <IntakeStepper currentStep={step} onJumpToStep={goToStep} />

            {step === 1 && (
              <Step1SelectUnits
                selectedUnits={draft.selectedUnits}
                onToggleUnit={handleToggleUnit}
                onSaveDraft={handleSaveDraft}
                onContinue={() => goToStep(2)}
              />
            )}

            {step === 2 && (
              <Step2Requirements
                draft={draft}
                onUpdateDraft={setDraft}
                onBack={() => goToStep(1)}
                onSaveDraft={handleSaveDraft}
                onContinue={() => goToStep(3)}
              />
            )}

            {step === 3 && (
              <Step3SmartTimeline
                draft={draft}
                onSelectDeliveryDate={(isoDate) =>
                  setDraft((prev) => ({ ...prev, selectedDeliveryDateIso: isoDate }))
                }
                onBack={() => goToStep(2)}
                onContinue={() => goToStep(4)}
              />
            )}

            {step === 4 && (
              <Step4FinalReview
                draft={draft}
                staff={staff}
                onJumpToStep={goToStep}
                onBack={() => goToStep(3)}
                onSaveDraft={handleSaveDraft}
                onSubmitRequest={handleSubmitRequest}
              />
            )}
          </>
        ) : (
          <RequestsDashboard
            requests={requests}
            justSubmittedRequest={justSubmitted}
            onStartNewRequest={handleStartNewRequest}
            onDismissBanner={() => setJustSubmitted(null)}
            onUpdateStatus={handleUpdateRequestStatus}
          />
        )}
      </main>

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-20 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-lg bg-surface-container-high border border-secondary/40 text-on-surface text-[13px] font-medium shadow-xl"
        >
          <span className="material-symbols-outlined text-secondary text-[18px]">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
