import React, { useState } from 'react';
import {
  Building2,
  HeartHandshake,
  Mail,
  MapPin,
  Search,
  Snowflake,
} from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import { PartnerType } from '../../types/lifedose';

export const PartnersView: React.FC = () => {
  const { partners, openDonationModal } = useLifeDose();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | PartnerType>('All');

  const filtered = partners.filter((p) => {
    const matchesSearch =
      !search.trim() ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.city.toLowerCase().includes(search.toLowerCase()) ||
      p.priorityNeeds.some((n) =>
        n.toLowerCase().includes(search.toLowerCase())
      );
    const matchesType = typeFilter === 'All' || p.type === typeFilter;
    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-[#28223A]">
          NGO &amp; Pharmacy Coordination
        </h2>
        <p className="text-xs sm:text-sm text-[#5B536E]">
          Verified regional clinics, relief pharmacies, and cold-chain transfer partners
        </p>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-[#DCD1F5] p-4 flex flex-col md:flex-row gap-3">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-[#8B72C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search partner, city, or medicine need..."
            aria-label="Search NGOs and pharmacies"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(['All', 'NGO Clinic', 'Community Pharmacy', 'Relief Network'] as const).map(
            (type) => (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(type)}
                className={`min-h-[44px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  typeFilter === type
                    ? 'bg-[#59418C] text-white'
                    : 'bg-[#FAF8FF] text-[#5B536E] hover:text-[#28223A]'
                }`}
              >
                {type}
              </button>
            )
          )}
        </div>
      </div>

      {/* Partner Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((partner) => (
          <article
            key={partner.id}
            className="bg-white rounded-2xl border border-[#DCD1F5] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#DCD1F5]/60 text-[#59418C] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-display font-bold text-[#28223A]">
                      {partner.name}
                    </h3>
                    <p className="text-xs text-[#5B536E] mt-0.5">
                      {partner.type} · Verified since {partner.verifiedSince}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-[#59418C] tabular-nums shrink-0">
                  {partner.distanceKm} km
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5B536E]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#8B72C7]" />
                  {partner.city}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <Snowflake className="w-3.5 h-3.5 text-[#8B72C7]" />
                  {partner.coldChainCapable
                    ? 'Cold-chain certified'
                    : 'Ambient storage only'}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5]/60 space-y-1">
                <span className="text-[11px] font-semibold text-[#59418C] block">
                  Priority Formulary Needs
                </span>
                <p className="text-xs text-[#28223A] font-medium">
                  {partner.priorityNeeds.join(' · ')}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-[#5B536E] pt-1">
                <span>
                  Lead: <strong className="text-[#28223A]">{partner.contactPerson}</strong>
                </span>
                <span className="font-mono tabular-nums">
                  {partner.totalUnitsReceived.toLocaleString()} units received
                </span>
              </div>
            </div>

            <div className="pt-3 border-t border-[#DCD1F5]/70 flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => openDonationModal({ partnerId: partner.id })}
                className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#59418C] hover:bg-[#493475] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>Coordinate Donation</span>
              </button>
              <a
                href={`mailto:${partner.contactEmail}?subject=LifeDose%20Surplus%20Medicine%20Transfer`}
                className="min-h-[44px] px-4 rounded-xl border border-[#DCD1F5] hover:bg-[#FAF8FF] text-xs font-semibold text-[#28223A] inline-flex items-center justify-center gap-1.5"
              >
                <Mail className="w-4 h-4 text-[#59418C]" />
                <span>Email Intake</span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
