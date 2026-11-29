import React from 'react';
import {
  Activity,
  Building2,
  ClipboardCheck,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';

const FACILITY_DEPARTMENTS = [
  {
    name: 'Inpatient Central Pharmacy',
    lead: 'Dr. Sarah Jenkins, PharmD',
    compliance: '99.4%',
    activeBatches: 8,
  },
  {
    name: 'Cold-Chain & Biologics Vault',
    lead: 'M. Alvarez, QA Tech',
    compliance: '100%',
    activeBatches: 2,
  },
  {
    name: 'Emergency & Urgent Formulary',
    lead: 'K. Patel, RPh',
    compliance: '98.1%',
    activeBatches: 2,
  },
];

export const AdminView: React.FC = () => {
  const { medicines, donations, partners, disposalRecords, auditLog } =
    useLifeDose();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-[#28223A]">
          Admin Overview &amp; Compliance
        </h2>
        <p className="text-xs sm:text-sm text-[#5B536E]">
          Facility governance, partner accreditation status, and live stewardship
          audit ledger
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B536E]">
            <span>Audit Events</span>
            <Activity className="w-4 h-4 text-[#59418C]" />
          </div>
          <p className="text-2xl font-display font-bold text-[#28223A] tabular-nums mt-2">
            {auditLog.length}
          </p>
          <p className="text-[11px] text-[#5B536E] mt-1">Session activity</p>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B536E]">
            <span>Verified Partners</span>
            <Building2 className="w-4 h-4 text-[#59418C]" />
          </div>
          <p className="text-2xl font-display font-bold text-[#28223A] tabular-nums mt-2">
            {partners.length}
          </p>
          <p className="text-[11px] text-[#15803D] font-medium mt-1">
            100% credentialed
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B536E]">
            <span>Manifests Logged</span>
            <ClipboardCheck className="w-4 h-4 text-[#59418C]" />
          </div>
          <p className="text-2xl font-display font-bold text-[#28223A] tabular-nums mt-2">
            {donations.length + disposalRecords.length}
          </p>
          <p className="text-[11px] text-[#5B536E] mt-1">
            Donations &amp; disposals
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B536E]">
            <span>Batch Coverage</span>
            <ShieldCheck className="w-4 h-4 text-[#15803D]" />
          </div>
          <p className="text-2xl font-display font-bold text-[#28223A] tabular-nums mt-2">
            {medicines.length}
          </p>
          <p className="text-[11px] text-[#5B536E] mt-1">Lot-level tracking</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department Governance */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#59418C]" />
            <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
              Department Stewardship
            </h3>
          </div>
          <div className="divide-y divide-[#DCD1F5]/60">
            {FACILITY_DEPARTMENTS.map((dept) => (
              <div key={dept.name} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[#28223A]">{dept.name}</p>
                  <span className="font-mono text-xs font-semibold text-[#15803D] tabular-nums">
                    {dept.compliance} compliant
                  </span>
                </div>
                <p className="text-xs text-[#5B536E]">
                  Lead: {dept.lead} · {dept.activeBatches} monitored lots
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Live Audit Activity Log */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
                Live Stewardship Audit Log
              </h3>
              <p className="text-xs text-[#5B536E]">
                Updates automatically as you add, edit, donate, or dispose batches
              </p>
            </div>
          </div>

          <div className="divide-y divide-[#DCD1F5]/60 max-h-96 overflow-y-auto pr-1">
            {auditLog.map((ev) => (
              <div
                key={ev.id}
                className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5"
              >
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-semibold text-[#28223A]">
                    {ev.action}
                  </p>
                  <p className="text-xs text-[#5B536E] truncate">{ev.target}</p>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <span className="text-[11px] font-semibold text-[#59418C] block">
                    {ev.category} · {ev.actor}
                  </span>
                  <span className="text-[11px] font-mono text-[#5B536E]">
                    {ev.timestamp}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
