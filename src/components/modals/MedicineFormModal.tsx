import React, { useEffect, useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import {
  DosageForm,
  MedicineCategory,
  StorageRequirement,
} from '../../types/lifedose';
import { addDaysFromToday } from '../../utils/expiry';

const CATEGORIES: MedicineCategory[] = [
  'Antibiotics',
  'Cardiovascular',
  'Analgesics',
  'Endocrinology',
  'Respiratory',
  'Vaccines & Biologics',
  'Pediatrics',
  'Emergency Care',
];

const DOSAGE_FORMS: DosageForm[] = [
  'Tablets',
  'Capsules',
  'Vials / Injectables',
  'Oral Suspension',
  'Inhaler',
  'Pre-filled Pens',
];

const STORAGE_OPTIONS: StorageRequirement[] = [
  'Room Temp (15–25°C)',
  'Refrigerated (2–8°C)',
  'Controlled / Locked',
];

export const MedicineFormModal: React.FC = () => {
  const {
    isMedicineModalOpen,
    editingMedicine,
    closeMedicineModal,
    addMedicine,
    updateMedicine,
    deleteMedicine,
  } = useLifeDose();

  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [category, setCategory] = useState<MedicineCategory>('Antibiotics');
  const [dosageForm, setDosageForm] = useState<DosageForm>('Tablets');
  const [strength, setStrength] = useState('');
  const [quantity, setQuantity] = useState('50');
  const [unitLabel, setUnitLabel] = useState('packs');
  const [unitValueUsd, setUnitValueUsd] = useState('15');
  const [expiryDate, setExpiryDate] = useState(addDaysFromToday(90));
  const [storage, setStorage] = useState<StorageRequirement>('Room Temp (15–25°C)');
  const [location, setLocation] = useState('Bay A · Shelf 01');
  const [donatable, setDonatable] = useState(true);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!isMedicineModalOpen) return;
    setError('');
    setConfirmDelete(false);
    if (editingMedicine) {
      setName(editingMedicine.name);
      setGenericName(editingMedicine.genericName);
      setBatchNumber(editingMedicine.batchNumber);
      setManufacturer(editingMedicine.manufacturer);
      setCategory(editingMedicine.category);
      setDosageForm(editingMedicine.dosageForm);
      setStrength(editingMedicine.strength);
      setQuantity(String(editingMedicine.quantity));
      setUnitLabel(editingMedicine.unitLabel);
      setUnitValueUsd(String(editingMedicine.unitValueUsd));
      setExpiryDate(editingMedicine.expiryDate);
      setStorage(editingMedicine.storage);
      setLocation(editingMedicine.location);
      setDonatable(editingMedicine.donatable);
      setNotes(editingMedicine.notes || '');
    } else {
      setName('');
      setGenericName('');
      setBatchNumber(`LD-${Math.floor(1000 + Math.random() * 9000)}`);
      setManufacturer('');
      setCategory('Antibiotics');
      setDosageForm('Tablets');
      setStrength('500 mg');
      setQuantity('60');
      setUnitLabel('packs');
      setUnitValueUsd('14');
      setExpiryDate(addDaysFromToday(45));
      setStorage('Room Temp (15–25°C)');
      setLocation('Bay A · Shelf 02');
      setDonatable(true);
      setNotes('');
    }
  }, [isMedicineModalOpen, editingMedicine]);

  if (!isMedicineModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !batchNumber.trim() || !expiryDate) {
      setError('Please enter a medicine name, batch number, and expiry date.');
      return;
    }
    const parsedQty = Math.max(1, Number(quantity) || 1);
    const parsedVal = Math.max(1, Number(unitValueUsd) || 1);

    const payload = {
      name: name.trim(),
      genericName: genericName.trim() || name.trim(),
      batchNumber: batchNumber.trim().toUpperCase(),
      manufacturer: manufacturer.trim() || 'Verified Supplier',
      category,
      dosageForm,
      strength: strength.trim() || 'Standard',
      quantity: parsedQty,
      unitLabel: unitLabel.trim() || 'units',
      unitValueUsd: parsedVal,
      expiryDate,
      storage,
      location: location.trim() || 'Main Vault',
      donatable,
      notes: notes.trim() || undefined,
    };

    if (editingMedicine) {
      updateMedicine(editingMedicine.id, payload);
    } else {
      addMedicine(payload);
    }
    closeMedicineModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#28223A]/45 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="medicine-modal-title"
    >
      <div className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-[#DCD1F5] shadow-xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#DCD1F5]" />
        </div>

        <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-[#DCD1F5]/70 flex items-center justify-between gap-3">
          <div>
            <h2
              id="medicine-modal-title"
              className="text-base sm:text-lg font-display font-bold text-[#28223A]"
            >
              {editingMedicine ? 'Edit Medicine Batch' : 'Add Medicine Batch'}
            </h2>
            <p className="text-xs text-[#5B536E]">
              {editingMedicine
                ? 'Updates sync immediately with expiry alerts and stock charts.'
                : 'Log stock details for automated expiry tracking and donation matching.'}
            </p>
          </div>
          <button
            type="button"
            onClick={closeMedicineModal}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5B536E] hover:bg-[#FAF8FF] hover:text-[#28223A] transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-[#B91C1C]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Medicine Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Amoxicillin Trihydrate"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Generic Name
              </label>
              <input
                type="text"
                value={genericName}
                onChange={(e) => setGenericName(e.target.value)}
                placeholder="e.g., Amoxicillin"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Batch Number *
              </label>
              <input
                type="text"
                value={batchNumber}
                onChange={(e) => setBatchNumber(e.target.value)}
                placeholder="e.g., AMX-2604A"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 font-mono text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MedicineCategory)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Dosage Form
              </label>
              <select
                value={dosageForm}
                onChange={(e) => setDosageForm(e.target.value as DosageForm)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              >
                {DOSAGE_FORMS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Strength
              </label>
              <input
                type="text"
                value={strength}
                onChange={(e) => setStrength(e.target.value)}
                placeholder="500 mg"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Expiry Date *
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 font-mono text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                  Quantity
                </label>
                <input
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 font-mono text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                  Unit Type
                </label>
                <input
                  type="text"
                  value={unitLabel}
                  onChange={(e) => setUnitLabel(e.target.value)}
                  placeholder="packs"
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Unit Value (USD)
              </label>
              <input
                type="number"
                min={1}
                value={unitValueUsd}
                onChange={(e) => setUnitValueUsd(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 font-mono text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Storage Condition
              </label>
              <select
                value={storage}
                onChange={(e) => setStorage(e.target.value as StorageRequirement)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              >
                {STORAGE_OPTIONS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Shelf / Vault Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Bay A · Shelf 03"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              />
            </div>
          </div>

          <label className="flex items-center gap-3 p-3 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5]/70 cursor-pointer min-h-[44px]">
            <input
              type="checkbox"
              checked={donatable}
              onChange={(e) => setDonatable(e.target.checked)}
              className="w-4 h-4 accent-[#59418C] rounded"
            />
            <span className="text-xs sm:text-sm font-medium text-[#28223A]">
              Eligible for NGO &amp; community pharmacy donation
            </span>
          </label>

          <div>
            <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
              Pharmacist Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Packaging seal condition, cold-chain notes..."
              className="w-full p-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
            />
          </div>

          <div className="pt-2 pb-1 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 border-t border-[#DCD1F5]/70">
            {editingMedicine ? (
              confirmDelete ? (
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    type="button"
                    onClick={() => {
                      deleteMedicine(editingMedicine.id);
                      closeMedicineModal();
                    }}
                    className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl bg-[#B91C1C] text-white text-sm font-semibold hover:bg-red-800 transition-colors cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] text-sm font-medium text-[#5B536E] cursor-pointer"
                  >
                    Keep
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl border border-red-200 text-[#B91C1C] hover:bg-red-50 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete Batch
                </button>
              )
            ) : (
              <div className="hidden sm:block" />
            )}

            <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto">
              <button
                type="button"
                onClick={closeMedicineModal}
                className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl border border-[#DCD1F5] text-sm font-semibold text-[#5B536E] hover:bg-[#FAF8FF] transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-[#59418C] text-white text-sm font-semibold hover:bg-[#493475] transition-colors cursor-pointer"
              >
                {editingMedicine ? 'Save Changes' : 'Add to Inventory'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
