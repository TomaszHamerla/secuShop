import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PartnerChannel } from '../../models/secushop.models';
import { SecushopStateService } from '../../services/secushop-state.service';

@Component({
  selector: 'app-partners',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Model Biznesowy: MRR, BEP i Partnerzy (B2B2B)</h1>
          <p class="subtitle">
            Kontrola rentowności w modelu bootstrappingu oraz dystrybucja przez agencje webowe, software house'y i hosting.
          </p>
        </div>

        <div class="tier-switch">
          <button
            class="tier-btn"
            [class.active]="state.pricingVariant() === 'mvp'"
            (click)="state.pricingVariant.set('mvp')"
          >
            Cennik MVP (99 / 249 PLN)
          </button>
          <button
            class="tier-btn"
            [class.active]="state.pricingVariant() === 'standard'"
            (click)="state.pricingVariant.set('standard')"
          >
            Cennik Standard (299 / 349 PLN)
          </button>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="card kpi-card">
          <span class="kpi-label">Powtarzalny przychód (MRR)</span>
          <div class="kpi-value">{{ state.currentMrrPln() | number }} PLN</div>
          <span class="kpi-foot">
            {{ state.basicSubscribers() }}x Basic ({{ state.basicPricePln() }} PLN) +
            {{ state.proSubscribers() }}x Pro ({{ state.proPricePln() }} PLN)
          </span>
        </div>

        <div class="card kpi-card">
          <span class="kpi-label">Usługi jednorazowe (High Margin)</span>
          <div class="kpi-value">{{ state.oneTimeRevenueMonthPln() | number }} PLN</div>
          <span class="kpi-foot">Audyty (od {{ state.auditPricePln() }} PLN) + Pogotowie Ratunkowe</span>
        </div>

        <div class="card kpi-card">
          <span class="kpi-label">Koszty stałe (Bootstrapping)</span>
          <div class="kpi-value">{{ state.fixedMonthlyCostPln | number }} PLN</div>
          <span class="kpi-foot">VPS + OC zawodowe ({{ state.ocPolicyAnnualPln }} PLN/rok) + księgowość</span>
        </div>

        <div class="card kpi-card">
          <span class="kpi-label">Próg rentowności (BEP)</span>
          <div class="kpi-value-row">
            <span class="kpi-value" [class.text-success]="state.bepAchieved()" [class.text-warning]="!state.bepAchieved()">
              {{ state.bepAchieved() ? 'Osiągnięty' : 'W drodze' }}
            </span>
            <span class="badge" [class.badge-success]="state.bepAchieved()" [class.badge-warning]="!state.bepAchieved()">
              {{ state.bepProgressPercent() }}%
            </span>
          </div>
          <span class="kpi-foot">Cel BEP: &lt; 20 klientów w Pakiecie Basic</span>
        </div>
      </div>

      <div class="card bep-sim">
        <div class="sim-head">
          <div>
            <h2>Symulator Rentowności (MRR vs Koszty stałe)</h2>
            <p class="section-sub">
              Przetestuj, jak szybko model SaaS przekracza próg rentowności przy niskich kosztach stałych.
            </p>
          </div>
          <div class="sim-controls">
            <div class="counter">
              <span>Klienci Basic:</span>
              <button class="btn btn-outline btn-xs" (click)="state.adjustSubscribers('basic', -1)">-</button>
              <strong>{{ state.basicSubscribers() }}</strong>
              <button class="btn btn-outline btn-xs" (click)="state.adjustSubscribers('basic', 1)">+</button>
            </div>
            <div class="counter">
              <span>Klienci Pro:</span>
              <button class="btn btn-outline btn-xs" (click)="state.adjustSubscribers('pro', -1)">-</button>
              <strong>{{ state.proSubscribers() }}</strong>
              <button class="btn btn-outline btn-xs" (click)="state.adjustSubscribers('pro', 1)">+</button>
            </div>
          </div>
        </div>

        <div class="progress-track">
          <div
            class="progress-fill"
            [class.achieved]="state.bepAchieved()"
            [style.width.%]="state.bepProgressPercent()"
          ></div>
        </div>
        <div class="sim-foot">
          <span>Koszty stałe: {{ state.fixedMonthlyCostPln | number }} PLN/mc</span>
          <span>
            Łączny przychód miesięczny (MRR + High Margin):
            <strong>{{ state.totalMonthlyRevenuePln() | number }} PLN netto</strong>
          </span>
        </div>
      </div>

      <div class="card">
        <div class="partners-head">
          <div>
            <h2>Kanały Partnerskie B2B2B („Utrzymanie i Bezpieczeństwo”)</h2>
            <p class="section-sub">
              Partnerzy oferują SecuShop swoim klientom jako pakiet uzupełniający — przełamując barierę zaufania i obniżając koszt pozyskania (CAC).
            </p>
          </div>
          <button class="btn btn-primary" (click)="showAddPartner.set(!showAddPartner())">
            {{ showAddPartner() ? 'Zamknij' : '+ Dodaj partnera B2B2B' }}
          </button>
        </div>

        @if (showAddPartner()) {
          <form class="partner-form" (ngSubmit)="submitPartner()">
            <input type="text" required placeholder="Nazwa agencji / hostingu" [(ngModel)]="pName" name="pName" />
            <select [(ngModel)]="pType" name="pType">
              <option value="Agencja Webowa">Agencja Webowa</option>
              <option value="Software House">Software House</option>
              <option value="Dostawca Hostingu">Dostawca Hostingu</option>
            </select>
            <input
              type="text"
              placeholder="Nazwa pakietu (domyślnie: Utrzymanie i Bezpieczeństwo)"
              [(ngModel)]="pBundle"
              name="pBundle"
            />
            <button type="submit" class="btn btn-primary">Zapisz partnera</button>
          </form>
        }

        <div class="partners-grid">
          @for (p of state.partners(); track p.id) {
            <div class="partner-card">
              <div class="p-top">
                <div>
                  <span class="badge badge-info">{{ p.type }}</span>
                  <h3>{{ p.name }}</h3>
                </div>
                <span class="badge" [class.badge-success]="p.status === 'Aktywny'" [class.badge-warning]="p.status !== 'Aktywny'">
                  {{ p.status }}
                </span>
              </div>
              <div class="p-bundle">Oferta: <strong>{{ p.offerBundle }}</strong></div>
              <div class="p-stats">
                <div>
                  <span>Polecone sklepy</span>
                  <strong>{{ p.referredClients }}</strong>
                </div>
                <div>
                  <span>Prowizja</span>
                  <strong>{{ p.commissionPercent }}%</strong>
                </div>
                <div>
                  <span>Redukcja CAC</span>
                  <strong class="text-success">-{{ p.cacSavingsPercent }}%</strong>
                </div>
              </div>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; flex-direction: column; gap: 20px; }
    .page-header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px;
      h1 { font-size: 24px; font-weight: 700; }
    }
    .subtitle { color: var(--text-secondary); margin-top: 4px; font-size: 14px; }

    .tier-switch {
      display: inline-flex; background: #e2e8f0; padding: 4px; border-radius: var(--radius-md); gap: 4px; flex-wrap: wrap;
    }
    .tier-btn {
      border: none; background: transparent; padding: 7px 12px; border-radius: var(--radius-sm);
      font-size: 12px; font-weight: 600; color: var(--text-secondary); cursor: pointer;
      &.active { background: #fff; color: var(--primary); box-shadow: var(--shadow-sm); }
    }

    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    .kpi-card { display: flex; flex-direction: column; gap: 8px; }
    .kpi-label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
    .kpi-value-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .kpi-value { font-size: 26px; font-weight: 800; }
    .kpi-foot { font-size: 12px; color: var(--text-muted); }
    .text-success { color: var(--success); }
    .text-warning { color: var(--warning); }

    .bep-sim { display: flex; flex-direction: column; gap: 14px; }
    .sim-head {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap;
      h2 { font-size: 17px; font-weight: 700; }
    }
    .section-sub { font-size: 13px; color: var(--text-secondary); margin-top: 3px; }
    .sim-controls { display: flex; gap: 16px; flex-wrap: wrap; }
    .counter {
      display: flex; align-items: center; gap: 8px; background: #f8fafc; padding: 6px 12px;
      border-radius: var(--radius-md); border: 1px solid var(--border-color); font-size: 13px;
    }
    .btn-xs { padding: 3px 9px; font-size: 13px; }
    .progress-track { height: 12px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
    .progress-fill {
      height: 100%; background: var(--warning); transition: width 0.25s ease;
      &.achieved { background: var(--success); }
    }
    .sim-foot {
      display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px;
      font-size: 13px; color: var(--text-secondary);
    }

    .partners-head {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap;
      margin-bottom: 16px;
      h2 { font-size: 17px; font-weight: 700; }
    }
    .partner-form {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 10px;
      padding: 14px; background: #f8fbff; border: 1px solid #bfdbfe; border-radius: var(--radius-md);
      margin-bottom: 16px;
      input, select {
        padding: 8px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md);
        font-size: 14px; background: #fff;
      }
    }

    .partners-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 14px; }
    .partner-card {
      border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 14px;
      display: flex; flex-direction: column; gap: 10px; background: #fcfdff;
    }
    .p-top {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;
      h3 { font-size: 16px; font-weight: 700; margin-top: 6px; }
    }
    .p-bundle { font-size: 13px; color: var(--text-secondary); }
    .p-stats {
      display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px;
      padding-top: 8px; border-top: 1px solid var(--border-color);
      span { display: block; font-size: 11px; color: var(--text-muted); }
      strong { font-size: 14px; }
    }
  `],
})
export class PartnersComponent {
  readonly state = inject(SecushopStateService);
  readonly showAddPartner = signal(false);

  pName = '';
  pType: PartnerChannel['type'] = 'Agencja Webowa';
  pBundle = 'Utrzymanie i Bezpieczeństwo';

  submitPartner(): void {
    if (!this.pName.trim()) return;
    this.state.addPartner({
      name: this.pName,
      type: this.pType,
      offerBundle: this.pBundle,
      commissionPercent: 15,
    });
    this.pName = '';
    this.showAddPartner.set(false);
  }
}
