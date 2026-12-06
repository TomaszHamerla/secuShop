import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { SecushopStateService } from '../../services/secushop-state.service';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Subskrypcja, Zgodność (RODO/NIS2) i Usługi</h1>
          <p class="subtitle">
            Hybrydowy model SaaS B2B + doradztwo i usługi incydentalne dopasowane do budżetu MŚP.
          </p>
        </div>

        <div class="tier-switch">
          <button
            class="tier-btn"
            [class.active]="state.pricingVariant() === 'mvp'"
            (click)="state.pricingVariant.set('mvp')"
          >
            Wariant MVP (99 / 249 PLN netto)
          </button>
          <button
            class="tier-btn"
            [class.active]="state.pricingVariant() === 'standard'"
            (click)="state.pricingVariant.set('standard')"
          >
            Wariant Katalogowy (299 / 349 PLN)
          </button>
        </div>
      </div>

      <div class="card oc-banner">
        <div class="oc-main">
          <span class="badge badge-success">Polisa OC Zawodowego (Professional Indemnity) — Aktywna</span>
          <h3>Ochrona odpowiedzialności cywilnej i gwarancja zaufania</h3>
          <p>
            SecuShop utrzymuje aktywną polisę OC zawodowego (składka {{ state.ocPolicyAnnualPln }} PLN/rok, budżet 1 500–2 500 PLN rocznie),
            która mityguje ryzyko odpowiedzialności cywilnej za ewentualne przeoczenie podatności oraz buduje zaufanie właścicieli sklepów.
          </p>
        </div>
        <div class="oc-meta">
          <span>Główny wyzwalacz popytu:</span>
          <strong>RODO + Dyrektywa NIS2</strong>
        </div>
      </div>

      <div class="plans-grid">
        <div class="card plan-card" [class.active-plan]="state.currentPlan() === 'basic'">
          <div class="plan-top">
            <div>
              <h2>Pakiet Basic</h2>
              <p class="plan-sub">Automatyczny monitoring i raporty biznesowe</p>
            </div>
            @if (state.currentPlan() === 'basic') {
              <span class="badge badge-success">Aktywny plan</span>
            }
          </div>
          <div class="price">{{ state.basicPricePln() }} PLN <span>netto / mc</span></div>
          <ul class="features">
            <li>Cykliczne skanowanie Python/Bash (baza CVE)</li>
            <li>Warstwa Translation Layer (raporty bez żargonu)</li>
            <li>Monitoring SSL, słabych haseł i kopii zapasowych</li>
            <li>Dostęp do modułu RODO / NIS2</li>
          </ul>
          <button
            class="btn"
            [class.btn-outline]="state.currentPlan() === 'basic'"
            [class.btn-primary]="state.currentPlan() !== 'basic'"
            [disabled]="state.currentPlan() === 'basic'"
            (click)="state.switchPlan('basic')"
          >
            {{ state.currentPlan() === 'basic' ? 'Twój obecny pakiet' : 'Wybierz Pakiet Basic' }}
          </button>
        </div>

        <div class="card plan-card" [class.active-plan]="state.currentPlan() === 'pro'">
          <div class="plan-top">
            <div>
              <h2>Pakiet Pro</h2>
              <p class="plan-sub">Monitoring 24/7 + 3h wsparcia technicznego specjalisty</p>
            </div>
            @if (state.currentPlan() === 'pro') {
              <span class="badge badge-success">Aktywny plan</span>
            } @else {
              <span class="badge badge-info">Polecany</span>
            }
          </div>
          <div class="price">{{ state.proPricePln() }} PLN <span>netto / mc</span></div>
          <ul class="features">
            <li>Wszystko z Pakietu Basic</li>
            <li><strong>3 godziny prac technicznych specjalisty / mc</strong> (pozostało: {{ state.remainingProHours() }}h)</li>
            <li>Priorytetowe aktualizacje wtyczek WooCommerce / PrestaShop</li>
            <li>Niższy koszt interwencji Pogotowia Ratunkowego</li>
          </ul>
          <button
            class="btn"
            [class.btn-outline]="state.currentPlan() === 'pro'"
            [class.btn-primary]="state.currentPlan() !== 'pro'"
            [disabled]="state.currentPlan() === 'pro'"
            (click)="state.switchPlan('pro')"
          >
            {{ state.currentPlan() === 'pro' ? 'Twój obecny pakiet' : 'Przejdź na Pakiet Pro' }}
          </button>
        </div>
      </div>

      <div class="two-col">
        <div class="card">
          <div class="section-head">
            <div>
              <h2>Checklista Zgodności RODO i Dyrektywy NIS2</h2>
              <p class="section-sub">Aktualna gotowość Twojej firmy: {{ state.compliancePercent() }}%</p>
            </div>
            <span class="badge badge-info">{{ state.compliancePercent() }}%</span>
          </div>

          <div class="compliance-list">
            @for (item of state.complianceItems(); track item.id) {
              <label class="comp-item">
                <input
                  type="checkbox"
                  [checked]="item.completed"
                  (change)="state.toggleCompliance(item.id)"
                />
                <div class="comp-body">
                  <div class="comp-title-row">
                    <span class="badge badge-info">{{ item.framework }}</span>
                    <strong>{{ item.title }}</strong>
                  </div>
                  <p>{{ item.description }}</p>
                </div>
              </label>
            }
          </div>
        </div>

        <div class="card services-card">
          <h2>Usługi jednorazowe (Na żądanie)</h2>
          <p class="section-sub">Zamów dodatkowe wsparcie przed startem sklepu lub w sytuacji kryzysowej.</p>

          <div class="service-box">
            <div>
              <h3>Audyt bezpieczeństwa przed startem</h3>
              <p>Kompleksowy przegląd konfiguracji, uprawnień, bramki płatności i RODO przed uruchomieniem sprzedaży.</p>
            </div>
            <div class="service-foot">
              <strong>od {{ state.auditPricePln() | number }} PLN netto</strong>
              <button
                class="btn btn-outline"
                (click)="state.orderOneTimeService('Audyt bezpieczeństwa przed startem', state.auditPricePln())"
              >
                Zamów audyt
              </button>
            </div>
          </div>

          <div class="service-box">
            <div>
              <h3>Jednorazowe Pogotowie Ratunkowe</h3>
              <p>Natychmiastowe odwirusowanie sklepu po ataku ransomware/malware i zabezpieczenie luki.</p>
            </div>
            <div class="service-foot">
              <strong>od 890 PLN netto</strong>
              <button
                class="btn btn-danger"
                (click)="state.orderOneTimeService('Jednorazowe Pogotowie Ratunkowe', 890)"
              >
                Zamów interwencję
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <h2>Historia faktur i rozliczeń B2B</h2>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Numer faktury</th>
                <th>Data</th>
                <th>Opis usługi</th>
                <th>Kwota netto</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              @for (inv of state.invoices(); track inv.id) {
                <tr>
                  <td class="mono">{{ inv.number }}</td>
                  <td>{{ inv.date }}</td>
                  <td>{{ inv.description }}</td>
                  <td><strong>{{ inv.amountNetPln }} PLN</strong></td>
                  <td>
                    <span
                      class="badge"
                      [class.badge-success]="inv.status === 'Opłacona'"
                      [class.badge-warning]="inv.status === 'Oczekuje'"
                    >
                      {{ inv.status }}
                    </span>
                  </td>
                </tr>
              }
            </tbody>
          </table>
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
    .oc-banner {
      display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
      background: linear-gradient(135deg, #ecfdf5 0%, #ffffff 100%); border-color: #a7f3d0;
    }
    .oc-main {
      flex: 1; min-width: 260px; display: flex; flex-direction: column; gap: 6px;
      h3 { font-size: 16px; font-weight: 700; color: #065f46; }
      p { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }
    }
    .oc-meta {
      background: #ffffff; border: 1px solid #a7f3d0; border-radius: var(--radius-md);
      padding: 10px 14px; display: flex; flex-direction: column; gap: 2px;
      span { font-size: 11px; color: var(--text-muted); }
      strong { font-size: 14px; color: #065f46; }
    }

    .plans-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px;
    }
    .plan-card {
      display: flex; flex-direction: column; gap: 14px;
      &.active-plan { border: 2px solid var(--primary); background: #f8fbff; }
    }
    .plan-top {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 8px;
      h2 { font-size: 19px; font-weight: 700; }
    }
    .plan-sub { font-size: 13px; color: var(--text-secondary); margin-top: 2px; }
    .price {
      font-size: 30px; font-weight: 800; color: var(--text-primary);
      span { font-size: 14px; font-weight: 500; color: var(--text-muted); }
    }
    .features {
      margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px;
      font-size: 14px; color: var(--text-secondary); flex: 1;
    }

    .two-col {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 18px;
    }
    .section-head {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 14px;
      h2 { font-size: 17px; font-weight: 700; }
    }
    .section-sub { font-size: 13px; color: var(--text-secondary); margin-top: 2px; }

    .compliance-list { display: flex; flex-direction: column; gap: 12px; }
    .comp-item {
      display: flex; align-items: flex-start; gap: 10px; padding: 12px;
      border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;
      input { margin-top: 4px; width: 16px; height: 16px; }
    }
    .comp-body {
      display: flex; flex-direction: column; gap: 4px;
      p { font-size: 13px; color: var(--text-secondary); }
    }
    .comp-title-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; strong { font-size: 14px; } }

    .services-card { display: flex; flex-direction: column; gap: 14px; h2 { font-size: 17px; font-weight: 700; } }
    .service-box {
      border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 14px;
      display: flex; flex-direction: column; gap: 12px;
      h3 { font-size: 15px; font-weight: 700; }
      p { font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.45; }
    }
    .service-foot { display: flex; justify-content: space-between; align-items: center; gap: 10px; }

    .table-wrap { overflow-x: auto; margin-top: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border-color); }
    th { font-size: 12px; text-transform: uppercase; color: var(--text-muted); font-weight: 700; }
  `],
})
export class BillingComponent {
  readonly state = inject(SecushopStateService);
}
