import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { SecushopStateService } from '../../services/secushop-state.service';

@Component({
  selector: 'app-billing',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Plany, usługi i historia wydatków</h1>
          <p class="subtitle">
            Zarządzaj swoim pakietem ochrony, zamawiaj usługi jednorazowe i przeglądaj historię płatności.
          </p>
        </div>
      </div>

      <div class="tabs-bar">
        <button
          class="tab-btn"
          [class.active]="activeTab() === 'plans'"
          (click)="activeTab.set('plans')"
        >
          Pakiety i różnice (MVP vs Katalogowy)
        </button>
        <button
          class="tab-btn"
          [class.active]="activeTab() === 'onetime'"
          (click)="activeTab.set('onetime')"
        >
          Usługi jednorazowe i RODO
        </button>
        <button
          class="tab-btn"
          [class.active]="activeTab() === 'expenses'"
          (click)="activeTab.set('expenses')"
        >
          Historia wydatków ({{ state.invoices().length }})
        </button>
      </div>

      @if (activeTab() === 'plans') {
        <div class="card diff-card">
          <div class="diff-head">
            <div>
              <h2>Czym różni się Wariant MVP od Wariantu Katalogowego?</h2>
              <p class="section-sub">Wybierz wariant cennika dopasowany do etapu rozwoju Twojego sklepu.</p>
            </div>
            <div class="tier-switch">
              <button
                class="tier-btn"
                [class.active]="state.pricingVariant() === 'mvp'"
                (click)="state.pricingVariant.set('mvp')"
              >
                Wariant MVP (Start)
              </button>
              <button
                class="tier-btn"
                [class.active]="state.pricingVariant() === 'standard'"
                (click)="state.pricingVariant.set('standard')"
              >
                Wariant Katalogowy (Pełny)
              </button>
            </div>
          </div>

          <div class="diff-grid">
            <div class="diff-box" [class.selected]="state.pricingVariant() === 'mvp'">
              <span class="badge badge-info">WARIANT MVP — DLA MIKROFIRM</span>
              <strong>99 PLN (Basic) / 249 PLN (Pro) netto</strong>
              <p>Niższa cena na start: automatyczne skanowanie co 12h, 1 sklep w cenie, audyt przed startem od 1 000 PLN netto.</p>
            </div>
            <div class="diff-box" [class.selected]="state.pricingVariant() === 'standard'">
              <span class="badge badge-success">WARIANT KATALOGOWY — PEŁNA SKALA</span>
              <strong>299 PLN (Basic) / 349 PLN (Pro) netto</strong>
              <p>Pełny pakiet biznesowy: monitoring ciągły co 1h, obsługa do 3 sklepów, priorytetowa kolejka wsparcia oraz audyt od 2 999 PLN.</p>
            </div>
          </div>
        </div>

        <div class="plans-grid">
          <div class="card plan-card" [class.active-plan]="state.currentPlan() === 'basic'">
            <div class="plan-top">
              <div>
                <h2>Pakiet Basic</h2>
                <p class="plan-sub">Automatyczna ochrona i proste raporty</p>
              </div>
              @if (state.currentPlan() === 'basic') {
                <span class="badge badge-success">Twój plan</span>
              }
            </div>
            <div class="price">{{ state.basicPricePln() }} PLN <span>netto / mc</span></div>
            <ul class="features">
              <li>Automatyczne sprawdzanie bezpieczeństwa sklepu</li>
              <li>Raporty w prostym języku (bez technicznego żargonu)</li>
              <li>Monitoring certyfikatu SSL i słabych haseł</li>
              <li>Checklista zgodności RODO / NIS2</li>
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
                <p class="plan-sub">Pełna ochrona + 3h pracy naszego eksperta</p>
              </div>
              @if (state.currentPlan() === 'pro') {
                <span class="badge badge-success">Twój plan</span>
              } @else {
                <span class="badge badge-info">Najczęściej wybierany</span>
              }
            </div>
            <div class="price">{{ state.proPricePln() }} PLN <span>netto / mc</span></div>
            <ul class="features">
              <li>Wszystko z Pakietu Basic</li>
              <li><strong>3 godziny wsparcia specjalisty w miesiącu</strong> (pozostało: {{ state.remainingProHours() }}h)</li>
              <li>Zlecanie napraw jednym kliknięciem z raportu</li>
              <li>Zniżka na pilne interwencje Pogotowia Ratunkowego</li>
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

        <div class="card oc-banner">
          <span class="badge badge-success">Gwarancja bezpieczeństwa</span>
          <span>
            SecuShop posiada aktywną <strong>polisę OC zawodowego</strong> (1 500–2 500 PLN/rok) chroniącą Twój sklep w ramach świadczonych usług.
          </span>
        </div>
      }

      @if (activeTab() === 'onetime') {
        <div class="promo-services-grid">
          <div class="card promo-card promo-primary">
            <div class="promo-top">
              <span class="badge badge-info">NAJCZĘSTSZY WYBÓR PRZED STARTEM</span>
              <h3>Audyt bezpieczeństwa przed startem sklepu</h3>
              <p>
                Sprawdzamy Twój sklep przed uruchomieniem reklam i sprzedaży: płatności, RODO, uprawnienia i podatności.
                Otrzymujesz gotowy raport i potwierdzenie gotowości.
              </p>
            </div>
            <div class="promo-foot">
              <div>
                <span class="price-note">Jednorazowo</span>
                <div class="promo-price">od {{ state.auditPricePln() | number }} PLN netto</div>
              </div>
              <button
                class="btn btn-primary btn-lg"
                (click)="orderAndShowHistory('Audyt bezpieczeństwa przed startem', state.auditPricePln())"
              >
                Zamów audyt teraz
              </button>
            </div>
          </div>

          <div class="card promo-card promo-urgent">
            <div class="promo-top">
              <span class="badge badge-critical">INTERWENCJA W 15 MINUT</span>
              <h3>Jednorazowe Pogotowie Ratunkowe</h3>
              <p>
                Sklep został zainfekowany, przekierowuje klientów lub przestał działać?
                Nasz ekspert natychmiast usuwa złośliwy kod i przywraca sprzedaż bez abonamentu długoterminowego.
              </p>
            </div>
            <div class="promo-foot">
              <div>
                <span class="price-note">Płatne po usunięciu ataku</span>
                <div class="promo-price">od 890 PLN netto</div>
              </div>
              <button
                class="btn btn-danger btn-lg"
                (click)="orderAndShowHistory('Jednorazowe Pogotowie Ratunkowe', 890)"
              >
                Zamów pilną pomoc
              </button>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="section-head">
            <div>
              <h2>Twoja gotowość prawna: RODO i NIS2</h2>
              <p class="section-sub">Zaznacz wykonane kroki, aby utrzymać pełną zgodność sklepu.</p>
            </div>
            <span class="badge badge-info">Gotowość: {{ state.compliancePercent() }}%</span>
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
      }

      @if (activeTab() === 'expenses') {
        <div class="expense-kpis">
          <div class="card exp-kpi">
            <span>Łączne wydatki (historia)</span>
            <strong>{{ totalSpentPln() | number }} PLN netto</strong>
          </div>
          <div class="card exp-kpi">
            <span>Liczba dokumentów / zamówień</span>
            <strong>{{ state.invoices().length }}</strong>
          </div>
          <div class="card exp-kpi">
            <span>Aktywny abonament</span>
            <strong>{{ state.currentPlan() === 'pro' ? 'Pakiet Pro' : 'Pakiet Basic' }}</strong>
          </div>
        </div>

        <div class="card">
          <div class="section-head">
            <div>
              <h2>Historia Twoich wydatków i faktur</h2>
              <p class="section-sub">Wszystkie opłaty abonamentowe oraz zamówienia usług jednorazowych w jednym miejscu.</p>
            </div>
          </div>

          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Numer dokumentu</th>
                  <th>Data</th>
                  <th>Usługa / Pakiet</th>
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
                    <td><strong>{{ inv.amountNetPln | number }} PLN</strong></td>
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
      }
    </div>
  `,
  styles: [`
    .page { display: flex; flex-direction: column; gap: 18px; }
    .page-header h1 { font-size: 24px; font-weight: 700; }
    .subtitle { color: var(--text-secondary); margin-top: 4px; font-size: 14px; }

    .tabs-bar {
      display: flex; flex-wrap: wrap; gap: 8px;
      border-bottom: 2px solid var(--border-color); padding-bottom: 10px;
    }
    .tab-btn {
      border: 1px solid var(--border-color); background: #fff; padding: 9px 16px;
      border-radius: var(--radius-md); font-size: 14px; font-weight: 600; color: var(--text-secondary);
      cursor: pointer; transition: all 0.15s ease;
      &.active { background: var(--primary); color: #fff; border-color: var(--primary); }
    }

    .diff-card { display: flex; flex-direction: column; gap: 14px; }
    .diff-head {
      display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
      h2 { font-size: 17px; font-weight: 700; }
    }
    .section-sub { font-size: 13px; color: var(--text-secondary); margin-top: 2px; }
    .tier-switch {
      display: inline-flex; background: #e2e8f0; padding: 4px; border-radius: var(--radius-md); gap: 4px; flex-wrap: wrap;
    }
    .tier-btn {
      border: none; background: transparent; padding: 7px 12px; border-radius: var(--radius-sm);
      font-size: 12px; font-weight: 600; color: var(--text-secondary); cursor: pointer;
      &.active { background: #fff; color: var(--primary); box-shadow: var(--shadow-sm); }
    }
    .diff-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
    .diff-box {
      border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 14px;
      display: flex; flex-direction: column; gap: 6px; background: #fafafa;
      strong { font-size: 15px; }
      p { font-size: 13px; color: var(--text-secondary); line-height: 1.45; }
      &.selected { border-color: var(--primary); background: #f8fbff; }
    }

    .plans-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 18px; }
    .plan-card {
      display: flex; flex-direction: column; gap: 14px;
      &.active-plan { border: 2px solid var(--primary); background: #f8fbff; }
    }
    .plan-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; h2 { font-size: 19px; font-weight: 700; } }
    .plan-sub { font-size: 13px; color: var(--text-secondary); margin-top: 2px; }
    .price { font-size: 30px; font-weight: 800; span { font-size: 14px; font-weight: 500; color: var(--text-muted); } }
    .features {
      margin: 0; padding-left: 18px; display: flex; flex-direction: column; gap: 8px;
      font-size: 14px; color: var(--text-secondary); flex: 1;
    }

    .oc-banner {
      display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
      background: #ecfdf5; border-color: #a7f3d0; font-size: 13px; color: #065f46;
    }

    .promo-services-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 18px; }
    .promo-card {
      display: flex; flex-direction: column; justify-content: space-between; gap: 16px;
      h3 { font-size: 19px; font-weight: 700; margin-top: 8px; }
      p { font-size: 14px; color: var(--text-secondary); line-height: 1.5; margin-top: 6px; }
    }
    .promo-primary { border: 2px solid #93c5fd; background: linear-gradient(135deg, #eff6ff 0%, #fff 100%); }
    .promo-urgent { border: 2px solid #fca5a5; background: linear-gradient(135deg, #fef2f2 0%, #fff 100%); }
    .promo-foot {
      display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
      padding-top: 12px; border-top: 1px solid var(--border-color);
    }
    .price-note { font-size: 11px; color: var(--text-muted); display: block; }
    .promo-price { font-size: 22px; font-weight: 800; }
    .btn-lg { padding: 11px 18px; font-size: 14px; }

    .section-head {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; margin-bottom: 14px;
      h2 { font-size: 17px; font-weight: 700; }
    }
    .compliance-list { display: flex; flex-direction: column; gap: 10px; }
    .comp-item {
      display: flex; align-items: flex-start; gap: 10px; padding: 12px;
      border: 1px solid var(--border-color); border-radius: var(--radius-md); cursor: pointer;
      input { margin-top: 4px; width: 16px; height: 16px; }
    }
    .comp-body { display: flex; flex-direction: column; gap: 4px; p { font-size: 13px; color: var(--text-secondary); } }
    .comp-title-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; strong { font-size: 14px; } }

    .expense-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
    .exp-kpi {
      display: flex; flex-direction: column; gap: 4px;
      span { font-size: 12px; color: var(--text-muted); font-weight: 600; }
      strong { font-size: 22px; font-weight: 800; }
    }

    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { text-align: left; padding: 10px 12px; border-bottom: 1px solid var(--border-color); }
    th { font-size: 12px; text-transform: uppercase; color: var(--text-muted); font-weight: 700; }
  `],
})
export class BillingComponent {
  readonly state = inject(SecushopStateService);
  readonly activeTab = signal<'plans' | 'onetime' | 'expenses'>('plans');

  readonly totalSpentPln = computed(() =>
    this.state.invoices().reduce((acc, inv) => acc + inv.amountNetPln, 0)
  );

  orderAndShowHistory(name: string, price: number): void {
    this.state.orderOneTimeService(name, price);
    this.activeTab.set('expenses');
  }
}
