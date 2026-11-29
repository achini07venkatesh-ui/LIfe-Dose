import React, { useEffect, useMemo, useState } from 'react';
import { HeartHandshake, X } from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import {
  formatCurrency,
  formatDisplayDate,
  getDaysUntilExpiry,
} from '../../utils/expiry';

export const DonationModal: React.FC = () => {
  const {
    donationModalTarget,
    closeDonationModal,
    medicines,
    partners,
    createDonationRequest,
  } = useLifeDose();

  const eligibleMedicines = useMemo(
    () =>
      medicines
        .filter((m) => m.donatable && getDaysUntilExpiry(m.expiryDate) >= 0 && m.quantity > 0)
        .sort((a, b) => getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate)),
    [medicines]
  );

  const [selectedMedId, setSelectedMedId] = useState('');
  const [selectedPartnerId, setSelectedPartnerId] = useState('');
  const [quantity, setQuantity] = useState('10');
  const [pickupWindow, setPickupWindow] = useState('Tomorrow, 10:00 – 14:00');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!donationModalTarget) return;
    const defaultMed =
      eligibleMedicines.find((m) => m.id === donationModalTarget.medicineId) ||
      eligibleMedicines[0];
    const defaultPartner =
      partners.find((p) => p.id === donationModalTarget.partnerId) || partners[0];

    setSelectedMedId(defaultMed?.id || '');
    setSelectedPartnerId(defaultPartner?.id || '');
    setQuantity(defaultMed ? String(Math.min(25, defaultMed.quantity)) : '10');
    setPickupWindow('Tomorrow, 10:00 – 14:00');
    setNotes('');
  }, [donationModalTarget, eligibleMedicines, partners]);

  if (!donationModalTarget) return null;

  const selectedMed = eligibleMedicines.find((m) => m.id === selectedMedId);
  const maxQty = selectedMed?.quantity || 1;
  const numericQty = Math.min(Math.max(1, Number(quantity) || 1), maxQty);
  const estimatedValue = selectedMed ? numericQty * selectedMed.unitValueUsd : 0;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMed || !selectedPartnerId) return;
    createDonationRequest({
      medicineId: selectedMed.id,
      partnerId: selectedPartnerId,
      quantity: numericQty,
      pickupWindow,
      notes: notes.trim() || undefined,
    });
    closeDonationModal();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#28223A]/45 backdrop-blur-xs sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="donation-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#DCD1F5] shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="sm:hidden pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#DCD1F5]" />
        </div>

        <div className="px-5 py-3.5 sm:px-6 sm:py-4 border-b border-[#DCD1F5]/70 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#DCD1F5]/60 text-[#59418C] flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="donation-modal-title"
                className="text-base sm:text-lg font-display font-bold text-[#28223A]"
              >
                Create Donation Pledge
              </h2>
              <p className="text-xs text-[#5B536E]">
                Route surplus stock to a verified clinic or pharmacy
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeDonationModal}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5B536E] hover:bg-[#FAF8FF] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {eligibleMedicines.length === 0 ? (
          <div className="p-6 text-center space-y-3">
            <p className="text-sm font-medium text-[#28223A]">
              No unexpired, donatable medicine batches are currently available.
            </p>
            <p className="text-xs text-[#5B536E]">
              Add eligible stock in Inventory or mark an existing batch as donatable.
            </p>
            <button
              type="button"
              onClick={closeDonationModal}
              className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-[#59418C] text-white text-sm font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Select Medicine Batch
              </label>
              <select
                value={selectedMedId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedMedId(nextId);
                  const found = eligibleMedicines.find((m) => m.id === nextId);
                  if (found) {
                    setQuantity(String(Math.min(25, found.quantity)));
                  }
                }}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              >
                {eligibleMedicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.quantity} {m.unitLabel} · Exp {formatDisplayDate(m.expiryDate)})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Recipient NGO or Community Pharmacy
              </label>
              <select
                value={selectedPartnerId}
                onChange={(e) => setSelectedPartnerId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              >
                {partners.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.type} · {p.distanceKm} km)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                  Quantity ({selectedMed?.unitLabel || 'units'}) · Max {maxQty}
                </label>
                <input
                  type="number"
                  min={1}
                  max={maxQty}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 font-mono text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                  Pickup / Courier Window
                </label>
                <select
                  value={pickupWindow}
                  onChange={(e) => setPickupWindow(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
                >
                  <option value="Same-day cold courier">Same-day courier</option>
                  <option value="Tomorrow, 10:00 – 14:00">Tomorrow, 10:00 – 14:00</option>
                  <option value="Within 48 hours · Dock B">Within 48 hours · Dock B</option>
                </select>
              </div>
            </div>

            {selectedMed && (
              <div className="p-3.5 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5]/70 flex items-center justify-between text-xs">
                <span className="text-[#5B536E]">
                  Batch {selectedMed.batchNumber} · {selectedMed.storage}
                </span>
                <span className="font-mono font-bold text-[#59418C] tabular-nums">
                  Est. Value {formatCurrency(estimatedValue)}
                </span>
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                Transfer Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Include dock instructions or temperature logger details..."
                className="w-full p-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 border-t border-[#DCD1F5]/70">
              <button
                type="button"
                onClick={closeDonationModal}
                className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl border border-[#DCD1F5] text-sm font-semibold text-[#5B536E] hover:bg-[#FAF8FF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-[#59418C] text-white text-sm font-semibold hover:bg-[#493475] transition-colors cursor-pointer"
              >
                Submit Donation Pledge
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
