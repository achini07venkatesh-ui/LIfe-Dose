import React, { useMemo, useState } from 'react';
import {
  Download,
  HeartHandshake,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import { ExpiryStatus, MedicineCategory } from '../../types/lifedose';
import {
  exportMedicinesCsv,
  formatCurrency,
  formatDisplayDate,
  getDaysUntilExpiry,
  getExpiryStatus,
} from '../../utils/expiry';
import { ExpiryStatusIndicator } from '../BrandMark';

type StatusFilter = 'all' | ExpiryStatus;
type SortOption = 'expiry-asc' | 'name-asc' | 'qty-desc';

const STATUS_TABS: { id: StatusFilter; label: string }[] = [
  { id: 'all', label: 'All Stock' },
  { id: 'critical', label: 'Critical' },
  { id: 'warning', label: 'Expiring Soon' },
  { id: 'healthy', label: 'Healthy' },
  { id: 'expired', label: 'Expired' },
];

export const InventoryView: React.FC = () => {
  const {
    medicines,
    settings,
    openAddMedicineModal,
    openEditMedicineModal,
    openDonationModal,
    deleteMedicine,
    showToast,
  } = useLifeDose();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | MedicineCategory>('all');
  const [sortBy, setSortBy] = useState<SortOption>('expiry-asc');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(medicines.map((m) => m.category)));
    return unique.sort();
  }, [medicines]);

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return medicines
      .filter((m) => {
        if (q) {
          const matches =
            m.name.toLowerCase().includes(q) ||
            m.genericName.toLowerCase().includes(q) ||
            m.batchNumber.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q);
          if (!matches) return false;
        }
        if (categoryFilter !== 'all' && m.category !== categoryFilter) {
          return false;
        }
        if (statusFilter !== 'all') {
          const st = getExpiryStatus(m.expiryDate, settings);
          if (st !== statusFilter) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'expiry-asc') {
          return getDaysUntilExpiry(a.expiryDate) - getDaysUntilExpiry(b.expiryDate);
        }
        if (sortBy === 'name-asc') {
          return a.name.localeCompare(b.name);
        }
        return b.quantity - a.quantity;
      });
  }, [medicines, searchQuery, statusFilter, categoryFilter, sortBy, settings]);

  return (
    <div className="space-y-5">
      {/* Header & Top Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-[#28223A]">
            Medicine Inventory
          </h2>
          <p className="text-xs sm:text-sm text-[#5B536E]">
            {filteredMedicines.length} of {medicines.length} batches shown ·
            Search, filter, edit, or pledge surplus units
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              exportMedicinesCsv(filteredMedicines, settings);
              showToast('Exported inventory CSV.');
            }}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-white hover:bg-[#FAF8FF] text-xs font-semibold text-[#28223A] inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4 text-[#59418C]" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={openAddMedicineModal}
            className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl bg-[#59418C] hover:bg-[#493475] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Medicine</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <section className="bg-white rounded-2xl border border-[#DCD1F5] p-4 space-y-3.5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-[#8B72C7] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, generic, or batch ID..."
              aria-label="Search medicines"
              className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] placeholder:text-[#78708D] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30 focus:border-[#59418C]"
            />
          </div>

          <div className="md:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) =>
                setCategoryFilter(e.target.value as 'all' | MedicineCategory)
              }
              aria-label="Filter by category"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              aria-label="Sort inventory"
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30"
            >
              <option value="expiry-asc">Expiry: Soonest First</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="qty-desc">Quantity: High to Low</option>
            </select>
          </div>
        </div>

        {/* Segmented Status Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#59418C] text-white'
                    : 'bg-[#FAF8FF] text-[#5B536E] hover:bg-[#DCD1F5]/40 hover:text-[#28223A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Empty State */}
      {filteredMedicines.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#DCD1F5] p-8 sm:p-12 text-center space-y-3">
          <p className="text-base font-display font-bold text-[#28223A]">
            No matching medicine batches found
          </p>
          <p className="text-xs sm:text-sm text-[#5B536E] max-w-md mx-auto">
            Try clearing your search or status filter, or log a new medicine batch
            into inventory.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setStatusFilter('all');
                setCategoryFilter('all');
              }}
              className="min-h-[44px] px-4 rounded-xl border border-[#DCD1F5] text-sm font-semibold text-[#59418C] cursor-pointer"
            >
              Reset Filters
            </button>
            <button
              type="button"
              onClick={openAddMedicineModal}
              className="min-h-[44px] px-4 rounded-xl bg-[#59418C] text-white text-sm font-semibold cursor-pointer"
            >
              + Add Medicine
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* MOBILE CARD LIST (<768px) */}
          <div className="md:hidden space-y-3">
            {filteredMedicines.map((med) => {
              const daysLeft = getDaysUntilExpiry(med.expiryDate);
              const status = getExpiryStatus(med.expiryDate, settings);
              return (
                <article
                  key={med.id}
                  className="bg-white rounded-2xl border border-[#DCD1F5] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-display font-bold text-[#28223A]">
                        {med.name}
                      </h3>
                      <p className="text-xs text-[#5B536E] mt-0.5">
                        {med.strength} · {med.dosageForm} · {med.category}
                      </p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#59418C] bg-[#FAF8FF] border border-[#DCD1F5] px-2 py-0.5 rounded-lg shrink-0">
                      {med.batchNumber}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 py-2.5 border-y border-[#DCD1F5]/60 text-xs">
                    <div>
                      <span className="text-[#5B536E] block">Expiry Status</span>
                      <div className="mt-0.5">
                        <ExpiryStatusIndicator status={status} daysLeft={daysLeft} />
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-[#5B536E] block">Available Stock</span>
                      <span className="font-mono font-bold text-[#28223A] tabular-nums block mt-0.5">
                        {med.quantity} {med.unitLabel} ·{' '}
                        {formatCurrency(med.quantity * med.unitValueUsd)}
                      </span>
                    </div>
                  </div>

                  <div className="text-xs text-[#5B536E] flex items-center justify-between gap-2">
                    <span className="truncate">{med.storage}</span>
                    <span className="shrink-0">Exp {formatDisplayDate(med.expiryDate)}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openEditMedicineModal(med)}
                      className="min-h-[44px] rounded-xl border border-[#DCD1F5] text-xs font-semibold text-[#28223A] hover:bg-[#FAF8FF] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 text-[#59418C]" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      disabled={!med.donatable || status === 'expired'}
                      onClick={() => openDonationModal({ medicineId: med.id })}
                      className="min-h-[44px] rounded-xl border border-[#8B72C7] text-xs font-semibold text-[#59418C] hover:bg-[#FAF8FF] disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <HeartHandshake className="w-3.5 h-3.5" />
                      <span>Donate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteMedicine(med.id)}
                      className="min-h-[44px] rounded-xl border border-red-200 text-xs font-semibold text-[#B91C1C] hover:bg-red-50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* DESKTOP & TABLET CLEAN DATA TABLE (>=768px) */}
          <div className="hidden md:block bg-white rounded-2xl border border-[#DCD1F5] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF8FF] border-b border-[#DCD1F5] text-xs font-semibold text-[#5B536E]">
                    <th className="py-3.5 px-4">Medicine &amp; Batch</th>
                    <th className="py-3.5 px-4">Category &amp; Storage</th>
                    <th className="py-3.5 px-4 text-right">Stock</th>
                    <th className="py-3.5 px-4">Expiry Date</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCD1F5]/60 text-sm">
                  {filteredMedicines.map((med) => {
                    const daysLeft = getDaysUntilExpiry(med.expiryDate);
                    const status = getExpiryStatus(med.expiryDate, settings);
                    return (
                      <tr
                        key={med.id}
                        className="hover:bg-[#FAF8FF]/80 transition-colors"
                      >
                        <td className="py-3.5 px-4">
                          <p className="font-semibold text-[#28223A]">
                            {med.name}{' '}
                            <span className="font-normal text-[#5B536E]">
                              {med.strength}
                            </span>
                          </p>
                          <p className="text-xs text-[#5B536E] mt-0.5">
                            <span className="font-mono text-[#59418C]">
                              {med.batchNumber}
                            </span>{' '}
                            · {med.dosageForm} · {med.location}
                          </p>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="text-xs font-medium text-[#28223A]">
                            {med.category}
                          </p>
                          <p className="text-xs text-[#5B536E] mt-0.5">
                            {med.storage}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                          <p className="font-semibold text-[#28223A]">
                            {med.quantity} {med.unitLabel}
                          </p>
                          <p className="text-xs text-[#5B536E]">
                            {formatCurrency(med.quantity * med.unitValueUsd)}
                          </p>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-[#28223A] tabular-nums whitespace-nowrap">
                          {formatDisplayDate(med.expiryDate)}
                        </td>
                        <td className="py-3.5 px-4">
                          <ExpiryStatusIndicator
                            status={status}
                            daysLeft={daysLeft}
                          />
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() =>
                                openDonationModal({ medicineId: med.id })
                              }
                              disabled={!med.donatable || status === 'expired'}
                              title={
                                status === 'expired'
                                  ? 'Expired batches cannot be donated'
                                  : 'Pledge donation'
                              }
                              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#59418C] hover:bg-[#DCD1F5]/50 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                              aria-label={`Donate ${med.name}`}
                            >
                              <HeartHandshake className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditMedicineModal(med)}
                              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#28223A] hover:bg-[#DCD1F5]/50 cursor-pointer"
                              aria-label={`Edit ${med.name}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteMedicine(med.id)}
                              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#B91C1C] hover:bg-red-50 cursor-pointer"
                              aria-label={`Delete ${med.name}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
