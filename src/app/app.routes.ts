import { Routes } from '@angular/router';
import { BillingComponent } from './pages/billing/billing.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { IncidentResponseComponent } from './pages/incident-response/incident-response.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { StoresComponent } from './pages/stores/stores.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, title: 'Pulpit — SecuShop' },
  { path: 'reports', component: ReportsComponent, title: 'Raporty zagrożeń — SecuShop' },
  { path: 'stores', component: StoresComponent, title: 'Moje sklepy — SecuShop' },
  { path: 'incident-response', component: IncidentResponseComponent, title: 'Pogotowie Ratunkowe — SecuShop' },
  { path: 'billing', component: BillingComponent, title: 'Plany i wydatki — SecuShop' },
  { path: '**', redirectTo: 'dashboard' },
];
