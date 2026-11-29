import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Building2,
  HeartHandshake,
  Package,
  Plus,
  Recycle,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import {
  formatCurrency,
  formatDisplayDate,
  getDaysUntilExpiry,
  getExpiryStatus,
} from '../../utils/expiry';
import {
  DonationStatusIndicator,
  ExpiryStatusIndicator,
} from '../BrandMark';
import { ExpiryHorizonChart } from '../Charts';

export const DashboardView: React.FC = () => {
  const {
    medicines,
    donations,
    partners,
    alertItems,
    settings,
    profile,
    setActiveSection,
    openAddMedicineModal,
    openDonationModal,
  } = useLifeDose();

  const totalUnits = medicines.reduce((s, m) => s + m.quantity, 0);
  const totalValue = medicines.reduce(
    (s, m) => s + m.quantity * m.unitValueUsd,
    0
  );
  const criticalOrExpiredCount = alertItems.filter(
    (a) => a.status === 'critical' || a.status === 'expired'
  ).length;
  const donatedValue = donations
    .filter((d) => d.status !== 'Cancelled')
    .reduce((s, d) => s + d.estimatedValueUsd, 0);
  const donatedUnits = donations
    .filter((d) => d.status !== 'Cancelled')
    .reduce((s, d) => s + d.quantityDonated, 0);

  const urgentBatchItems = medicines
    .map((m) => ({
      med: m,
      days: getDaysUntilExpiry(m.expiryDate),
      status: getExpiryStatus(m.expiryDate, settings),
    }))
    .filter((item) => item.status !== 'healthy')
    .sort((a, b) => a.days - b.days)
    .slice(0, 4);

  const kpiCards = [
    {
      title: 'Tracked Inventory',
      value: `${totalUnits.toLocaleString()}`,
      subtitle: `${medicines.length} active batches · ${formatCurrency(totalValue)}`,
      Icon: Package,
      accent: 'text-[#59418C] bg-[#DCD1F5]/60',
      target: 'inventory' as const,
    },
    {
      title: 'Expiry Alerts',
      value: `${alertItems.length}`,
      subtitle: `${criticalOrExpiredCount} critical or expired batches`,
      Icon: AlertTriangle,
      accent: 'text-[#B91C1C] bg-red-50',
      target: 'alerts' as const,
    },
    {
      title: 'Units Donated',
      value: `${donatedUnits.toLocaleString()}`,
      subtitle: `${formatCurrency(donatedValue)} value diverted from waste`,
      Icon: HeartHandshake,
      accent: 'text-[#15803D] bg-emerald-50',
      target: 'donations' as const,
    },
    {
      title: 'Verified Partners',
      value: `${partners.length}`,
      subtitle: `${partners.filter((p) => p.coldChainCapable).length} cold-chain capable clinics`,
      Icon: Building2,
      accent: 'text-[#59418C] bg-[#DCD1F5]/60',
      target: 'partners' as const,
    },
  ];

  const mobileModuleLinks = [
    {
      id: 'analytics' as const,
      title: 'Analytics & Charts',
      desc: 'Expiry forecast & category mix',
      Icon: BarChart3,
    },
    {
      id: 'partners' as const,
      title: 'NGO & Pharmacy',
      desc: `${partners.length} verified relief partners`,
      Icon: Building2,
    },
    {
      id: 'disposal' as const,
      title: 'Safe Disposal',
      desc: 'WHO/FDA take-back guidelines',
      Icon: Recycle,
    },
    {
      id: 'admin' as const,
      title: 'Admin Overview',
      desc: 'Compliance & audit ledger',
      Icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-[#59418C]">
            {profile.facilityName} · {profile.city}
          </p>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#28223A] tracking-tight">
            Care Better. Waste Less.
          </h2>
          <p className="text-xs sm:text-sm text-[#5B536E] max-w-2xl">
            Monitor batch shelf life, route near-expiry surplus to local clinics,
            and keep expired pharmaceuticals safely out of landfill.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => openDonationModal()}
            className="min-h-[44px] px-4 rounded-xl border border-[#8B72C7] text-[#59418C] hover:bg-[#FAF8FF] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>Pledge Donation</span>
          </button>
          <button
            type="button"
            onClick={openAddMedicineModal}
            className="min-h-[44px] px-4 rounded-xl bg-[#59418C] hover:bg-[#493475] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Medicine</span>
          </button>
        </div>
      </section>

      {/* Summary KPI Cards: Horizontal Snap Scroller on Mobile, Grid on Tablet/Desktop */}
      <section aria-label="Summary Metrics">
        <div className="flex md:grid md:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar -mx-4 px-4 md:mx-0 md:px-0 pb-1 md:pb-0">
          {kpiCards.map((card) => {
            const Icon = card.Icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => setActiveSection(card.target)}
                className="min-w-[74%] sm:min-w-[46%] md:min-w-0 snap-start bg-white rounded-2xl border border-[#DCD1F5] hover:border-[#8B72C7] p-4 sm:p-5 text-left transition-colors flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="text-xs font-semibold text-[#5B536E]">
                    {card.title}
                  </span>
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${card.accent}`}
                  >
                    <Icon className="w-[18px] h-[18px]" />
                  </span>
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-display font-bold text-[#28223A] tabular-nums">
                    {card.value}
                  </p>
                  <p className="text-xs text-[#5B536E] mt-1">{card.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Asymmetric Split */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Expiry Horizon + Priority Action Queue */}
        <div className="xl:col-span-7 space-y-6">
          <section className="bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div>
                <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
                  Expiry Horizon Overview
                </h3>
                <p className="text-xs text-[#5B536E]">
                  Tap or hover any window to inspect batch volume
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('analytics')}
                className="text-xs font-semibold text-[#59418C] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Full analytics</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <ExpiryHorizonChart medicines={medicines} />
          </section>

          <section className="bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
                  Priority Expiry Queue
                </h3>
                <p className="text-xs text-[#5B536E]">
                  Batches needing donation routing or safe disposal
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('alerts')}
                className="text-xs font-semibold text-[#59418C] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>All alerts ({alertItems.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {urgentBatchItems.length === 0 ? (
              <div className="py-8 text-center text-sm text-[#5B536E]">
                All batches are outside your alert window.
              </div>
            ) : (
              <div className="divide-y divide-[#DCD1F5]/60">
                {urgentBatchItems.map(({ med, days, status }) => (
                  <div
                    key={med.id}
                    className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-[#28223A]">
                          {med.name}
                        </p>
                        <span className="text-xs text-[#5B536E]">
                          {med.strength}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5B536E]">
                        <ExpiryStatusIndicator status={status} daysLeft={days} />
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">
                          {med.quantity} {med.unitLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Exp {formatDisplayDate(med.expiryDate)}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {status === 'expired' ? (
                        <button
                          type="button"
                          onClick={() => setActiveSection('disposal')}
                          className="w-full sm:w-auto min-h-[40px] px-3.5 rounded-xl border border-red-200 text-[#B91C1C] hover:bg-red-50 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Dispose Safely
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            openDonationModal({ medicineId: med.id })
                          }
                          className="w-full sm:w-auto min-h-[40px] px-3.5 rounded-xl bg-[#FAF8FF] border border-[#8B72C7] text-[#59418C] hover:bg-[#DCD1F5]/40 text-xs font-semibold cursor-pointer whitespace-nowrap"
                        >
                          Donate Batch
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: Recent Donations + Mobile Quick Modules */}
        <div className="xl:col-span-5 space-y-6">
          <section className="bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
                  Recent Donation Activity
                </h3>
                <p className="text-xs text-[#5B536E]">
                  Live pledges &amp; courier dispatches
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSection('donations')}
                className="text-xs font-semibold text-[#59418C] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <span>Manage</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="divide-y divide-[#DCD1F5]/60">
              {donations.slice(0, 4).map((don) => (
                <div key={don.id} className="py-3 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-[#28223A] truncate">
                      {don.medicineName}
                    </p>
                    <DonationStatusIndicator status={don.status} />
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#5B536E] gap-2">
                    <span className="truncate">{don.partnerName}</span>
                    <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                      {don.quantityDonated} {don.unitLabel} ·{' '}
                      {formatCurrency(don.estimatedValueUsd)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-3.5 border-t border-[#DCD1F5]/70 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-[#15803D] font-semibold">
                <TrendingUp className="w-4 h-4" />
                <span>94.2% monthly waste diversion</span>
              </span>
              <button
                type="button"
                onClick={() => openDonationModal()}
                className="font-semibold text-[#59418C] hover:underline cursor-pointer"
              >
                + New pledge
              </button>
            </div>
          </section>

          {/* Mobile & Tablet Direct Access to Specialized Modules */}
          <section className="lg:hidden bg-white rounded-2xl border border-[#DCD1F5] p-5">
            <h3 className="text-base font-display font-bold text-[#28223A] mb-3">
              Stewardship Modules
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {mobileModuleLinks.map((mod) => {
                const Icon = mod.Icon;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveSection(mod.id)}
                    className="p-3.5 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5]/80 hover:border-[#8B72C7] text-left flex flex-col gap-2 min-h-[92px] cursor-pointer transition-colors"
                  >
                    <Icon className="w-5 h-5 text-[#59418C]" />
                    <div>
                      <p className="text-xs font-bold text-[#28223A]">
                        {mod.title}
                      </p>
                      <p className="text-[11px] text-[#5B536E] mt-0.5 leading-snug">
                        {mod.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
