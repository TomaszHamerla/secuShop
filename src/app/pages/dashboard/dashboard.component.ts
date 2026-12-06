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
          <h1>Pulpit Bezpieczeństwa — Ochrona 360°</h1>
          <p class="subtitle">
            „Święty spokój” dla mikrofirm i MŚP (WooCommerce / PrestaShop) bez własnego działu IT — tłumaczenie zagrożeń w &lt; 2 s.
          </p>
        </div>
        <div class="header-actions">
          <button class="btn btn-primary" [disabled]="scanning()" (click)="runQuickScan()">
            {{ scanning() ? 'Skanowanie w toku...' : 'Uruchom szybki skan teraz' }}
          </button>
          <a routerLink="/incident-response" class="btn btn-danger">Pogotowie Ratunkowe</a>
        </div>
      </div>

      <div class="card value-strip">
        <div class="value-item">
          <span class="badge badge-info">Translation Layer SLA &lt; 2 s</span>
          <span>Automatyczne tłumaczenie surowych logów CVE na ryzyko finansowe w średnio <strong>1.3 s</strong></span>
        </div>
        <div class="value-item">
          <span class="badge badge-success">Ochrona 360°</span>
          <span>Ciągła ochrona przed przestojami w sprzedaży + zgodność <strong>RODO / NIS2</strong></span>
        </div>
      </div>

      @if (scanning() || scanLog().length > 0) {
        <div class="card scan-box">
          <div class="scan-header">
            <div>
              <strong>{{ scanning() ? 'Trwa automatyczny audyt Python/Bash (VPS)' : 'Ostatni skan zakończony pomyślnie' }}</strong>
              <span class="scan-sub">Obciążenie serwera Twojego sklepu: &lt; 0.5% CPU</span>
            </div>
            <span class="badge badge-info">{{ scanProgress() }}%</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" [style.width.%]="scanProgress()"></div>
          </div>
          <div class="scan-logs mono">
            @for (line of scanLog(); track $index) {
              <div class="log-line">{{ line }}</div>
            }
          </div>
        </div>
      }

      <div class="kpi-grid">
        <div class="card kpi-card">
          <span class="kpi-label">Indeks Bezpieczeństwa</span>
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
              {{ state.averageSecurityScore() >= 90 ? 'Chroniony' : state.averageSecurityScore() >= 75 ? 'Wymaga uwagi' : 'Ryzyko' }}
            </span>
          </div>
          <span class="kpi-foot">Średnia ocena dla wybranego widoku sklepów</span>
        </div>

        <div class="card kpi-card">
          <span class="kpi-label">Aktywne Zagrożenia</span>
          <div class="kpi-value-row">
            <span class="kpi-value">{{ state.activeThreatsCount() }}</span>
            @if (state.criticalThreatsCount() > 0) {
              <span class="badge badge-critical">{{ state.criticalThreatsCount() }} krytyczne</span>
            } @else {
              <span class="badge badge-success">Brak krytycznych</span>
            }
          </div>
          <span class="kpi-foot">Przetłumaczone przez warstwę Translation Layer</span>
        </div>

        <div class="card kpi-card">
          <span class="kpi-label">Zablokowane ataki botów</span>
          <div class="kpi-value-row">
            <span class="kpi-value">{{ state.totalBlockedBots() | number }}</span>
            <span class="badge badge-info">Ostatnie 30 dni</span>
          </div>
          <span class="kpi-foot">Automatyczna ochrona koszyka i logowania</span>
        </div>

        <div class="card kpi-card">
          <span class="kpi-label">Zgodność RODO / NIS2</span>
          <div class="kpi-value-row">
            <span class="kpi-value">{{ state.compliancePercent() }}%</span>
            <span class="badge badge-info">
              {{ state.currentPlan() === 'pro' ? 'Pakiet Pro (' + state.remainingProHours() + 'h)' : 'Pakiet Basic' }}
            </span>
          </div>
          <span class="kpi-foot">Gotowość na wymogi prawne e-commerce</span>
        </div>
      </div>

      <div class="dashboard-split">
        <div class="card">
          <div class="section-head">
            <div>
              <h2>Najważniejsze alerty biznesowe (Translation Layer)</h2>
              <p class="section-sub">
                Zamiast surowych logów pokazujemy realny wpływ na sprzedaż i konkretny krok naprawczy.
              </p>
            </div>
            <a routerLink="/reports" class="btn btn-outline">Zobacz wszystkie raporty</a>
          </div>

          @if (topFindings().length === 0) {
            <div class="empty-state">
              <strong>Wszystkie sklepy są w pełni bezpieczne!</strong>
              <p>Nie wykryto żadnych aktywnych luk wymagających Twojej interwencji.</p>
            </div>
          } @else {
            <div class="alert-list">
              @for (item of topFindings(); track item.id) {
                <div class="alert-item">
                  <div class="alert-main">
                    <div class="alert-badges">
                      <span
                        class="badge"
                        [class.badge-critical]="item.severity === 'critical'"
                        [class.badge-high]="item.severity === 'high'"
                        [class.badge-medium]="item.severity === 'medium'"
                      >
                        {{ severityLabel(item.severity) }}
                      </span>
                      <span class="store-tag">{{ getStoreDomain(item.storeId) }}</span>
                      <span class="cve-tag mono">{{ item.cveId }}</span>
                    </div>
                    <h3>{{ item.businessTitle }}</h3>
                    <p class="alert-desc">{{ item.businessSummary }}</p>
                    <div class="risk-pill">
                      <strong>Wpływ biznesowy:</strong> {{ item.financialRiskPln }}
                    </div>
                  </div>
                  <div class="alert-actions">
                    <button class="btn btn-success-soft" (click)="state.resolveFinding(item.id, false)">
                      Oznacz jako naprawione
                    </button>
                    @if (state.currentPlan() === 'pro') {
                      <button class="btn btn-outline" (click)="state.resolveFinding(item.id, true)">
                        Zleć ekspertowi (-0.5h)
                      </button>
                    }
                  </div>
                </div>
              }
            </div>
          }
        </div>

        <div class="side-stack">
          <div class="card">
            <h2>Monitorowane sklepy</h2>
            <p class="section-sub">Status wtyczek integracyjnych i certyfikatów SSL</p>
            <div class="mini-store-list">
              @for (store of state.stores(); track store.id) {
                <div class="mini-store">
                  <div>
                    <div class="mini-store-name">{{ store.domain }}</div>
                    <div class="mini-store-meta">{{ store.engine }} • Skan: {{ store.lastScanAt }}</div>
                  </div>
                  <span
                    class="badge"
                    [class.badge-success]="store.status === 'protected'"
                    [class.badge-warning]="store.status === 'warning'"
                    [class.badge-critical]="store.status === 'critical'"
                  >
                    {{ store.securityScore }}/100
                  </span>
                </div>
              }
            </div>
            <a routerLink="/stores" class="btn btn-outline full-btn">Zarządzaj sklepami</a>
          </div>

          <div class="card emergency-card">
            <div class="emergency-badge">DYŻUR EKSPERTÓW 24/7</div>
            <h3>Podejrzewasz włamanie lub spadek sprzedaży?</h3>
            <p>
              Nasz zespół Incident Response („Pogotowie Ratunkowe”) reaguje w trybie pilnym: usuwa malware,
              ransomware i przywraca sklep do działania.
            </p>
            <a routerLink="/incident-response" class="btn btn-danger full-btn">
              Zgłoś incydent w 30 sekund
            </a>
          </div>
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
    .header-actions { display: flex; gap: 10px; flex-wrap: wrap; }
    .value-strip {
      display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px;
      padding: 12px 18px; background: #f8fbff; border-color: #bfdbfe;
    }
    .value-item {
      display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
      font-size: 13px; color: var(--text-secondary);
    }

    .scan-box {
      border-color: #bfdbfe;
      background: #f8fbff;
      display: flex; flex-direction: column; gap: 12px;
    }
    .scan-header { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .scan-sub { display: block; font-size: 12px; color: var(--text-muted); margin-top: 2px; }
    .progress-track { height: 8px; background: #dbeafe; border-radius: 999px; overflow: hidden; }
    .progress-fill { height: 100%; background: var(--primary); transition: width 0.25s ease; }
    .scan-logs {
      background: #0f172a; color: #e2e8f0; border-radius: var(--radius-md);
      padding: 12px; font-size: 12px; line-height: 1.6; max-height: 130px; overflow-y: auto;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
    }
    .kpi-card { display: flex; flex-direction: column; gap: 8px; }
    .kpi-label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
    .kpi-value-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
    .kpi-value { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; }
    .kpi-foot { font-size: 12px; color: var(--text-muted); }
    .text-success { color: var(--success); }
    .text-warning { color: var(--warning); }
    .text-danger { color: var(--danger); }

    .dashboard-split {
      display: grid;
      grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
      gap: 20px;
      align-items: start;
    }
    @media (max-width: 1024px) {
      .dashboard-split { grid-template-columns: 1fr; }
    }

    .section-head {
      display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 16px;
      flex-wrap: wrap;
      h2 { font-size: 17px; font-weight: 700; }
    }
    .section-sub { font-size: 13px; color: var(--text-secondary); margin-top: 3px; }

    .alert-list { display: flex; flex-direction: column; gap: 14px; }
    .alert-item {
      border: 1px solid var(--border-color); border-radius: var(--radius-md); padding: 16px;
      display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap;
      background: #fcfdff;
    }
    .alert-main { flex: 1; min-width: 240px; display: flex; flex-direction: column; gap: 8px; }
    .alert-badges { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .store-tag { font-size: 12px; font-weight: 600; color: var(--text-secondary); }
    .cve-tag { font-size: 11px; color: var(--text-muted); background: #f1f5f9; padding: 2px 6px; border-radius: 4px; }
    .alert-main h3 { font-size: 15px; font-weight: 700; }
    .alert-desc { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }
    .risk-pill {
      font-size: 12px; background: #fff7ed; color: #9a3412;
      padding: 6px 10px; border-radius: var(--radius-sm); display: inline-block; width: fit-content;
    }
    .alert-actions { display: flex; flex-direction: column; gap: 8px; justify-content: center; }

    .side-stack { display: flex; flex-direction: column; gap: 16px; }
    .mini-store-list { display: flex; flex-direction: column; gap: 10px; margin: 14px 0; }
    .mini-store {
      display: flex; justify-content: space-between; align-items: center; gap: 8px;
      padding: 10px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md);
    }
    .mini-store-name { font-size: 13px; font-weight: 700; }
    .mini-store-meta { font-size: 12px; color: var(--text-muted); }
    .full-btn { width: 100%; margin-top: 4px; }

    .emergency-card {
      background: linear-gradient(135deg, #fff1f2 0%, #ffffff 100%);
      border-color: #fecdd3;
      display: flex; flex-direction: column; gap: 10px;
      h3 { font-size: 16px; font-weight: 700; color: #9f1239; }
      p { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }
    }
    .emergency-badge {
      font-size: 11px; font-weight: 800; letter-spacing: 0.05em; color: #be123c;
    }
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
  readonly scanLog = signal<string[]>([]);
  private timerId: ReturnType<typeof setInterval> | null = null;

  readonly topFindings = computed(() =>
    this.state.filteredFindings().filter((f) => f.severity !== 'resolved').slice(0, 3)
  );

  getStoreDomain(storeId: string): string {
    return this.state.stores().find((s) => s.id === storeId)?.domain ?? '';
  }

  severityLabel(sev: string): string {
    switch (sev) {
      case 'critical':
        return 'Krytyczne';
      case 'high':
        return 'Wysokie';
      case 'medium':
        return 'Średnie';
      default:
        return 'Naprawione';
    }
  }

  runQuickScan(): void {
    if (this.scanning()) return;
    this.scanning.set(true);
    this.scanProgress.set(10);
    const steps = [
      '[VPS-NODE-01] Inicjalizacja lekkiego skanera Python/Bash...',
      '[CVE-SYNC] Pobieranie najnowszej bazy podatności WooCommerce & PrestaShop...',
      '[HTTP-AUDIT] Weryfikacja certyfikatów SSL, nagłówków oraz otwartych katalogów...',
      '[TRANSLATION-LAYER] Przekładanie wyników technicznych na raport biznesowy...',
      '[DONE] Audyt zakończony. Zaktualizowano Indeks Bezpieczeństwa.',
    ];
    this.scanLog.set([steps[0]]);

    let idx = 1;
    this.timerId = setInterval(() => {
      if (idx < steps.length) {
        this.scanLog.update((prev) => [...prev, steps[idx]]);
        this.scanProgress.set(Math.min(100, (idx + 1) * 20));
        idx++;
      } else {
        if (this.timerId) clearInterval(this.timerId);
        this.timerId = null;
        this.scanning.set(false);
        this.state.markStoreScanned(this.state.selectedStoreId());
      }
    }, 550);
  }

  ngOnDestroy(): void {
    if (this.timerId) clearInterval(this.timerId);
  }
}
