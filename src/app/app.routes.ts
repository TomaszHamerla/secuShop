import { Routes } from '@angular/router';
import { BillingComponent } from './pages/billing/billing.component';
import { DashboardComponent } from './pages/dashboard/dashboard.component';
import { IncidentResponseComponent } from './pages/incident-response/incident-response.component';
import { PartnersComponent } from './pages/partners/partners.component';
import { ReportsComponent } from './pages/reports/reports.component';
import { StoresComponent } from './pages/stores/stores.component';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, title: 'Pulpit — SecuShop' },
  { path: 'reports', component: ReportsComponent, title: 'Raporty i Translation Layer — SecuShop' },
  { path: 'stores', component: StoresComponent, title: 'Monitorowane Sklepy — SecuShop' },
  { path: 'incident-response', component: IncidentResponseComponent, title: 'Pogotowie Ratunkowe — SecuShop' },
  { path: 'billing', component: BillingComponent, title: 'Subskrypcja i RODO/NIS2 — SecuShop' },
  { path: 'partners', component: PartnersComponent, title: 'MRR, BEP i Partnerzy B2B2B — SecuShop' },
  { path: '**', redirectTo: 'dashboard' },
];
