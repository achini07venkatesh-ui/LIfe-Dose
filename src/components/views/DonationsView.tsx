import React, { useState } from 'react';
import {
  CheckCircle2,
  HeartHandshake,
  Plus,
  Snowflake,
  Truck,
  XCircle,
} from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import { DonationStatus } from '../../types/lifedose';
import { formatCurrency, formatDisplayDate } from '../../utils/expiry';
import { DonationStatusIndicator } from '../BrandMark';

const STATUS_FILTERS: ('All' | DonationStatus)[] = [
  'All',
  'Pending Review',
  'Approved',
  'In Transit',
  'Delivered',
];

export const DonationsView: React.FC = () => {
  const { donations, openDonationModal, updateDonationStatus } = useLifeDose();
  const [filter, setFilter] = useState<'All' | DonationStatus>('All');

  const filtered = donations.filter((d) =>
    filter === 'All' ? true : d.status === filter
  );

  const activeCount = donations.filter(
    (d) =>
      d.status === 'Pending Review' ||
      d.status === 'Approved' ||
      d.status === 'In Transit'
  ).length;

  const deliveredValue = donations
    .filter((d) => d.status === 'Delivered')
    .reduce((s, d) => s + d.estimatedValueUsd, 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#28223A]">
            Donation Management
          </h2>
          <p className="text-xs sm:text-sm text-[#5B536E]">
            {activeCount} active transfers · {formatCurrency(deliveredValue)} delivered
            to community clinics
          </p>
        </div>

        <button
          type="button"
          onClick={() => openDonationModal()}
          className="w-full sm:w-auto min-h-[44px] px-4 rounded-xl bg-[#59418C] hover:bg-[#493475] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>New Donation Pledge</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {STATUS_FILTERS.map((tab) => {
          const active = filter === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#59418C] text-white'
                  : 'bg-white border border-[#DCD1F5] text-[#5B536E] hover:text-[#28223A]'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Donation Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-8 text-center space-y-3">
          <HeartHandshake className="w-8 h-8 text-[#8B72C7] mx-auto" />
          <p className="text-base font-display font-bold text-[#28223A]">
            No donations in this stage
          </p>
          <button
            type="button"
            onClick={() => openDonationModal()}
            className="min-h-[44px] px-5 rounded-xl bg-[#59418C] text-white text-sm font-semibold cursor-pointer"
          >
            Create Donation Pledge
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((don) => (
            <article
              key={don.id}
              className="bg-white rounded-2xl border border-[#DCD1F5] p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#59418C] font-semibold">
                    {don.batchNumber} · {formatDisplayDate(don.requestedAt)}
                  </span>
                  <DonationStatusIndicator status={don.status} />
                </div>

                <div>
                  <h3 className="text-base font-display font-bold text-[#28223A]">
                    {don.medicineName}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5B536E] mt-0.5">
                    Recipient:{' '}
                    <span className="font-semibold text-[#28223A]">
                      {don.partnerName}
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5B536E] pt-1">
                  <span className="font-mono font-semibold text-[#28223A] tabular-nums">
                    {don.quantityDonated} {don.unitLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {formatCurrency(don.estimatedValueUsd)} value
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{don.pickupWindow}</span>
                  {don.coldChainRequired && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1 text-[#59418C] font-semibold">
                        <Snowflake className="w-3.5 h-3.5" />
                        Cold Chain
                      </span>
                    </>
                  )}
                </div>

                {don.notes && (
                  <p className="text-xs text-[#5B536E] bg-[#FAF8FF] rounded-xl px-3 py-2 border border-[#DCD1F5]/60">
                    {don.notes}
                  </p>
                )}
              </div>

              {/* Simulated Interactive Workflow Controls */}
              {don.status !== 'Delivered' && don.status !== 'Cancelled' && (
                <div className="pt-3 border-t border-[#DCD1F5]/70 flex flex-col sm:flex-row gap-2">
                  {don.status === 'Pending Review' && (
                    <button
                      type="button"
                      onClick={() => updateDonationStatus(don.id, 'Approved')}
                      className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#59418C] hover:bg-[#493475] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Approve Pickup</span>
                    </button>
                  )}
                  {don.status === 'Approved' && (
                    <button
                      type="button"
                      onClick={() => updateDonationStatus(don.id, 'In Transit')}
                      className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#59418C] hover:bg-[#493475] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Truck className="w-4 h-4" />
                      <span>Dispatch Courier</span>
                    </button>
                  )}
                  {don.status === 'In Transit' && (
                    <button
                      type="button"
                      onClick={() => updateDonationStatus(don.id, 'Delivered')}
                      className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#15803D] hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm Delivery</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => updateDonationStatus(don.id, 'Cancelled')}
                    className="min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] text-xs font-semibold text-[#5B536E] hover:text-[#B91C1C] hover:border-red-200 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Cancel</span>
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
