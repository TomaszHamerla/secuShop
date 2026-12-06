import { CommonModule } from '@angular/common';
import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SecushopStateService } from '../../services/secushop-state.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Pulpit ochrony sklepu</h1>
          <p class="subtitle">
            Ochrona 360° i „święty spokój” dla właścicieli sklepów — wszystko wyjaśnione prostym językiem.
          </p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" [disabled]="scanning()" (click)="runQuickScan()">
            {{ scanning() ? 'Sprawdzam sklep...' : 'Sprawdź sklep teraz' }}
          </button>
          <a routerLink="/incident-response" class="btn btn-danger">Pogotowie Ratunkowe</a>
        </div>
      </div>

      @if (state.criticalThreatsCount() > 0) {
        <div class="card critical-banner">
          <div class="cb-text">
            <span class="badge badge-critical">PILNE ZAGROŻENIE</span>
            <div>
              <strong>Wykryto {{ state.criticalThreatsCount() }} problem krytyczny w Twoich sklepach!</strong>
              <p>Może powodować straty finansowe lub wyciek danych. Sprawdź zalecenia lub wezwij pomoc.</p>
            </div>
          </div>
          <div class="cb-actions">
            <a routerLink="/reports" class="btn btn-danger">Zobacz raport krytyczny</a>
            <a routerLink="/incident-response" class="btn btn-outline">Zgłoś incydent</a>
          </div>
        </div>
      }

      @if (scanning() || scanStepText()) {
        <div class="card scan-box">
          <div class="scan-header">
            <strong>{{ scanning() ? 'Trwa automatyczne sprawdzanie bezpieczeństwa...' : 'Sprawdzanie zakończone!' }}</strong>
            <span class="badge badge-info">{{ scanProgress() }}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" [style.width.%]="scanProgress()"></div>
          </div>
          <p class="scan-step">{{ scanStepText() }}</p>
        </div>
      }

      <div class="kpi-grid">
        <div class="card kpi-card">
          <span class="kpi-label">Poziom bezpieczeństwa</span>
          <div class="kpi-value-row">
            <span
              class="kpi-value"
              [class.text-success]="state.averageSecurityScore() >= 90"
              [class.text-warning]="state.averageSecurityScore() >= 75 && state.averageSecurityScore() < 90"
              [class.text-danger]="state.averageSecurityScore() < 75"
            >
              {{ state.averageSecurityScore() }}/100
            </span>
            <span
              class="badge"
              [class.badge-success]="state.averageSecurityScore() >= 90"
              [class.badge-warning]="state.averageSecurityScore() >= 75 && state.averageSecurityScore() < 90"
              [class.badge-critical]="state.averageSecurityScore() < 75"
            >
              {{ state.averageSecurityScore() >= 90 ? 'Bezpieczny' : state.averageSecurityScore() >= 75 ? 'Wymaga uwagi' : 'Zagrożony' }}
            </span>
          </div>
          <span class="kpi-foot">Ocena dla wybranych sklepów</span>
        </div>

        <div class="card kpi-card">
          <span class="kpi-label">Sprawy do naprawy</span>
          <div class="kpi-value-row">
            <span class="kpi-value">{{ state.activeThreatsCount() }}</span>
            @if (state.criticalThreatsCount() > 0) {
              <span class="badge badge-critical">{{ state.criticalThreatsCount() }} pilne</span>
            } @else {
              <span class="badge badge-success">Brak pilnych</span>
            }
          </div>
          <span class="kpi-foot">Gotowe instrukcje naprawy krok po kroku</span>
        </div>

        <div class="card kpi-card">
          <span class="kpi-label">Zablokowane ataki botów</span>
          <div class="kpi-value-row">
            <span class="kpi-value">{{ state.totalBlockedBots() | number }}</span>
            <span class="badge badge-info">Ostatnie 30 dni</span>
          </div>
          <span class="kpi-foot">Ochrona przed przestojami w sprzedaży</span>
        </div>

        <div class="card kpi-card">
          <span class="kpi-label">Zgodność RODO / NIS2</span>
          <div class="kpi-value-row">
            <span class="kpi-value">{{ state.compliancePercent() }}%</span>
            <span class="badge badge-info">
              {{ state.currentPlan() === 'pro' ? 'Pakiet Pro (' + state.remainingProHours() + 'h)' : 'Pakiet Basic' }}
            </span>
          </div>
          <span class="kpi-foot">Ochrona danych Twoich klientów</span>
        </div>
      </div>

      <div class="dashboard-split">
        <div class="card">
          <div class="section-head">
            <div>
              <h2>Najważniejsze rzeczy do zrobienia</h2>
              <p class="section-sub">Krótkie podsumowanie zagrożeń bez technicznego żargonu.</p>
            </div>
            <a routerLink="/reports" class="btn btn-outline">Wszystkie raporty</a>
          </div>

          @if (topFindings().length === 0) {
            <div class="empty-state">
              <strong>Wszystko w porządku!</strong>
              <p>Twoje sklepy są w pełni bezpieczne i nie wymagają żadnych działań.</p>
            </div>
          } @else {
            <div class="alert-list">
              @for (item of topFindings(); track item.id) {
                <div class="alert-item" [class.alert-critical]="item.severity === 'critical'">
                  <div class="alert-main">
                    <div class="alert-badges">
                      <span
                        class="badge"
                        [class.badge-critical]="item.severity === 'critical'"
                        [class.badge-high]="item.severity === 'high'"
                        [class.badge-medium]="item.severity === 'medium'"
                      >
                        {{ item.severity === 'critical' ? 'PILNE' : item.severity === 'high' ? 'Ważne' : 'Średnie' }}
                      </span>
                      <span class="store-tag">{{ getStoreDomain(item.storeId) }}</span>
                    </div>
                    <h3>{{ item.businessTitle }}</h3>
                    <p class="alert-desc">{{ item.businessSummary }}</p>
                    <div class="risk-pill">
                      <strong>Ryzyko:</strong> {{ item.financialRiskPln }}
                    </div>
                  </div>
                  <div class="alert-actions">
                    @if (state.currentPlan() === 'pro') {
                      <button class="btn btn-primary" (click)="state.resolveFinding(item.id, true)">
                        Zleć ekspertowi (-0.5h)
                      </button>
                    }
                    <button class="btn btn-success-soft" (click)="state.resolveFinding(item.id, false)">
                      Oznacz jako naprawione
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <div class="side-stack">
          <div class="card promo-audit">
            <span class="badge badge-info">USŁUGA JEDNORAZOWA</span>
            <h3>Otwierasz sklep lub planujesz kampanię?</h3>
            <p>Zamów jednorazowy <strong>Audyt bezpieczeństwa przed startem</strong> i upewnij się, że płatności i RODO są w 100% gotowe.</p>
            <a routerLink="/billing" class="btn btn-primary full-btn">Zobacz usługi jednorazowe</a>
          </div>

          <div class="card emergency-card">
            <div class="emergency-badge">POMOC EKSPERTÓW 24/7</div>
            <h3>Sklep nie działa lub podejrzewasz włamanie?</h3>
            <p>Pogotowie Ratunkowe SecuShop reaguje w 15 minut i usuwa skutki ataku.</p>
            <a routerLink="/incident-response" class="btn btn-danger full-btn">
              Zgłoś incydent teraz
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page { display: flex; flex-direction: column; gap: 18px; }
    .page-header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px;
      h1 { font-size: 24px; font-weight: 700; }
    }
    .subtitle { color: var(--text-secondary); margin-top: 4px; font-size: 14px; }
    .header-actions { display: flex; gap: 10px; flex-wrap: wrap; }

    .critical-banner {
      display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
      background: linear-gradient(135deg, #fef2f2 0%, #fff 100%);
      border: 2px solid #fca5a5;
    }
    .cb-text {
      display: flex; align-items: flex-start; gap: 12px; flex: 1; min-width: 240px;
      strong { display: block; color: #991b1b; font-size: 15px; }
      p { font-size: 13px; color: var(--text-secondary); margin-top: 2px; }
    }
    .cb-actions { display: flex; gap: 10px; flex-wrap: wrap; }

    .scan-box {
      border-color: #bfdbfe; background: #f8fbff; display: flex; flex-direction: column; gap: 10px;
    }
    .scan-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .progress-track { height: 8px; background: #dbeafe; border-radius: 999px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--primary); transition: width 0.25s ease; }
    .scan-step { font-size: 13px; color: var(--text-secondary); }

    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    .kpi-card { display: flex; flex-direction: column; gap: 8px; }
    .kpi-label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
    .kpi-value-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .kpi-value { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; }
    .kpi-foot { font-size: 12px; color: var(--text-muted); }
    .text-success { color: var(--success); }
    .text-warning { color: var(--warning); }
    .text-danger { color: var(--danger); }

    .dashboard-split {
      display: grid; grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr); gap: 20px; align-items: start;
    }
    @media (max-width: 1024px) {
      .dashboard-split { grid-template-columns: 1fr; }
    }

    .section-head {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 16px; flex-wrap: wrap;
      h2 { font-size: 17px; font-weight: 700; }
    }
    .section-sub { font-size: 13px; color: var(--text-secondary); margin-top: 3px; }

    .alert-list { display: flex; flex-direction: column; gap: 14px; }
    .alert-item {
      border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 16px;
      display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; background: #fcfdff;
      &.alert-critical { border-left: 5px solid var(--danger); background: #fffafa; }
    }
    .alert-main { flex: 1; min-width: 240px; display: flex; flex-direction: column; gap: 8px; }
    .alert-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .store-tag { font-size: 12px; font-weight: 600; color: var(--text-secondary); }
    .alert-main h3 { font-size: 15px; font-weight: 700; }
    .alert-desc { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }
    .risk-pill {
      font-size: 12px; background: #fff7ed; color: #9a3412;
      padding: 6px 10px; border-radius: var(--radius-sm); display: inline-block; width: fit-content;
    }
    .alert-actions { display: flex; flex-direction: column; gap: 8px; justify-content: center; }

    .side-stack { display: flex; flex-direction: column; gap: 16px; }
    .full-btn { width: 100%; margin-top: 4px; }
    .promo-audit {
      display: flex; flex-direction: column; gap: 10px;
      background: linear-gradient(135deg, #eff6ff 0%, #ffffff 100%); border-color: #bfdbfe;
      h3 { font-size: 16px; font-weight: 700; }
      p { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }
    }
    .emergency-card {
      background: linear-gradient(135deg, #fff1f2 0%, #ffffff 100%); border-color: #fecdd3;
      display: flex; flex-direction: column; gap: 10px;
      h3 { font-size: 16px; font-weight: 700; color: #9f1239; }
      p { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }
    }
    .emergency-badge { font-size: 11px; font-weight: 800; letter-spacing: 0.05em; color: #be123c; }
    .empty-state {
      text-align: center; padding: 32px 16px; color: var(--text-secondary);
      strong { display: block; color: var(--success); margin-bottom: 4px; }
    }
  `],
})
export class DashboardComponent implements OnDestroy {
  readonly state = inject(SecushopStateService);

  readonly scanning = signal(false);
  readonly scanProgress = signal(0);
  readonly scanStepText = signal('');
  private timerId: ReturnType<typeof setInterval> | null = null;

  readonly topFindings = computed(() =>
    this.state.filteredFindings().filter((f) => f.severity !== 'resolved').slice(0, 3)
  );

  getStoreDomain(storeId: string): string {
    return this.state.stores().find((s) => s.id === storeId)?.domain ?? '';
  }

  runQuickScan(): void {
    if (this.scanning()) return;
    this.scanning.set(true);
    this.scanProgress.set(20);
    const steps = [
      '1/4 Łączenie ze sklepem bez obciążania strony...',
      '2/4 Sprawdzanie wtyczek, płatności i certyfikatu SSL...',
      '3/4 Tłumaczenie wyników na proste zalecenia biznesowe...',
      '4/4 Gotowe! Raport bezpieczeństwa został zaktualizowany.',
    ];
    this.scanStepText.set(steps[0]);

    let idx = 1;
    this.timerId = setInterval(() => {
      if (idx < steps.length) {
        this.scanStepText.set(steps[idx]);
        this.scanProgress.set(Math.min(100, (idx + 1) * 25));
        idx++;
      } else {
        if (this.timerId) clearInterval(this.timerId);
        this.timerId = null;
        this.scanning.set(false);
        this.state.markStoreScanned(this.state.selectedStoreId());
      }
    }, 500);
  }

  ngOnDestroy(): void {
    if (this.timerId) clearInterval(this.timerId);
  }
}
