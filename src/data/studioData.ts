import {
  CreativeUnitConfig,
  CreativeUnitId,
  IntakeDraft,
  LeadTimeCalculation,
  LeadTimeFactor,
  StaffProfile,
  SubmittedRequest,
} from '../types/studio';

export const STAFF_PROFILE: StaffProfile = {
  name: 'Amirul Hakim',
  initials: 'AH',
  department: 'Drama & Programming',
  email: 'amirul.hakim@mediacorp.com.my',
  avatarUrl: '/src/assets/images/avatar_amirul_hakim_1797310685080.jpg',
};

export const CREATIVE_UNITS: CreativeUnitConfig[] = [
  {
    id: 'copywriting',
    name: 'Creative Copywriting',
    shortName: 'Copywriting',
    description: 'Scripts, taglines, promoVO copy, and bilingual campaign messaging.',
    baseDays: 2,
    icon: 'edit_note',
    specIcon: 'edit_note',
    specSubtitle: 'Campaign scripts, bilingual taglines, and VO copy',
    deliverables: ['30s Promo Script', 'Bilingual Taglines (BM/EN)', 'Radio VO Copy'],
  },
  {
    id: 'graphic_design',
    name: 'Graphic Design',
    shortName: 'Graphic Design',
    description: 'Key art, social toolkits, lower-thirds, and broadcast title cards.',
    baseDays: 3,
    icon: 'palette',
    specIcon: 'palette',
    specSubtitle: 'Master key art, social toolkits, and broadcast title cards',
    deliverables: ['Key Art Master', 'Social Media Toolkit', 'Broadcast Lower-Thirds'],
  },
  {
    id: 'motion_design',
    name: 'Motion Design',
    shortName: 'Motion Design',
    description: 'Animated bumpers, 3D title sequences, and dynamic end-boards.',
    baseDays: 4,
    icon: 'animation',
    specIcon: 'animation',
    specSubtitle: 'Animated bumpers, title sequences, and end-board templates',
    deliverables: ['5s Animated Bumper', '3D Title Sequence', 'Dynamic End-Board'],
  },
  {
    id: 'oap_radio',
    name: 'OAP & Radio Ad',
    shortName: 'OAP & Radio Ad',
    description: 'On-air promos, 30s/60s broadcast trailers, and radio spot cuts.',
    baseDays: 5,
    icon: 'podcasts',
    specIcon: 'campaign',
    specSubtitle: 'On-air promos, radio spots, and promo editing resources',
    deliverables: ['30s On-Air Promo', '30s Radio Spot', '15s Teaser Cut'],
  },
  {
    id: 'audio',
    name: 'Audio Requirements',
    shortName: 'Audio',
    description: 'Voice-over recording, SFX layering, and broadcast loudness mastering.',
    baseDays: 2,
    icon: 'graphic_eq',
    specIcon: 'graphic_eq',
    specSubtitle: 'Music licensing, custom scoring, and voice-over budget',
    deliverables: ['VO Studio Session', 'SFX & Mix (-23 LUFS)', 'Radio Stem Master'],
  },
  {
    id: 'set_design',
    name: 'Set Design',
    shortName: 'Set Design',
    description: 'Studio stage build, props sourcing, and lighting backdrop setup.',
    baseDays: 7,
    icon: 'weekend',
    specIcon: 'architecture',
    specSubtitle: 'Physical staging, moodboards, and prop direction',
    deliverables: ['Stage Set Build', 'Hero Props Sourcing', 'Lighting Backdrop'],
  },
];

export const UNIT_MAP: Record<CreativeUnitId, CreativeUnitConfig> = CREATIVE_UNITS.reduce(
  (acc, unit) => {
    acc[unit.id] = unit;
    return acc;
  },
  {} as Record<CreativeUnitId, CreativeUnitConfig>,
);

export function createDefaultDraft(): IntakeDraft {
  return {
    selectedUnits: ['graphic_design', 'oap_radio', 'audio', 'set_design'],
    projectTitle: 'Jejak Rindu — Ramadan Primetime Drama Launch',
    synopsis:
      "A poignant 28-episode Ramadan family drama set in a coastal Terengganu boatyard, following an estranged son who returns home to save his late father's legacy.",
    synopsisNotReady: false,
    shootingInvolved: 'Yes',
    rawFootage: 'Available by Date',
    rawFootageDate: '2026-12-23',
    kvAvailability: 'Not Available',
    unitSpecs: {
      oapDeliverables: ['30s On-Air Promo', '30s Radio Spot'],
      promoEditor: 'vendor',
      audioSource: 'budget',
      musicBudget: 'RM 3,500',
      setFiles: [
        {
          id: 'file-moodboard-1',
          name: 'coastal_boatyard_moodboard.pdf',
          sizeLabel: '4.2 MB',
          uploadedAtLabel: 'Uploaded just now',
        },
      ],
      setNotes:
        'Weathered timber textures, warm tungsten lantern accents, and traditional Terengganu boatbuilding tools for promo shoot.',
      graphicDeliverables: ['Key Art Master', 'Social Media Toolkit'],
      graphicNotes: '16:9 broadcast title slate + 9:16 social cutdown kit.',
      motionDeliverables: ['5s Animated Bumper', 'Dynamic End-Board'],
      motionSpec: '1080p50 Broadcast ProRes 422 HQ',
      copyDeliverables: ['30s Promo Script', 'Bilingual Taglines (BM/EN)'],
      copyNotes: 'Warm emotional hook for primetime family slot.',
    },
    selectedDeliveryDateIso: null,
  };
}

export function createEmptyDraft(): IntakeDraft {
  return {
    selectedUnits: ['graphic_design', 'oap_radio'],
    projectTitle: '',
    synopsis: '',
    synopsisNotReady: false,
    shootingInvolved: 'No',
    rawFootage: 'Available Now',
    rawFootageDate: '2026-12-23',
    kvAvailability: 'Ready',
    unitSpecs: {
      oapDeliverables: ['30s On-Air Promo'],
      promoEditor: 'in-house',
      audioSource: 'library',
      musicBudget: 'RM 2,000',
      setFiles: [],
      setNotes: '',
      graphicDeliverables: ['Key Art Master'],
      graphicNotes: '',
      motionDeliverables: ['5s Animated Bumper'],
      motionSpec: '1080p50 Broadcast ProRes 422 HQ',
      copyDeliverables: ['30s Promo Script'],
      copyNotes: '',
    },
    selectedDeliveryDateIso: null,
  };
}

// Anchor intake submission baseline: Thu 17 Dec 2026.
// 17 working days (Mon–Fri) from 17 Dec 2026 lands on Monday, 11 Jan 2027.
const STUDIO_ANCHOR_ISO = '2026-12-17';

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addWorkingDays(startIso: string, workingDays: number): string {
  const current = parseIsoDate(startIso);
  let remaining = Math.max(1, workingDays);
  while (remaining > 0) {
    current.setDate(current.getDate() + 1);
    const day = current.getDay();
    if (day !== 0 && day !== 6) {
      remaining--;
    }
  }
  return toIsoDate(current);
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function formatLongDeliveryDate(iso: string): string {
  const d = parseIsoDate(iso);
  const weekday = WEEKDAYS[d.getDay()];
  const day = d.getDate();
  const month = MONTHS_SHORT[d.getMonth()];
  const year = d.getFullYear();
  return `${weekday}, ${day} ${month} ${year}`;
}

export function formatShortDeliveryDate(iso: string): string {
  const d = parseIsoDate(iso);
  const day = String(d.getDate()).padStart(2, '0');
  const month = MONTHS_SHORT[d.getMonth()];
  const year = d.getFullYear();
  return `${day} ${month} ${year}`;
}

export function formatMonthYear(year: number, monthIndex: number): string {
  return `${MONTHS_LONG[monthIndex]} ${year}`;
}

export function calculateBaseLeadDays(selectedUnits: CreativeUnitId[]): number {
  if (selectedUnits.length === 0) return 0;
  return Math.max(...selectedUnits.map((id) => UNIT_MAP[id].baseDays));
}

export function calculateLeadTime(draft: IntakeDraft): LeadTimeCalculation {
  const baseDays = calculateBaseLeadDays(draft.selectedUnits);
  const factors: LeadTimeFactor[] = [];

  if (baseDays > 0) {
    factors.push({
      id: 'base',
      label: 'Selected Units base',
      description: `Longest turnaround across ${draft.selectedUnits.length} selected ${
        draft.selectedUnits.length === 1 ? 'unit' : 'units'
      } (${draft.selectedUnits.map((id) => UNIT_MAP[id].shortName).join(', ')})`,
      days: baseDays,
      icon: 'layers',
      isModifier: false,
    });
  }

  if (draft.shootingInvolved === 'Yes') {
    factors.push({
      id: 'shooting',
      label: 'Location Shooting',
      description: 'On-site crew scheduling, permits, and raw footage ingest',
      days: 5,
      icon: 'videocam',
      isModifier: true,
    });
  }

  if (draft.selectedUnits.includes('oap_radio') && draft.unitSpecs.promoEditor === 'vendor') {
    factors.push({
      id: 'vendor_editor',
      label: 'Vendor - Promo Editor for OAP',
      description: 'External post-production vendor booking & offline/online cut',
      days: 3,
      icon: 'movie_edit',
      isModifier: true,
    });
  }

  if (draft.kvAvailability === 'Not Available') {
    factors.push({
      id: 'kv_missing',
      label: 'Missing KV Creation',
      description: 'Master Key Visual design required before motion graphics adaptation',
      days: 2,
      icon: 'palette',
      isModifier: true,
    });
  } else if (draft.kvAvailability === 'Partial') {
    factors.push({
      id: 'kv_partial',
      label: 'Partial KV Finishing',
      description: 'Retouching and completing missing Key Visual layers',
      days: 1,
      icon: 'palette',
      isModifier: true,
    });
  }

  const totalDays = factors.reduce((sum, f) => sum + f.days, 0);
  const earliestDateIso = addWorkingDays(STUDIO_ANCHOR_ISO, totalDays);

  return {
    baseDays,
    totalDays,
    factors,
    earliestDateIso,
  };
}

export const INITIAL_REQUESTS: SubmittedRequest[] = [
  {
    id: '#CS-2026-079',
    projectTitle: 'Senja Di Kuala Lumpur — Season 2 Promo',
    departmentLine: 'Drama & Programming · On-Air Promo',
    requesterName: STAFF_PROFILE.name,
    requesterEmail: STAFF_PROFILE.email,
    units: ['oap_radio', 'audio'],
    unitLabels: ['OAP & Radio Ad', 'Audio'],
    deliveryDateIso: '2026-12-18',
    deliveryDateFormatted: '18 Dec 2026',
    totalWorkingDays: 7,
    baseSlaDays: 5,
    status: 'In Production',
    submittedAtLabel: '08 Dec 2026',
    draftSnapshot: {
      ...createEmptyDraft(),
      selectedUnits: ['oap_radio', 'audio'],
      projectTitle: 'Senja Di Kuala Lumpur — Season 2 Promo',
      synopsis: 'Season 2 primetime romantic drama launch campaign.',
      shootingInvolved: 'No',
      kvAvailability: 'Ready',
      selectedDeliveryDateIso: '2026-12-18',
    },
  },
  {
    id: '#CS-2026-074',
    projectTitle: 'Anugerah Skrin 2026 — Red Carpet Stage & Key Art',
    departmentLine: 'Special Events · Live Broadcast',
    requesterName: STAFF_PROFILE.name,
    requesterEmail: STAFF_PROFILE.email,
    units: ['set_design', 'graphic_design'],
    unitLabels: ['Set Design', 'Graphic Design'],
    deliveryDateIso: '2026-12-04',
    deliveryDateFormatted: '04 Dec 2026',
    totalWorkingDays: 12,
    baseSlaDays: 7,
    status: 'In Production',
    submittedAtLabel: '18 Nov 2026',
    draftSnapshot: {
      ...createEmptyDraft(),
      selectedUnits: ['set_design', 'graphic_design'],
      projectTitle: 'Anugerah Skrin 2026 — Red Carpet Stage & Key Art',
      synopsis: 'Annual broadcast awards gala red carpet staging and main broadcast key art.',
      shootingInvolved: 'Yes',
      kvAvailability: 'Ready',
      selectedDeliveryDateIso: '2026-12-04',
    },
  },
  {
    id: '#CS-2026-071',
    projectTitle: 'Kopi & Skrip — Morning Talkshow Rebrand',
    departmentLine: 'Lifestyle & Talkshow · Studio Refresh',
    requesterName: STAFF_PROFILE.name,
    requesterEmail: STAFF_PROFILE.email,
    units: ['graphic_design', 'audio'],
    unitLabels: ['Graphic Design', 'Audio'],
    deliveryDateIso: '2027-01-22',
    deliveryDateFormatted: '22 Jan 2027',
    totalWorkingDays: 5,
    baseSlaDays: 3,
    status: 'Submitted',
    submittedAtLabel: '12 Dec 2026',
    draftSnapshot: {
      ...createEmptyDraft(),
      selectedUnits: ['graphic_design', 'audio'],
      projectTitle: 'Kopi & Skrip — Morning Talkshow Rebrand',
      synopsis: 'Morning talkshow visual identity refresh and acoustic theme sting.',
      shootingInvolved: 'No',
      kvAvailability: 'Not Available',
      selectedDeliveryDateIso: '2027-01-22',
    },
  },
  {
    id: '#CS-2026-068',
    projectTitle: 'Wira Kota — Telemovie Teaser & Radio Spot',
    departmentLine: 'Drama & Programming · Weekend Special',
    requesterName: STAFF_PROFILE.name,
    requesterEmail: STAFF_PROFILE.email,
    units: ['oap_radio'],
    unitLabels: ['OAP & Radio Ad'],
    deliveryDateIso: '2026-11-29',
    deliveryDateFormatted: '29 Nov 2026',
    totalWorkingDays: 8,
    baseSlaDays: 5,
    status: 'In Production',
    submittedAtLabel: '15 Nov 2026',
    draftSnapshot: {
      ...createEmptyDraft(),
      selectedUnits: ['oap_radio'],
      projectTitle: 'Wira Kota — Telemovie Teaser & Radio Spot',
      synopsis: 'Weekend action telemovie broadcast trailer and commuter radio cutdown.',
      shootingInvolved: 'No',
      kvAvailability: 'Ready',
      selectedDeliveryDateIso: '2026-11-29',
    },
  },
];
