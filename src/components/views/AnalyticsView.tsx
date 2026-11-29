import React, { useMemo } from 'react';
import { Snowflake, TrendingUp, Wallet, PackageCheck } from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import { formatCurrency, getExpiryStatus } from '../../utils/expiry';
import {
  CategoryAllocationChart,
  ExpiryHorizonChart,
  WasteImpactTrendChart,
} from '../Charts';

export const AnalyticsView: React.FC = () => {
  const { medicines, donations, disposalRecords, settings } = useLifeDose();

  const stats = useMemo(() => {
    const totalValue = medicines.reduce(
      (s, m) => s + m.quantity * m.unitValueUsd,
      0
    );
    const atRiskValue = medicines
      .filter((m) => {
        const st = getExpiryStatus(m.expiryDate, settings);
        return st === 'critical' || st === 'warning';
      })
      .reduce((s, m) => s + m.quantity * m.unitValueUsd, 0);

    const donatedValue = donations
      .filter((d) => d.status !== 'Cancelled')
      .reduce((s, d) => s + d.estimatedValueUsd, 0);

    const coldChainCount = medicines.filter(
      (m) => m.storage === 'Refrigerated (2–8°C)'
    ).length;

    const totalDonatedUnits = donations
      .filter((d) => d.status !== 'Cancelled')
      .reduce((s, d) => s + d.quantityDonated, 0);
    const totalDisposedUnits = disposalRecords.reduce(
      (s, r) => s + r.quantityDisposed,
      0
    );
    const diversionPct =
      totalDonatedUnits + totalDisposedUnits > 0
        ? Math.round(
            (totalDonatedUnits / (totalDonatedUnits + totalDisposedUnits)) * 100
          )
        : 100;

    return {
      totalValue,
      atRiskValue,
      donatedValue,
      coldChainCount,
      diversionPct,
    };
  }, [medicines, donations, disposalRecords, settings]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-[#28223A]">
          Analytics &amp; Expiry Intelligence
        </h2>
        <p className="text-xs sm:text-sm text-[#5B536E]">
          Live stock valuation, expiry distribution, and waste diversion performance
        </p>
      </div>

      {/* 4 Metric Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B536E]">
            <span>Active Stock Value</span>
            <Wallet className="w-4 h-4 text-[#59418C]" />
          </div>
          <p className="text-xl sm:text-2xl font-display font-bold text-[#28223A] tabular-nums mt-2">
            {formatCurrency(stats.totalValue)}
          </p>
          <p className="text-[11px] text-[#5B536E] mt-1">
            {medicines.length} tracked batches
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B536E]">
            <span>At-Risk Value</span>
            <TrendingUp className="w-4 h-4 text-[#B45309]" />
          </div>
          <p className="text-xl sm:text-2xl font-display font-bold text-[#B45309] tabular-nums mt-2">
            {formatCurrency(stats.atRiskValue)}
          </p>
          <p className="text-[11px] text-[#5B536E] mt-1">
            Within {settings.warningDays}d window
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B536E]">
            <span>Value Donated</span>
            <PackageCheck className="w-4 h-4 text-[#15803D]" />
          </div>
          <p className="text-xl sm:text-2xl font-display font-bold text-[#15803D] tabular-nums mt-2">
            {formatCurrency(stats.donatedValue)}
          </p>
          <p className="text-[11px] text-[#5B536E] mt-1">
            {stats.diversionPct}% diversion rate
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-semibold text-[#5B536E]">
            <span>Cold-Chain Stock</span>
            <Snowflake className="w-4 h-4 text-[#59418C]" />
          </div>
          <p className="text-xl sm:text-2xl font-display font-bold text-[#28223A] tabular-nums mt-2">
            {stats.coldChainCount}
          </p>
          <p className="text-[11px] text-[#5B536E] mt-1">
            2–8°C refrigerated batches
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6">
          <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
            Monthly Waste Diversion Trend
          </h3>
          <p className="text-xs text-[#5B536E] mb-4">
            Units routed to partner clinics compared against certified disposal
          </p>
          <WasteImpactTrendChart donations={donations} />
        </section>

        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6">
          <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
            Inventory by Therapeutic Category
          </h3>
          <p className="text-xs text-[#5B536E] mb-4">
            Share of total units currently held across departments
          </p>
          <CategoryAllocationChart medicines={medicines} />
        </section>

        <section className="lg:col-span-12 bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6">
          <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
            Stock Expiry Distribution
          </h3>
          <p className="text-xs text-[#5B536E] mb-2">
            Interactive breakdown of unit volume by remaining shelf life
          </p>
          <ExpiryHorizonChart medicines={medicines} />
        </section>
      </div>
    </div>
  );
};
