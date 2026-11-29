import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  Recycle,
  ShieldAlert,
} from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import { DisposalRecord } from '../../types/lifedose';
import { formatDisplayDate, getDaysUntilExpiry } from '../../utils/expiry';

const DISPOSAL_PROTOCOLS = [
  {
    form: 'Solid Tablets & Capsules',
    rule: 'Keep in sealed blister/bottle; strip patient labels; deposit in locked pharmaceutical take-back bin. Never flush.',
    stream: 'Reverse Distributor Take-Back',
  },
  {
    form: 'Vials, Syringes & Biologics',
    rule: 'Segregate sharps into puncture-resistant biohazard containers; route via licensed medical waste incinerator.',
    stream: 'Incineration (EPA Approved)',
  },
  {
    form: 'Oral Liquids & Suspensions',
    rule: 'Absorb residual liquid using inert charcoal/polymer pack inside sealed secondary containment before manifest pickup.',
    stream: 'Pharmaceutical Containment Bin',
  },
  {
    form: 'Pressurized Inhalers (HFA)',
    rule: 'Do not puncture or incinerate canisters directly; utilize specialized aerosol recovery containers.',
    stream: 'Reverse Distributor Take-Back',
  },
];

const TAKEBACK_KIOSKS = [
  {
    name: 'UCSF ParnassusRx Take-Back Vault',
    address: '505 Parnassus Ave, Lobby L1',
    hours: 'Mon–Sat · 08:00 – 19:00',
    accepts: 'Tablets, liquids, non-controlled',
  },
  {
    name: 'SF Dept. of Environment MedDrop',
    address: '1390 Market St, Suite 120',
    hours: 'Daily · 24/7 Secure Kiosk',
    accepts: 'Blister packs, inhalers, pens',
  },
  {
    name: 'BaySafe Sterile Waste Depot',
    address: '2140 Cesar Chavez St, Dock 4',
    hours: 'Mon–Fri · 07:00 – 16:30',
    accepts: 'Sharps, vaccines, IV vials',
  },
];

export const DisposalView: React.FC = () => {
  const { medicines, disposalRecords, disposeMedicine } = useLifeDose();
  const [selectedMethod, setSelectedMethod] = useState<DisposalRecord['method']>(
    'Reverse Distributor Take-Back'
  );

  const expiredMedicines = medicines.filter(
    (m) => getDaysUntilExpiry(m.expiryDate) < 0
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-[#28223A]">
          Safe Medicine Disposal
        </h2>
        <p className="text-xs sm:text-sm text-[#5B536E]">
          WHO &amp; EPA compliant quarantine disposal workflows, dosage-form protocols,
          and certified take-back locations
        </p>
      </div>

      {/* Expired Quarantine Queue */}
      <section className="bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-red-50 text-[#B91C1C] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
                Expired Quarantine Queue ({expiredMedicines.length})
              </h3>
              <p className="text-xs text-[#5B536E]">
                Select disposal stream and certify removal from active pharmacy shelves
              </p>
            </div>
          </div>

          <select
            value={selectedMethod}
            onChange={(e) =>
              setSelectedMethod(e.target.value as DisposalRecord['method'])
            }
            aria-label="Default disposal method"
            className="min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF] text-xs font-semibold text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30"
          >
            <option value="Reverse Distributor Take-Back">
              Reverse Distributor Take-Back
            </option>
            <option value="Incineration (EPA Approved)">
              Incineration (EPA Approved)
            </option>
            <option value="Pharmaceutical Containment Bin">
              Pharmaceutical Containment Bin
            </option>
          </select>
        </div>

        {expiredMedicines.length === 0 ? (
          <div className="p-6 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5]/70 flex items-center gap-3 text-xs sm:text-sm text-[#15803D] font-medium">
            <CheckCircle2 className="w-5 h-5 shrink-0" />
            <span>
              Quarantine clear — no expired medicine batches are currently awaiting
              disposal.
            </span>
          </div>
        ) : (
          <div className="divide-y divide-[#DCD1F5]/60">
            {expiredMedicines.map((med) => (
              <div
                key={med.id}
                className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[#28223A]">
                    {med.name}{' '}
                    <span className="font-normal text-[#5B536E]">
                      {med.strength}
                    </span>
                  </p>
                  <p className="text-xs text-[#5B536E]">
                    Batch{' '}
                    <span className="font-mono text-[#59418C]">
                      {med.batchNumber}
                    </span>{' '}
                    · {med.quantity} {med.unitLabel} · Expired{' '}
                    {formatDisplayDate(med.expiryDate)} ({med.dosageForm})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => disposeMedicine(med, selectedMethod)}
                  className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl bg-[#B91C1C] hover:bg-red-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Recycle className="w-4 h-4" />
                  <span>Certify Disposal</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Disposal Protocols & Certified Take-Back Locations */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6 space-y-4">
          <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
            Dosage-Form Disposal Guidelines
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {DISPOSAL_PROTOCOLS.map((proto) => (
              <div
                key={proto.form}
                className="p-4 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5]/70 space-y-1.5"
              >
                <p className="text-xs font-bold text-[#59418C]">{proto.form}</p>
                <p className="text-xs text-[#28223A] leading-relaxed">
                  {proto.rule}
                </p>
                <p className="text-[11px] font-medium text-[#5B536E] pt-1">
                  Stream: {proto.stream}
                </p>
              </div>
            ))}
          </div>
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-2.5 text-xs text-[#92400E]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Never flush antibiotics, hormones, or cytotoxics down municipal
              drains. Always log a witness code prior to reverse-distributor pickup.
            </span>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6 space-y-4">
          <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
            Certified Take-Back Kiosks
          </h3>
          <div className="divide-y divide-[#DCD1F5]/60">
            {TAKEBACK_KIOSKS.map((kiosk) => (
              <div key={kiosk.name} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <p className="text-sm font-bold text-[#28223A]">{kiosk.name}</p>
                <p className="text-xs text-[#5B536E] inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#8B72C7] shrink-0" />
                  <span>{kiosk.address}</span>
                </p>
                <p className="text-xs text-[#5B536E]">
                  {kiosk.hours} · Accepts: {kiosk.accepts}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Disposal Manifest History */}
      <section className="bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
            Certified Disposal Manifest
          </h3>
          <span className="text-xs font-mono text-[#5B536E] tabular-nums">
            {disposalRecords.length} records
          </span>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {disposalRecords.map((rec) => (
            <div
              key={rec.id}
              className="p-3.5 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5]/70 space-y-1"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono font-semibold text-[#59418C]">
                  {rec.complianceCode}
                </span>
                <span className="text-[#5B536E]">
                  {formatDisplayDate(rec.disposedAt)}
                </span>
              </div>
              <p className="text-sm font-bold text-[#28223A]">
                {rec.medicineName}
              </p>
              <p className="text-xs text-[#5B536E]">
                {rec.quantityDisposed} {rec.unitLabel} · {rec.method}
              </p>
              <p className="text-[11px] text-[#5B536E]">
                Witness: {rec.facilityWitness}
              </p>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DCD1F5] text-xs font-semibold text-[#5B536E]">
                <th className="py-2.5 pr-4">Compliance ID</th>
                <th className="py-2.5 px-4">Medicine &amp; Batch</th>
                <th className="py-2.5 px-4 text-right">Qty</th>
                <th className="py-2.5 px-4">Method</th>
                <th className="py-2.5 px-4">Witness</th>
                <th className="py-2.5 pl-4 text-right">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCD1F5]/60">
              {disposalRecords.map((rec) => (
                <tr key={rec.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#59418C]">
                    {rec.complianceCode}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-[#28223A]">
                      {rec.medicineName}
                    </span>{' '}
                    <span className="text-xs font-mono text-[#5B536E]">
                      ({rec.batchNumber})
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-mono tabular-nums">
                    {rec.quantityDisposed} {rec.unitLabel}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#28223A]">
                    {rec.method}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#5B536E]">
                    {rec.facilityWitness}
                  </td>
                  <td className="py-3 pl-4 text-right font-mono text-xs text-[#5B536E] tabular-nums">
                    {formatDisplayDate(rec.disposedAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
