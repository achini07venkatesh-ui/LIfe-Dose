/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { LifeDoseProvider, useLifeDose } from './context/LifeDoseContext';
import { AppShell } from './components/layout/AppShell';
import { MedicineFormModal } from './components/modals/MedicineFormModal';
import { DonationModal } from './components/modals/DonationModal';
import { DashboardView } from './components/views/DashboardView';
import { InventoryView } from './components/views/InventoryView';
import { AlertsView } from './components/views/AlertsView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { DonationsView } from './components/views/DonationsView';
import { PartnersView } from './components/views/PartnersView';
import { DisposalView } from './components/views/DisposalView';
import { AdminView } from './components/views/AdminView';
import { ProfileSettingsView } from './components/views/ProfileSettingsView';

const ActiveViewRouter: React.FC = () => {
  const { activeSection } = useLifeDose();

  switch (activeSection) {
    case 'dashboard':
      return <DashboardView />;
    case 'inventory':
      return <InventoryView />;
    case 'alerts':
      return <AlertsView />;
    case 'analytics':
      return <AnalyticsView />;
    case 'donations':
      return <DonationsView />;
    case 'partners':
      return <PartnersView />;
    case 'disposal':
      return <DisposalView />;
    case 'admin':
      return <AdminView />;
    case 'profile':
      return <ProfileSettingsView />;
    default:
      return <DashboardView />;
  }
};

export default function App() {
  return (
    <LifeDoseProvider>
      <AppShell>
        <ActiveViewRouter />
      </AppShell>
      <MedicineFormModal />
      <DonationModal />
    </LifeDoseProvider>
  );
}
