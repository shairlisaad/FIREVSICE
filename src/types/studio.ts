export type CreativeUnitId =
  | 'copywriting'
  | 'graphic_design'
  | 'motion_design'
  | 'oap_radio'
  | 'audio'
  | 'set_design';

export interface CreativeUnitConfig {
  id: CreativeUnitId;
  name: string;
  shortName: string;
  description: string;
  baseDays: number;
  icon: string;
  specIcon: string;
  specSubtitle: string;
  deliverables: string[];
}

export type ShootingChoice = 'Yes' | 'No';
export type RawFootageChoice = 'Available Now' | 'Available by Date' | 'N/A';
export type KvAvailabilityChoice = 'Ready' | 'Partial' | 'Not Available';
export type PromoEditorResource = 'in-house' | 'vendor';
export type AudioSourceChoice = 'library' | 'budget';

export interface UploadedReferenceFile {
  id: string;
  name: string;
  sizeLabel: string;
  uploadedAtLabel: string;
}

export interface UnitSpecsState {
  oapDeliverables: string[];
  promoEditor: PromoEditorResource;
  audioSource: AudioSourceChoice;
  musicBudget: string;
  setFiles: UploadedReferenceFile[];
  setNotes: string;
  graphicDeliverables: string[];
  graphicNotes: string;
  motionDeliverables: string[];
  motionSpec: string;
  copyDeliverables: string[];
  copyNotes: string;
}

export interface IntakeDraft {
  selectedUnits: CreativeUnitId[];
  projectTitle: string;
  synopsis: string;
  synopsisNotReady: boolean;
  shootingInvolved: ShootingChoice;
  rawFootage: RawFootageChoice;
  rawFootageDate: string;
  kvAvailability: KvAvailabilityChoice;
  unitSpecs: UnitSpecsState;
  selectedDeliveryDateIso: string | null;
}

export interface LeadTimeFactor {
  id: string;
  label: string;
  description: string;
  days: number;
  icon: string;
  isModifier: boolean;
}

export interface LeadTimeCalculation {
  baseDays: number;
  totalDays: number;
  factors: LeadTimeFactor[];
  earliestDateIso: string;
}

export type RequestStatus = 'Submitted' | 'In Production';

export interface SubmittedRequest {
  docId?: string;
  id: string;
  projectTitle: string;
  departmentLine: string;
  requesterName: string;
  requesterEmail: string;
  units: CreativeUnitId[];
  unitLabels: string[];
  deliveryDateIso: string;
  deliveryDateFormatted: string;
  totalWorkingDays: number;
  baseSlaDays: number;
  status: RequestStatus;
  submittedAtLabel: string;
  draftSnapshot: IntakeDraft;
}

export interface StaffProfile {
  name: string;
  initials: string;
  department: string;
  email: string;
  avatarUrl: string;
}
