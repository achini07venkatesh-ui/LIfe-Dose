import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  ChevronLeft,
  HeartHandshake,
  Home,
  LayoutDashboard,
  Menu,
  Package,
  Plus,
  Recycle,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import { NavSection } from '../../types/lifedose';
import {
  AvatarWithFallback,
  ExpiryStatusIndicator,
  LifeDoseLogo,
} from '../BrandMark';

interface NavItem {
  id: NavSection;
  label: string;
  shortLabel: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const SIDEBAR_NAV: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', Icon: LayoutDashboard },
  { id: 'inventory', label: 'Medicine Inventory', shortLabel: 'Medicines', Icon: Package },
  { id: 'alerts', label: 'Expiry Alerts', shortLabel: 'Alerts', Icon: Bell },
  { id: 'analytics', label: 'Analytics & Charts', shortLabel: 'Analytics', Icon: BarChart3 },
  { id: 'donations', label: 'Donations', shortLabel: 'Donations', Icon: HeartHandshake },
  { id: 'partners', label: 'NGO & Pharmacy', shortLabel: 'Partners', Icon: Building2 },
  { id: 'disposal', label: 'Safe Disposal', shortLabel: 'Disposal', Icon: Recycle },
  { id: 'admin', label: 'Admin Overview', shortLabel: 'Admin', Icon: ShieldCheck },
  { id: 'profile', label: 'Profile & Settings', shortLabel: 'Profile', Icon: User },
];

const MOBILE_BOTTOM_TABS: NavItem[] = [
  { id: 'dashboard', label: 'Home', shortLabel: 'Home', Icon: Home },
  { id: 'inventory', label: 'Medicines', shortLabel: 'Medicines', Icon: Package },
  { id: 'alerts', label: 'Alerts', shortLabel: 'Alerts', Icon: Bell },
  { id: 'donations', label: 'Donations', shortLabel: 'Donations', Icon: HeartHandshake },
  { id: 'profile', label: 'Profile', shortLabel: 'Profile', Icon: User },
];

const MOBILE_PRIMARY_IDS: NavSection[] = [
  'dashboard',
  'inventory',
  'alerts',
  'donations',
  'profile',
];

export const AppShell: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const {
    activeSection,
    setActiveSection,
    unreadAlertsCount,
    alertItems,
    profile,
    openAddMedicineModal,
    toastMessage,
  } = useLifeDose();

  const [tabletDrawerOpen, setTabletDrawerOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const currentNav =
    SIDEBAR_NAV.find((item) => item.id === activeSection) || SIDEBAR_NAV[0];

  const isMobileSubPage = !MOBILE_PRIMARY_IDS.includes(activeSection);

  const handleSelectNav = (id: NavSection) => {
    setActiveSection(id);
    setTabletDrawerOpen(false);
    setNotificationsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#FAF8FF] text-[#28223A] flex flex-col lg:flex-row">
      {/* DESKTOP LEFT SIDEBAR (1024px+) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-[#DCD1F5] z-30">
        <div className="px-5 py-5 border-b border-[#DCD1F5]/70">
          <LifeDoseLogo showTagline />
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Primary Sidebar Navigation">
          {SIDEBAR_NAV.map((item) => {
            const isActive = activeSection === item.id;
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                className={`w-full min-h-[42px] px-3.5 py-2.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#59418C] text-white shadow-sm shadow-[#59418C]/15'
                    : 'text-[#4A4260] hover:bg-[#FAF8FF] hover:text-[#28223A]'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`w-[18px] h-[18px] shrink-0 ${
                      isActive ? 'text-[#DCD1F5]' : 'text-[#8B72C7]'
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.id === 'alerts' && unreadAlertsCount > 0 && (
                  <span
                    className={`text-xs font-mono font-bold tabular-nums px-1.5 py-0.5 rounded-md ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'text-[#B91C1C] bg-red-50'
                    }`}
                  >
                    {unreadAlertsCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-[#DCD1F5]/70">
          <button
            type="button"
            onClick={() => handleSelectNav('profile')}
            className="w-full p-2.5 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5]/70 hover:border-[#8B72C7] flex items-center gap-3 text-left transition-colors cursor-pointer"
          >
            <AvatarWithFallback
              src={profile.avatarUrl}
              name={profile.fullName}
              sizeClass="w-9 h-9"
            />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#28223A] truncate">
                {profile.fullName}
              </p>
              <p className="text-[11px] text-[#5B536E] truncate">
                {profile.facilityName}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* TABLET SLIDE-OVER DRAWER (768px - 1023px) */}
      {tabletDrawerOpen && (
        <div className="fixed inset-0 z-50 hidden md:flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#28223A]/40 backdrop-blur-xs"
            onClick={() => setTabletDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[80vw] bg-white h-full border-r border-[#DCD1F5] flex flex-col z-10 shadow-2xl">
            <div className="px-5 py-4 border-b border-[#DCD1F5]/70 flex items-center justify-between">
              <LifeDoseLogo showTagline />
              <button
                type="button"
                onClick={() => setTabletDrawerOpen(false)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#5B536E] hover:bg-[#FAF8FF] cursor-pointer"
                aria-label="Close navigation menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {SIDEBAR_NAV.map((item) => {
                const isActive = activeSection === item.id;
                const Icon = item.Icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectNav(item.id)}
                    className={`w-full min-h-[44px] px-3.5 rounded-xl flex items-center justify-between text-sm font-medium transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#59418C] text-white'
                        : 'text-[#4A4260] hover:bg-[#FAF8FF]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="w-[18px] h-[18px]" />
                      <span>{item.label}</span>
                    </span>
                    {item.id === 'alerts' && unreadAlertsCount > 0 && (
                      <span className="text-xs font-mono font-bold tabular-nums">
                        {unreadAlertsCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* MAIN CONTENT SHELL */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen min-w-0">
        {/* MOBILE COMPACT HEADER (320px - 767px) */}
        <header className="md:hidden sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-[#DCD1F5]/80 px-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            {isMobileSubPage ? (
              <button
                type="button"
                onClick={() => handleSelectNav('dashboard')}
                className="min-h-[44px] min-w-[44px] -ml-1.5 flex items-center justify-center rounded-xl text-[#59418C] hover:bg-[#FAF8FF] cursor-pointer"
                aria-label="Back to Home"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => handleSelectNav('dashboard')}
              className="flex items-center gap-2 text-left cursor-pointer min-w-0"
            >
              <LifeDoseLogo compact />
            </button>
            {isMobileSubPage && (
              <span className="text-xs font-semibold text-[#5B536E] truncate pl-1 border-l border-[#DCD1F5]">
                {currentNav.shortLabel}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => handleSelectNav('alerts')}
              className="relative min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#59418C] hover:bg-[#FAF8FF] cursor-pointer"
              aria-label={`Expiry alerts (${unreadAlertsCount} active)`}
            >
              <Bell className="w-5 h-5" />
              {unreadAlertsCount > 0 && (
                <span className="absolute top-2 right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#B91C1C] text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                  {unreadAlertsCount}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={openAddMedicineModal}
              className="min-h-[38px] px-3 rounded-xl bg-[#59418C] text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
        </header>

        {/* TABLET & DESKTOP TOP HEADER (768px+) */}
        <header className="hidden md:flex sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-[#DCD1F5]/80 px-6 lg:px-8 items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setTabletDrawerOpen(true)}
              className="lg:hidden min-h-[44px] min-w-[44px] -ml-2 flex items-center justify-center rounded-xl text-[#28223A] hover:bg-[#FAF8FF] cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="lg:hidden">
              <LifeDoseLogo compact />
            </div>
            <div className="hidden lg:flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#5B536E] font-medium">LifeDose</span>
              <span className="text-[#DCD1F5]" aria-hidden="true">
                /
              </span>
              <h1 className="font-display font-bold text-[#28223A] truncate">
                {currentNav.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0 relative">
            <button
              type="button"
              onClick={openAddMedicineModal}
              className="min-h-[40px] px-4 rounded-xl bg-[#59418C] hover:bg-[#493475] text-white text-xs font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Add Medicine</span>
            </button>

            <button
              type="button"
              onClick={() => setNotificationsOpen((o) => !o)}
              className="relative min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border border-[#DCD1F5] bg-white hover:bg-[#FAF8FF] text-[#28223A] transition-colors cursor-pointer"
              aria-label="Toggle expiry notifications"
            >
              <Bell className="w-[18px] h-[18px] text-[#59418C]" />
              {unreadAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#B91C1C] text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                  {unreadAlertsCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSelectNav('profile')}
              className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-xl border border-[#DCD1F5]/80 hover:border-[#8B72C7] bg-white transition-colors cursor-pointer shrink-0"
            >
              <AvatarWithFallback
                src={profile.avatarUrl}
                name={profile.fullName}
                sizeClass="w-8 h-8"
              />
              <span className="hidden xl:block text-xs font-semibold text-[#28223A] whitespace-nowrap">
                {profile.fullName.split(',')[0]}
              </span>
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 top-13 w-80 bg-white rounded-2xl border border-[#DCD1F5] shadow-xl p-4 z-40">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#DCD1F5]/70">
                  <span className="text-xs font-display font-bold text-[#28223A]">
                    Expiry Alerts ({alertItems.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSelectNav('alerts')}
                    className="text-xs font-semibold text-[#59418C] hover:underline cursor-pointer"
                  >
                    View all
                  </button>
                </div>
                <div className="divide-y divide-[#DCD1F5]/50 max-h-64 overflow-y-auto">
                  {alertItems.slice(0, 4).map((item) => (
                    <button
                      key={item.medicine.id}
                      type="button"
                      onClick={() => handleSelectNav('alerts')}
                      className="w-full py-2.5 text-left hover:bg-[#FAF8FF] rounded-lg px-1.5 transition-colors cursor-pointer"
                    >
                      <p className="text-xs font-semibold text-[#28223A] truncate">
                        {item.medicine.name}
                      </p>
                      <div className="flex items-center justify-between mt-1">
                        <ExpiryStatusIndicator
                          status={item.status}
                          daysLeft={item.daysLeft}
                        />
                        <span className="text-[11px] font-mono text-[#5B536E] tabular-nums">
                          {item.medicine.quantity} {item.medicine.unitLabel}
                        </span>
                      </div>
                    </button>
                  ))}
                  {alertItems.length === 0 && (
                    <p className="py-4 text-xs text-[#5B536E] text-center">
                      All inventory batches are within safe expiry windows.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </header>

        {/* TOAST NOTIFICATION */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-[#28223A] text-white text-xs sm:text-sm font-medium px-4 py-3 rounded-xl shadow-lg border border-[#8B72C7]/40 flex items-center justify-between gap-3"
          >
            <span>{toastMessage}</span>
          </div>
        )}

        {/* PAGE CONTENT */}
        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 pb-24 md:pb-10">
          {children}
        </main>

        {/* MOBILE FIXED BOTTOM NAVIGATION BAR (320px - 767px) */}
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#DCD1F5] pb-safe"
          aria-label="Mobile Bottom Navigation"
        >
          <div className="grid grid-cols-5 h-[60px]">
            {MOBILE_BOTTOM_TABS.map((tab) => {
              const isActive = activeSection === tab.id;
              const Icon = tab.Icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectNav(tab.id)}
                  className={`relative flex flex-col items-center justify-center min-h-[44px] transition-colors cursor-pointer ${
                    isActive
                      ? 'text-[#59418C]'
                      : 'text-[#6B647E] hover:text-[#28223A]'
                  }`}
                >
                  <div className="relative">
                    <Icon
                      className={`w-[21px] h-[21px] ${
                        isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'
                      }`}
                    />
                    {tab.id === 'alerts' && unreadAlertsCount > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#B91C1C] text-white text-[9px] font-mono font-bold flex items-center justify-center tabular-nums">
                        {unreadAlertsCount}
                      </span>
                    )}
                  </div>
                  <span
                    className={`text-[10px] mt-1 tracking-tight whitespace-nowrap ${
                      isActive ? 'font-bold text-[#59418C]' : 'font-medium'
                    }`}
                  >
                    {tab.shortLabel}
                  </span>
                  {isActive && (
                    <span className="absolute top-0 w-7 h-0.5 rounded-full bg-[#59418C]" />
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
};
