import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  User,
  getAuth,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Unsubscribe,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import { INITIAL_REQUESTS } from './data/studioData';
import { IntakeDraft, RequestStatus, SubmittedRequest } from './types/studio';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null,
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFromStudio(): Promise<void> {
  await signOut(auth);
}

function sanitizeDraftPayload(draft: IntakeDraft) {
  return {
    selectedUnits: draft.selectedUnits.slice(0, 6),
    projectTitle: draft.projectTitle.slice(0, 200),
    synopsis: draft.synopsis.slice(0, 2000),
    synopsisNotReady: Boolean(draft.synopsisNotReady),
    shootingInvolved: draft.shootingInvolved,
    rawFootage: draft.rawFootage,
    rawFootageDate: (draft.rawFootageDate || '').slice(0, 20),
    kvAvailability: draft.kvAvailability,
    unitSpecs: {
      oapDeliverables: draft.unitSpecs.oapDeliverables.slice(0, 10),
      promoEditor: draft.unitSpecs.promoEditor,
      audioSource: draft.unitSpecs.audioSource,
      musicBudget: (draft.unitSpecs.musicBudget || '').slice(0, 40),
      setFiles: draft.unitSpecs.setFiles.slice(0, 10).map((f) => ({
        id: f.id.slice(0, 64),
        name: f.name.slice(0, 160),
        sizeLabel: f.sizeLabel.slice(0, 32),
        uploadedAtLabel: f.uploadedAtLabel.slice(0, 40),
      })),
      setNotes: (draft.unitSpecs.setNotes || '').slice(0, 1000),
      graphicDeliverables: draft.unitSpecs.graphicDeliverables.slice(0, 10),
      graphicNotes: (draft.unitSpecs.graphicNotes || '').slice(0, 500),
      motionDeliverables: draft.unitSpecs.motionDeliverables.slice(0, 10),
      motionSpec: (draft.unitSpecs.motionSpec || '').slice(0, 200),
      copyDeliverables: draft.unitSpecs.copyDeliverables.slice(0, 10),
      copyNotes: (draft.unitSpecs.copyNotes || '').slice(0, 500),
    },
    selectedDeliveryDateIso: draft.selectedDeliveryDateIso
      ? draft.selectedDeliveryDateIso.slice(0, 20)
      : null,
  };
}

export async function ensureUserProfile(user: User, defaultDepartment = 'Drama & Programming') {
  const path = `users/${user.uid}`;
  try {
    const userRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userRef);
    const displayName = (user.displayName || user.email?.split('@')[0] || 'Studio Staff').slice(
      0,
      120,
    );
    const email = (user.email || '').slice(0, 200);
    const photoUrl = (user.photoURL || '').slice(0, 500);

    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        displayName,
        email,
        department: defaultDepartment.slice(0, 120),
        ...(photoUrl ? { photoUrl } : {}),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const existingData = snap.data();
      await updateDoc(userRef, {
        displayName,
        email,
        department: (existingData.department || defaultDepartment).slice(0, 120),
        ...(photoUrl ? { photoUrl } : {}),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadDraftFromFirestore(uid: string): Promise<IntakeDraft | null> {
  const path = `drafts/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'drafts', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      selectedUnits: Array.isArray(data.selectedUnits) ? data.selectedUnits : [],
      projectTitle: data.projectTitle || '',
      synopsis: data.synopsis || '',
      synopsisNotReady: Boolean(data.synopsisNotReady),
      shootingInvolved: data.shootingInvolved || 'No',
      rawFootage: data.rawFootage || 'Available Now',
      rawFootageDate: data.rawFootageDate || '2026-12-23',
      kvAvailability: data.kvAvailability || 'Ready',
      unitSpecs: data.unitSpecs,
      selectedDeliveryDateIso: data.selectedDeliveryDateIso ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveDraftToFirestore(uid: string, draft: IntakeDraft): Promise<void> {
  const path = `drafts/${uid}`;
  try {
    const sanitized = sanitizeDraftPayload(draft);
    await setDoc(doc(db, 'drafts', uid), {
      ownerId: uid,
      ...sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteDraftFromFirestore(uid: string): Promise<void> {
  const path = `drafts/${uid}`;
  try {
    await deleteDoc(doc(db, 'drafts', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserRequests(
  user: User,
  onData: (requests: SubmittedRequest[]) => void,
  onError: (err: unknown) => void,
): Unsubscribe {
  const isBootstrappedAdmin = user.email === 'shairli2611@gmail.com' && user.emailVerified;
  const requestsCollection = collection(db, 'requests');
  const q = isBootstrappedAdmin
    ? query(requestsCollection, limit(50))
    : query(requestsCollection, where('ownerId', '==', user.uid), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Array<SubmittedRequest & { _sortTs: number }> = snapshot.docs.map((d) => {
        const data = d.data();
        const createdMillis =
          data.createdAt && typeof data.createdAt.toMillis === 'function'
            ? data.createdAt.toMillis()
            : 0;
        return {
          docId: d.id,
          id: data.id,
          projectTitle: data.projectTitle,
          departmentLine: data.departmentLine,
          requesterName: data.requesterName,
          requesterEmail: data.requesterEmail,
          units: data.units,
          unitLabels: data.unitLabels,
          deliveryDateIso: data.deliveryDateIso,
          deliveryDateFormatted: data.deliveryDateFormatted,
          totalWorkingDays: data.totalWorkingDays,
          baseSlaDays: data.baseSlaDays,
          status: data.status,
          submittedAtLabel: data.submittedAtLabel,
          draftSnapshot: data.draftSnapshot,
          _sortTs: createdMillis,
        };
      });

      items.sort((a, b) => b._sortTs - a._sortTs || b.id.localeCompare(a.id));
      onData(items.map(({ _sortTs: _ignored, ...rest }) => rest));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, 'requests');
      } catch (wrapped) {
        onError(wrapped);
      }
    },
  );
}

export async function createRequestInFirestore(
  uid: string,
  request: SubmittedRequest,
): Promise<SubmittedRequest> {
  const safeDocId = `req_${request.id.replace(/[^a-zA-Z0-9]/g, '_')}_${Date.now()}`;
  const path = `requests/${safeDocId}`;
  try {
    const sanitizedSnapshot = sanitizeDraftPayload(request.draftSnapshot);
    await setDoc(doc(db, 'requests', safeDocId), {
      id: request.id.slice(0, 32),
      ownerId: uid,
      requesterName: request.requesterName.slice(0, 120),
      requesterEmail: request.requesterEmail.slice(0, 200),
      departmentLine: request.departmentLine.slice(0, 160),
      projectTitle: request.projectTitle.slice(0, 200),
      units: request.units.slice(0, 6),
      unitLabels: request.unitLabels.slice(0, 6),
      deliveryDateIso: request.deliveryDateIso.slice(0, 20),
      deliveryDateFormatted: request.deliveryDateFormatted.slice(0, 40),
      totalWorkingDays: request.totalWorkingDays,
      baseSlaDays: request.baseSlaDays,
      status: 'Submitted',
      submittedAtLabel: request.submittedAtLabel.slice(0, 40),
      draftSnapshot: sanitizedSnapshot,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return { ...request, docId: safeDocId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateRequestStatusInFirestore(
  docId: string,
  nextStatus: RequestStatus,
): Promise<void> {
  const path = `requests/${docId}`;
  try {
    await updateDoc(doc(db, 'requests', docId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedSampleRequestsForUser(user: User): Promise<void> {
  const path = 'requests';
  try {
    const batch = writeBatch(db);
    const requesterName = (user.displayName || user.email?.split('@')[0] || 'Studio Staff').slice(
      0,
      120,
    );
    const requesterEmail = (user.email || '').slice(0, 200);

    INITIAL_REQUESTS.forEach((sample, idx) => {
      const safeDocId = `sample_${user.uid.slice(0, 16)}_${sample.id.replace(/[^a-zA-Z0-9]/g, '_')}_${idx}`;
      const ref = doc(db, 'requests', safeDocId);
      batch.set(ref, {
        id: sample.id,
        ownerId: user.uid,
        requesterName,
        requesterEmail,
        departmentLine: sample.departmentLine.slice(0, 160),
        projectTitle: sample.projectTitle.slice(0, 200),
        units: sample.units.slice(0, 6),
        unitLabels: sample.unitLabels.slice(0, 6),
        deliveryDateIso: sample.deliveryDateIso.slice(0, 20),
        deliveryDateFormatted: sample.deliveryDateFormatted.slice(0, 40),
        totalWorkingDays: sample.totalWorkingDays,
        baseSlaDays: sample.baseSlaDays,
        status: 'Submitted',
        submittedAtLabel: sample.submittedAtLabel.slice(0, 40),
        draftSnapshot: sanitizeDraftPayload(sample.draftSnapshot),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
