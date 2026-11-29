import React, { useState } from 'react';
import {
  BellOff,
  Check,
  HeartHandshake,
  Pencil,
  Recycle,
  SlidersHorizontal,
} from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import { formatCurrency, formatDisplayDate } from '../../utils/expiry';
import { ExpiryStatusIndicator } from '../BrandMark';

export const AlertsView: React.FC = () => {
  const {
    alertItems,
    unreadAlertsCount,
    settings,
    acknowledgeAlert,
    acknowledgeAllAlerts,
    openDonationModal,
    openEditMedicineModal,
    disposeMedicine,
    setActiveSection,
  } = useLifeDose();

  const [filter, setFilter] = useState<'all' | 'expired' | 'critical' | 'warning'>('all');

  const filtered = alertItems.filter((a) =>
    filter === 'all' ? true : a.status === filter
  );

  const expiredCount = alertItems.filter((a) => a.status === 'expired').length;
  const criticalCount = alertItems.filter((a) => a.status === 'critical').length;
  const warningCount = alertItems.filter((a) => a.status === 'warning').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#28223A]">
            Expiry Alerts
          </h2>
          <p className="text-xs sm:text-sm text-[#5B536E]">
            Calculated live using your thresholds: Critical ≤ {settings.criticalDays}d ·
            Warning ≤ {settings.warningDays}d
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveSection('profile')}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-white hover:bg-[#FAF8FF] text-xs font-semibold text-[#59418C] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Thresholds</span>
          </button>
          {unreadAlertsCount > 0 && (
            <button
              type="button"
              onClick={acknowledgeAllAlerts}
              className="min-h-[44px] px-4 rounded-xl bg-[#59418C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              <span>Acknowledge All</span>
            </button>
          )}
        </div>
      </div>

      {/* Alert Summary Strip */}
      <div className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => setFilter(filter === 'expired' ? 'all' : 'expired')}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
            filter === 'expired'
              ? 'border-[#B91C1C] bg-red-50/70'
              : 'border-[#DCD1F5] bg-white hover:border-[#8B72C7]'
          }`}
        >
          <span className="text-xs font-semibold text-[#B91C1C]">Expired</span>
          <p className="text-xl sm:text-2xl font-display font-bold text-[#28223A] tabular-nums mt-1">
            {expiredCount}
          </p>
          <span className="text-[11px] text-[#5B536E] hidden sm:inline">
            Needs disposal
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilter(filter === 'critical' ? 'all' : 'critical')}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
            filter === 'critical'
              ? 'border-[#D97706] bg-amber-50/70'
              : 'border-[#DCD1F5] bg-white hover:border-[#8B72C7]'
          }`}
        >
          <span className="text-xs font-semibold text-[#B45309]">
            Critical (≤{settings.criticalDays}d)
          </span>
          <p className="text-xl sm:text-2xl font-display font-bold text-[#28223A] tabular-nums mt-1">
            {criticalCount}
          </p>
          <span className="text-[11px] text-[#5B536E] hidden sm:inline">
            Urgent donation
          </span>
        </button>

        <button
          type="button"
          onClick={() => setFilter(filter === 'warning' ? 'all' : 'warning')}
          className={`p-3.5 sm:p-4 rounded-2xl border text-left transition-colors cursor-pointer ${
            filter === 'warning'
              ? 'border-[#59418C] bg-[#FAF8FF]'
              : 'border-[#DCD1F5] bg-white hover:border-[#8B72C7]'
          }`}
        >
          <span className="text-xs font-semibold text-[#59418C]">
            Soon (≤{settings.warningDays}d)
          </span>
          <p className="text-xl sm:text-2xl font-display font-bold text-[#28223A] tabular-nums mt-1">
            {warningCount}
          </p>
          <span className="text-[11px] text-[#5B536E] hidden sm:inline">
            Monitor / plan
          </span>
        </button>
      </div>

      {/* Alert Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-8 sm:p-12 text-center space-y-2">
          <BellOff className="w-8 h-8 text-[#8B72C7] mx-auto" />
          <p className="text-base font-display font-bold text-[#28223A]">
            No alerts in this category
          </p>
          <p className="text-xs sm:text-sm text-[#5B536E]">
            Your active medicine batches are healthy or filtered out.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(({ medicine, daysLeft, status, acknowledged }) => (
            <article
              key={medicine.id}
              className={`bg-white rounded-2xl border p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 transition-opacity ${
                acknowledged ? 'border-[#DCD1F5]/70 opacity-80' : 'border-[#DCD1F5]'
              }`}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <ExpiryStatusIndicator status={status} daysLeft={daysLeft} />
                  <span className="text-xs text-[#5B536E]">·</span>
                  <span className="text-xs font-mono text-[#59418C]">
                    {medicine.batchNumber}
                  </span>
                  {acknowledged && (
                    <>
                      <span className="text-xs text-[#5B536E]">·</span>
                      <span className="text-xs text-[#5B536E] font-medium">
                        Acknowledged
                      </span>
                    </>
                  )}
                </div>

                <h3 className="text-base font-display font-bold text-[#28223A]">
                  {medicine.name}{' '}
                  <span className="font-normal text-sm text-[#5B536E]">
                    {medicine.strength}
                  </span>
                </h3>

                <p className="text-xs text-[#5B536E]">
                  {medicine.quantity} {medicine.unitLabel} (
                  {formatCurrency(medicine.quantity * medicine.unitValueUsd)}) ·
                  Expires {formatDisplayDate(medicine.expiryDate)} ·{' '}
                  {medicine.location}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2 shrink-0">
                {status === 'expired' ? (
                  <button
                    type="button"
                    onClick={() =>
                      disposeMedicine(
                        medicine,
                        'Reverse Distributor Take-Back'
                      )
                    }
                    className="min-h-[44px] px-4 rounded-xl bg-[#B91C1C] hover:bg-red-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                  >
                    <Recycle className="w-4 h-4" />
                    <span>Log Safe Disposal</span>
                  </button>
                ) : (
                  medicine.donatable && (
                    <button
                      type="button"
                      onClick={() =>
                        openDonationModal({ medicineId: medicine.id })
                      }
                      className="min-h-[44px] px-4 rounded-xl bg-[#59418C] hover:bg-[#493475] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <HeartHandshake className="w-4 h-4" />
                      <span>Pledge Donation</span>
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => openEditMedicineModal(medicine)}
                  className="min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] hover:bg-[#FAF8FF] text-xs font-semibold text-[#28223A] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Pencil className="w-3.5 h-3.5 text-[#59418C]" />
                  <span>Edit</span>
                </button>

                {!acknowledged && (
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(medicine.id)}
                    className="min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] hover:bg-[#FAF8FF] text-xs font-semibold text-[#5B536E] inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Acknowledge</span>
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
