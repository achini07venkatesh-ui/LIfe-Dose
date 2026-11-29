export type NavSection =
  | 'dashboard'
  | 'inventory'
  | 'alerts'
  | 'analytics'
  | 'donations'
  | 'partners'
  | 'disposal'
  | 'admin'
  | 'profile';

export type MedicineCategory =
  | 'Antibiotics'
  | 'Cardiovascular'
  | 'Analgesics'
  | 'Endocrinology'
  | 'Respiratory'
  | 'Vaccines & Biologics'
  | 'Pediatrics'
  | 'Emergency Care';

export type DosageForm =
  | 'Tablets'
  | 'Capsules'
  | 'Vials / Injectables'
  | 'Oral Suspension'
  | 'Inhaler'
  | 'Pre-filled Pens';

export type StorageRequirement =
  | 'Room Temp (15–25°C)'
  | 'Refrigerated (2–8°C)'
  | 'Controlled / Locked';

export type ExpiryStatus = 'healthy' | 'warning' | 'critical' | 'expired';

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  batchNumber: string;
  manufacturer: string;
  category: MedicineCategory;
  dosageForm: DosageForm;
  strength: string;
  quantity: number;
  unitLabel: string;
  unitValueUsd: number;
  expiryDate: string; // YYYY-MM-DD
  storage: StorageRequirement;
  location: string;
  donatable: boolean;
  notes?: string;
}

export type DonationStatus =
  | 'Pending Review'
  | 'Approved'
  | 'In Transit'
  | 'Delivered'
  | 'Cancelled';

export interface DonationRequest {
  id: string;
  medicineId: string;
  medicineName: string;
  batchNumber: string;
  quantityDonated: number;
  unitLabel: string;
  estimatedValueUsd: number;
  partnerId: string;
  partnerName: string;
  status: DonationStatus;
  requestedAt: string; // YYYY-MM-DD
  pickupWindow: string;
  coldChainRequired: boolean;
  notes?: string;
}

export type PartnerType = 'NGO Clinic' | 'Community Pharmacy' | 'Relief Network';

export interface PartnerOrganization {
  id: string;
  name: string;
  type: PartnerType;
  city: string;
  distanceKm: number;
  verifiedSince: string;
  coldChainCapable: boolean;
  priorityNeeds: MedicineCategory[];
  contactPerson: string;
  contactEmail: string;
  totalUnitsReceived: number;
  activeRequestsCount: number;
}

export interface DisposalRecord {
  id: string;
  medicineName: string;
  batchNumber: string;
  dosageForm: DosageForm;
  quantityDisposed: number;
  unitLabel: string;
  method: 'Incineration (EPA Approved)' | 'Reverse Distributor Take-Back' | 'Pharmaceutical Containment Bin';
  disposedAt: string;
  facilityWitness: string;
  complianceCode: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  target: string;
  category: 'Inventory' | 'Donation' | 'Disposal' | 'Settings';
}

export interface AlertSettings {
  criticalDays: number;
  warningDays: number;
  autoFlagDonatable: boolean;
  dailyDigestEmail: boolean;
  coldChainAlerts: boolean;
  ngoAutoMatch: boolean;
}

export interface UserProfile {
  fullName: string;
  role: string;
  licenseNumber: string;
  facilityName: string;
  department: string;
  email: string;
  phone: string;
  city: string;
  avatarUrl: string;
}
