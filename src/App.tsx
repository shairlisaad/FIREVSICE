import { User, onAuthStateChanged } from 'firebase/auth';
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
  STAFF_PROFILE,
  UNIT_MAP,
  calculateLeadTime,
  createDefaultDraft,
  createEmptyDraft,
  formatShortDeliveryDate,
} from './data/studioData';
import {
  auth,
  createRequestInFirestore,
  deleteDraftFromFirestore,
  ensureUserProfile,
  loadDraftFromFirestore,
  saveDraftToFirestore,
  seedSampleRequestsForUser,
  signOutFromStudio,
  subscribeUserRequests,
  updateRequestStatusInFirestore,
} from './firebase';
import {
  CreativeUnitId,
  IntakeDraft,
  RequestStatus,
  StaffProfile,
  SubmittedRequest,
} from './types/studio';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);

  const [activeTab, setActiveTab] = useState<'intake' | 'requests'>('intake');
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [draft, setDraft] = useState<IntakeDraft>(() => createDefaultDraft());
  const [requests, setRequests] = useState<SubmittedRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(true);
  const [justSubmitted, setJustSubmitted] = useState<SubmittedRequest | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [asyncError, setAsyncError] = useState<Error | null>(null);

  if (asyncError) {
    throw asyncError;
  }

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
    });
    return unsubscribeAuth;
  }, []);

  const uid = firebaseUser?.uid ?? null;

  useEffect(() => {
    if (!authReady || !firebaseUser || !uid) {
      setRequests([]);
      setLoadingRequests(false);
      return;
    }

    let cancelled = false;
    setLoadingRequests(true);

    ensureUserProfile(firebaseUser).catch((err) => {
      if (!cancelled) setAsyncError(err instanceof Error ? err : new Error(String(err)));
    });

    loadDraftFromFirestore(uid)
      .then((savedDraft) => {
        if (!cancelled && savedDraft) {
          setDraft(savedDraft);
        }
      })
      .catch((err) => {
        if (!cancelled) setAsyncError(err instanceof Error ? err : new Error(String(err)));
      });

    const unsubscribeRequests = subscribeUserRequests(
      firebaseUser,
      (items) => {
        if (!cancelled) {
          setRequests(items);
          setLoadingRequests(false);
        }
      },
      (err) => {
        if (!cancelled) {
          setLoadingRequests(false);
          setAsyncError(err instanceof Error ? err : new Error(String(err)));
        }
      },
    );

    return () => {
      cancelled = true;
      unsubscribeRequests();
    };
  }, [authReady, firebaseUser, uid]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const derivedName =
    firebaseUser?.displayName ||
    firebaseUser?.email?.split('@')[0] ||
    STAFF_PROFILE.name;
  const derivedInitials = derivedName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || STAFF_PROFILE.initials;

  const staff: StaffProfile = {
    name: derivedName,
    initials: derivedInitials,
    department: STAFF_PROFILE.department,
    email: firebaseUser?.email || STAFF_PROFILE.email,
    avatarUrl: firebaseUser?.photoURL || STAFF_PROFILE.avatarUrl,
  };

  const handleSignOut = async () => {
    await signOutFromStudio();
    setDraft(createDefaultDraft());
    setRequests([]);
    setJustSubmitted(null);
    setActiveTab('intake');
    setStep(1);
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

  const handleSaveDraft = async () => {
    if (!uid) return;
    try {
      await saveDraftToFirestore(uid, draft);
      showToast('Draft saved to Firestore.');
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleSubmitRequest = async () => {
    if (!uid) return;
    const leadCalc = calculateLeadTime(draft);
    const deliveryIso =
      draft.selectedDeliveryDateIso && draft.selectedDeliveryDateIso >= leadCalc.earliestDateIso
        ? draft.selectedDeliveryDateIso
        : leadCalc.earliestDateIso;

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

    try {
      const saved = await createRequestInFirestore(uid, newRequest);
      await deleteDraftFromFirestore(uid);
      setJustSubmitted(saved);
      setActiveTab('requests');
      setStep(1);
      setDraft(createEmptyDraft());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleStartNewRequest = () => {
    setJustSubmitted(null);
    setDraft(createEmptyDraft());
    setActiveTab('intake');
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateRequestStatus = async (req: SubmittedRequest, nextStatus: RequestStatus) => {
    if (!req.docId) return;
    try {
      await updateRequestStatusInFirestore(req.docId, nextStatus);
      showToast(`Status updated to ${nextStatus}.`);
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const handleLoadSampleBriefs = async () => {
    if (!firebaseUser) return;
    try {
      await seedSampleRequestsForUser(firebaseUser);
      showToast('Sample broadcast briefs added to your workspace.');
    } catch (err) {
      setAsyncError(err instanceof Error ? err : new Error(String(err)));
    }
  };

  const goToStep = (targetStep: 1 | 2 | 3 | 4) => {
    setStep(targetStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-surface-container-lowest text-on-surface flex items-center justify-center">
        <div className="flex items-center gap-3 text-[14px] text-on-surface-variant">
          <span className="material-symbols-outlined animate-spin text-primary">
            progress_activity
          </span>
          <span>Initializing Studio Portal...</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser) {
    return <LoginScreen />;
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
            loadingRequests={loadingRequests}
            justSubmittedRequest={justSubmitted}
            onStartNewRequest={handleStartNewRequest}
            onLoadSamples={handleLoadSampleBriefs}
            onDismissBanner={() => setJustSubmitted(null)}
            onUpdateStatus={handleUpdateRequestStatus}
          />
        )}
      </main>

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
