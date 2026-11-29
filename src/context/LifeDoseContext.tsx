import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  AlertSettings,
  AuditEvent,
  DisposalRecord,
  DonationRequest,
  DonationStatus,
  Medicine,
  NavSection,
  PartnerOrganization,
  UserProfile,
} from '../types/lifedose';
import {
  createInitialAuditLog,
  createInitialDisposals,
  createInitialDonations,
  createInitialMedicines,
  INITIAL_ALERT_SETTINGS,
  INITIAL_PARTNERS,
  INITIAL_USER_PROFILE,
} from '../data/seedData';
import { getDaysUntilExpiry, getExpiryStatus, toIsoDate } from '../utils/expiry';

export interface AlertItem {
  medicine: Medicine;
  daysLeft: number;
  status: 'expired' | 'critical' | 'warning';
  acknowledged: boolean;
}

interface DonationModalTarget {
  medicineId?: string;
  partnerId?: string;
}

interface LifeDoseContextValue {
  activeSection: NavSection;
  setActiveSection: (section: NavSection) => void;
  medicines: Medicine[];
  donations: DonationRequest[];
  partners: PartnerOrganization[];
  disposalRecords: DisposalRecord[];
  auditLog: AuditEvent[];
  settings: AlertSettings;
  profile: UserProfile;
  alertItems: AlertItem[];
  unreadAlertsCount: number;
  // Medicine CRUD
  addMedicine: (med: Omit<Medicine, 'id'>) => void;
  updateMedicine: (id: string, updates: Omit<Medicine, 'id'>) => void;
  deleteMedicine: (id: string) => void;
  disposeMedicine: (
    medicine: Medicine,
    method: DisposalRecord['method']
  ) => void;
  // Donations
  createDonationRequest: (input: {
    medicineId: string;
    partnerId: string;
    quantity: number;
    pickupWindow: string;
    notes?: string;
  }) => void;
  updateDonationStatus: (donationId: string, nextStatus: DonationStatus) => void;
  // Alerts
  acknowledgeAlert: (medicineId: string) => void;
  acknowledgeAllAlerts: () => void;
  // Settings & Profile
  updateSettings: (updates: Partial<AlertSettings>) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  resetDemoData: () => void;
  // Modals
  isMedicineModalOpen: boolean;
  editingMedicine: Medicine | null;
  openAddMedicineModal: () => void;
  openEditMedicineModal: (medicine: Medicine) => void;
  closeMedicineModal: () => void;
  donationModalTarget: DonationModalTarget | null;
  openDonationModal: (target?: DonationModalTarget) => void;
  closeDonationModal: () => void;
  // Toast
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const LifeDoseContext = createContext<LifeDoseContextValue | null>(null);

export const LifeDoseProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [medicines, setMedicines] = useState<Medicine[]>(createInitialMedicines);
  const [donations, setDonations] = useState<DonationRequest[]>(createInitialDonations);
  const [partners, setPartners] = useState<PartnerOrganization[]>(INITIAL_PARTNERS);
  const [disposalRecords, setDisposalRecords] = useState<DisposalRecord[]>(
    createInitialDisposals
  );
  const [auditLog, setAuditLog] = useState<AuditEvent[]>(createInitialAuditLog);
  const [settings, setSettings] = useState<AlertSettings>(INITIAL_ALERT_SETTINGS);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_USER_PROFILE);
  const [acknowledgedIds, setAcknowledgedIds] = useState<string[]>([]);

  const [isMedicineModalOpen, setIsMedicineModalOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [donationModalTarget, setDonationModalTarget] =
    useState<DonationModalTarget | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const logAudit = (
    action: string,
    target: string,
    category: AuditEvent['category']
  ) => {
    const newEvent: AuditEvent = {
      id: `aud-${Date.now()}`,
      timestamp: 'Just now',
      actor: profile.fullName.split(',')[0],
      action,
      target,
      category,
    };
    setAuditLog((prev) => [newEvent, ...prev]);
  };

  const alertItems = useMemo<AlertItem[]>(() => {
    return medicines
      .map((medicine) => {
        const daysLeft = getDaysUntilExpiry(medicine.expiryDate);
        const status = getExpiryStatus(medicine.expiryDate, settings);
        return {
          medicine,
          daysLeft,
          status,
          acknowledged: acknowledgedIds.includes(medicine.id),
        };
      })
      .filter(
        (item): item is AlertItem =>
          item.status === 'expired' ||
          item.status === 'critical' ||
          item.status === 'warning'
      )
      .sort((a, b) => a.daysLeft - b.daysLeft);
  }, [medicines, settings, acknowledgedIds]);

  const unreadAlertsCount = useMemo(
    () => alertItems.filter((a) => !a.acknowledged).length,
    [alertItems]
  );

  const addMedicine = (med: Omit<Medicine, 'id'>) => {
    const newMed: Medicine = {
      ...med,
      id: `med-${Date.now()}`,
    };
    setMedicines((prev) => [newMed, ...prev]);
    logAudit('Added medicine batch', `${newMed.name} (${newMed.batchNumber})`, 'Inventory');
    showToast(`Added ${newMed.name} to inventory.`);
  };

  const updateMedicine = (id: string, updates: Omit<Medicine, 'id'>) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...updates, id } : m))
    );
    logAudit('Updated batch details', `${updates.name} (${updates.batchNumber})`, 'Inventory');
    showToast(`Updated ${updates.name}.`);
  };

  const deleteMedicine = (id: string) => {
    const target = medicines.find((m) => m.id === id);
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    if (target) {
      logAudit('Removed batch from inventory', `${target.name} (${target.batchNumber})`, 'Inventory');
      showToast(`Removed ${target.name} from inventory.`);
    }
  };

  const disposeMedicine = (
    medicine: Medicine,
    method: DisposalRecord['method']
  ) => {
    const record: DisposalRecord = {
      id: `disp-${Date.now()}`,
      medicineName: `${medicine.name} ${medicine.strength}`,
      batchNumber: medicine.batchNumber,
      dosageForm: medicine.dosageForm,
      quantityDisposed: medicine.quantity,
      unitLabel: medicine.unitLabel,
      method,
      disposedAt: toIsoDate(new Date()),
      facilityWitness: profile.fullName,
      complianceCode: `RX-${Math.floor(1000 + Math.random() * 9000)}`,
    };
    setDisposalRecords((prev) => [record, ...prev]);
    setMedicines((prev) => prev.filter((m) => m.id !== medicine.id));
    logAudit(
      `Logged safe disposal (${method})`,
      `${medicine.name} · ${medicine.quantity} ${medicine.unitLabel}`,
      'Disposal'
    );
    showToast(`Logged compliant disposal for ${medicine.name}.`);
  };

  const createDonationRequest: LifeDoseContextValue['createDonationRequest'] = ({
    medicineId,
    partnerId,
    quantity,
    pickupWindow,
    notes,
  }) => {
    const med = medicines.find((m) => m.id === medicineId);
    const partner = partners.find((p) => p.id === partnerId);
    if (!med || !partner) return;

    const qty = Math.min(Math.max(1, quantity), med.quantity);
    const newDonation: DonationRequest = {
      id: `don-${Date.now()}`,
      medicineId: med.id,
      medicineName: `${med.name} ${med.strength}`,
      batchNumber: med.batchNumber,
      quantityDonated: qty,
      unitLabel: med.unitLabel,
      estimatedValueUsd: qty * med.unitValueUsd,
      partnerId: partner.id,
      partnerName: partner.name,
      status: 'Pending Review',
      requestedAt: toIsoDate(new Date()),
      pickupWindow,
      coldChainRequired: med.storage === 'Refrigerated (2–8°C)',
      notes,
    };

    setDonations((prev) => [newDonation, ...prev]);
    setMedicines((prev) =>
      prev
        .map((m) =>
          m.id === med.id ? { ...m, quantity: Math.max(0, m.quantity - qty) } : m
        )
        .filter((m) => m.quantity > 0)
    );
    setPartners((prev) =>
      prev.map((p) =>
        p.id === partner.id
          ? { ...p, activeRequestsCount: p.activeRequestsCount + 1 }
          : p
      )
    );
    logAudit(
      'Created donation pledge',
      `${med.name} (${qty} ${med.unitLabel}) → ${partner.name}`,
      'Donation'
    );
    showToast(`Donation pledge sent to ${partner.name}.`);
  };

  const updateDonationStatus = (
    donationId: string,
    nextStatus: DonationStatus
  ) => {
    const target = donations.find((d) => d.id === donationId);
    if (!target) return;

    setDonations((prev) =>
      prev.map((d) =>
        d.id === donationId
          ? {
              ...d,
              status: nextStatus,
              pickupWindow:
                nextStatus === 'Delivered'
                  ? 'Delivered & signed'
                  : nextStatus === 'In Transit'
                  ? 'Courier en route'
                  : nextStatus === 'Cancelled'
                  ? 'Cancelled'
                  : d.pickupWindow,
            }
          : d
      )
    );

    if (nextStatus === 'Delivered') {
      setPartners((prev) =>
        prev.map((p) =>
          p.id === target.partnerId
            ? {
                ...p,
                totalUnitsReceived: p.totalUnitsReceived + target.quantityDonated,
                activeRequestsCount: Math.max(0, p.activeRequestsCount - 1),
              }
            : p
        )
      );
    }

    logAudit(
      `Donation marked ${nextStatus}`,
      `${target.medicineName} → ${target.partnerName}`,
      'Donation'
    );
    showToast(`Donation updated to ${nextStatus}.`);
  };

  const acknowledgeAlert = (medicineId: string) => {
    setAcknowledgedIds((prev) =>
      prev.includes(medicineId) ? prev : [...prev, medicineId]
    );
  };

  const acknowledgeAllAlerts = () => {
    setAcknowledgedIds(alertItems.map((a) => a.medicine.id));
    showToast('All active expiry alerts acknowledged.');
  };

  const updateSettings = (updates: Partial<AlertSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }));
    logAudit('Updated stewardship thresholds', 'Alert & Notification Rules', 'Settings');
    showToast('Alert thresholds updated.');
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...updates }));
    logAudit('Updated pharmacist profile', updates.facilityName || profile.facilityName, 'Settings');
    showToast('Profile settings saved.');
  };

  const resetDemoData = () => {
    setMedicines(createInitialMedicines());
    setDonations(createInitialDonations());
    setPartners(INITIAL_PARTNERS);
    setDisposalRecords(createInitialDisposals());
    setAuditLog(createInitialAuditLog());
    setSettings(INITIAL_ALERT_SETTINGS);
    setProfile(INITIAL_USER_PROFILE);
    setAcknowledgedIds([]);
    showToast('Demo data restored to initial state.');
  };

  return (
    <LifeDoseContext.Provider
      value={{
        activeSection,
        setActiveSection,
        medicines,
        donations,
        partners,
        disposalRecords,
        auditLog,
        settings,
        profile,
        alertItems,
        unreadAlertsCount,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        disposeMedicine,
        createDonationRequest,
        updateDonationStatus,
        acknowledgeAlert,
        acknowledgeAllAlerts,
        updateSettings,
        updateProfile,
        resetDemoData,
        isMedicineModalOpen,
        editingMedicine,
        openAddMedicineModal: () => {
          setEditingMedicine(null);
          setIsMedicineModalOpen(true);
        },
        openEditMedicineModal: (med) => {
          setEditingMedicine(med);
          setIsMedicineModalOpen(true);
        },
        closeMedicineModal: () => {
          setIsMedicineModalOpen(false);
          setEditingMedicine(null);
        },
        donationModalTarget,
        openDonationModal: (target = {}) => setDonationModalTarget(target),
        closeDonationModal: () => setDonationModalTarget(null),
        toastMessage,
        showToast,
      }}
    >
      {children}
    </LifeDoseContext.Provider>
  );
};

export function useLifeDose(): LifeDoseContextValue {
  const ctx = useContext(LifeDoseContext);
  if (!ctx) {
    throw new Error('useLifeDose must be used within LifeDoseProvider');
  }
  return ctx;
}
