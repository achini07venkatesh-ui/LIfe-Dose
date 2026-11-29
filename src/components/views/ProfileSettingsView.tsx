import React, { useState } from 'react';
import {
  BarChart3,
  Building2,
  ChevronRight,
  Recycle,
  RotateCcw,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useLifeDose } from '../../context/LifeDoseContext';
import { AvatarWithFallback } from '../BrandMark';

export const ProfileSettingsView: React.FC = () => {
  const {
    profile,
    settings,
    updateProfile,
    updateSettings,
    resetDemoData,
    setActiveSection,
  } = useLifeDose();

  const [fullName, setFullName] = useState(profile.fullName);
  const [role, setRole] = useState(profile.role);
  const [facilityName, setFacilityName] = useState(profile.facilityName);
  const [email, setEmail] = useState(profile.email);
  const [city, setCity] = useState(profile.city);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      fullName: fullName.trim() || profile.fullName,
      role: role.trim() || profile.role,
      facilityName: facilityName.trim() || profile.facilityName,
      email: email.trim() || profile.email,
      city: city.trim() || profile.city,
    });
  };

  const quickModules = [
    {
      id: 'analytics' as const,
      label: 'Analytics & Expiry Charts',
      sub: 'Valuation, forecast & diversion metrics',
      Icon: BarChart3,
    },
    {
      id: 'partners' as const,
      label: 'NGO & Pharmacy Network',
      sub: 'Coordinate verified clinic recipients',
      Icon: Building2,
    },
    {
      id: 'disposal' as const,
      label: 'Safe Medicine Disposal',
      sub: 'Quarantine queue, protocols & kiosks',
      Icon: Recycle,
    },
    {
      id: 'admin' as const,
      label: 'Admin Overview',
      sub: 'Department compliance & audit ledger',
      Icon: ShieldCheck,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl sm:text-2xl font-display font-bold text-[#28223A]">
          Profile &amp; Settings
        </h2>
        <p className="text-xs sm:text-sm text-[#5B536E]">
          Manage pharmacist credentials, alert window thresholds, and facility
          preferences
        </p>
      </div>

      {/* Mobile & Tablet Quick Navigation to Additional Workspace Pages */}
      <section className="lg:hidden bg-white rounded-2xl border border-[#DCD1F5] overflow-hidden">
        <div className="px-4 py-3 border-b border-[#DCD1F5]/70">
          <h3 className="text-sm font-display font-bold text-[#28223A]">
            Workspace Modules
          </h3>
        </div>
        <div className="divide-y divide-[#DCD1F5]/60">
          {quickModules.map((mod) => {
            const Icon = mod.Icon;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => setActiveSection(mod.id)}
                className="w-full min-h-[58px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FAF8FF] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5] text-[#59418C] flex items-center justify-center shrink-0">
                    <Icon className="w-[18px] h-[18px]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#28223A] truncate">
                      {mod.label}
                    </p>
                    <p className="text-xs text-[#5B536E] truncate">{mod.sub}</p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8B72C7] shrink-0" />
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Pharmacist Profile Form */}
        <section className="lg:col-span-7 bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6 space-y-5">
          <div className="flex items-center gap-4 pb-4 border-b border-[#DCD1F5]/70">
            <AvatarWithFallback
              src={profile.avatarUrl}
              name={profile.fullName}
              sizeClass="w-16 h-16"
            />
            <div className="min-w-0">
              <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A] truncate">
                {profile.fullName}
              </h3>
              <p className="text-xs sm:text-sm text-[#59418C] font-medium">
                {profile.role}
              </p>
              <p className="text-xs font-mono text-[#5B536E] mt-0.5">
                License {profile.licenseNumber} · {profile.department}
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                  Clinical Role
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                  Facility Name
                </label>
                <input
                  type="text"
                  value={facilityName}
                  onChange={(e) => setFacilityName(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                  City / Region
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-[#28223A] mb-1.5">
                  Work Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCD1F5] bg-[#FAF8FF]/60 text-sm text-[#28223A] focus:outline-none focus:ring-2 focus:ring-[#59418C]/30"
                />
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row sm:justify-end">
              <button
                type="submit"
                className="w-full sm:w-auto min-h-[44px] px-5 rounded-xl bg-[#59418C] hover:bg-[#493475] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Profile</span>
              </button>
            </div>
          </form>
        </section>

        {/* Alert Thresholds & Notification Rules */}
        <section className="lg:col-span-5 bg-white rounded-2xl border border-[#DCD1F5] p-5 sm:p-6 space-y-5">
          <div>
            <h3 className="text-base sm:text-lg font-display font-bold text-[#28223A]">
              Expiry Alert Thresholds
            </h3>
            <p className="text-xs text-[#5B536E]">
              Changes recalculate live expiry statuses across all screens
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#B91C1C]">Critical Alert Window</span>
                <span className="font-mono tabular-nums text-[#28223A]">
                  ≤ {settings.criticalDays} days
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={30}
                value={settings.criticalDays}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  updateSettings({
                    criticalDays: val,
                    warningDays: Math.max(settings.warningDays, val + 10),
                  });
                }}
                aria-label="Critical alert days threshold"
                className="w-full accent-[#59418C] h-2 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-[#B45309]">Expiring Soon Window</span>
                <span className="font-mono tabular-nums text-[#28223A]">
                  ≤ {settings.warningDays} days
                </span>
              </div>
              <input
                type="range"
                min={Math.max(30, settings.criticalDays + 10)}
                max={180}
                step={5}
                value={settings.warningDays}
                onChange={(e) =>
                  updateSettings({ warningDays: Number(e.target.value) })
                }
                aria-label="Warning alert days threshold"
                className="w-full accent-[#59418C] h-2 cursor-pointer"
              />
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#DCD1F5]/70">
            {[
              {
                key: 'autoFlagDonatable' as const,
                label: 'Auto-flag near-expiry batches for NGO matching',
              },
              {
                key: 'coldChainAlerts' as const,
                label: 'Priority alerts for 2–8°C refrigerated stock',
              },
              {
                key: 'dailyDigestEmail' as const,
                label: 'Send morning stewardship digest to facility lead',
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#FAF8FF] border border-[#DCD1F5]/60 min-h-[44px] cursor-pointer"
              >
                <span className="text-xs font-medium text-[#28223A]">
                  {item.label}
                </span>
                <input
                  type="checkbox"
                  checked={settings[item.key]}
                  onChange={(e) =>
                    updateSettings({ [item.key]: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#59418C] shrink-0"
                />
              </label>
            ))}
          </div>

          <div className="pt-2 border-t border-[#DCD1F5]/70">
            <button
              type="button"
              onClick={resetDemoData}
              className="w-full min-h-[44px] px-4 rounded-xl border border-[#DCD1F5] hover:bg-[#FAF8FF] text-xs font-semibold text-[#59418C] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore Initial Demo Data</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
