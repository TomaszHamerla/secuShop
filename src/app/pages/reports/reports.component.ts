import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Severity } from '../../models/secushop.models';
import { SecushopStateService } from '../../services/secushop-state.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Raporty zagrożeń — prosty język</h1>
          <p class="subtitle">
            Pokazujemy wprost, co zagraża Twojej sprzedaży i co zrobić krok po kroku — bez technicznego żargonu.
          </p>
        </div>

        <button
          class="btn btn-outline"
          (click)="showTechDetails.set(!showTechDetails())"
        >
          {{ showTechDetails() ? 'Ukryj szczegóły dla informatyka' : 'Pokaż szczegóły dla informatyka' }}
        </button>
      </div>

      @if (criticalFindings().length > 0 && severityFilter() !== 'resolved') {
        <div class="card critical-spotlight">
          <div class="spotlight-head">
            <span class="pulse-dot"></span>
            <strong>UWAGA: Wykryto {{ criticalFindings().length }} pilne zagrożenie wymagające reakcji!</strong>
          </div>
          <p>
            Zagrożenia krytyczne mogą prowadzić do strat finansowych lub wycieku danych klientów.
            Możesz od razu zlecić ich usunięcie naszemu ekspertowi lub zgłosić incydent.
          </p>
          <div class="spotlight-actions">
            <button class="btn btn-danger" (click)="severityFilter.set('critical')">
              Pokaż tylko krytyczne ({{ criticalFindings().length }})
            </button>
            <a routerLink="/incident-response" class="btn btn-outline">
              Zgłoś do Pogotowia Ratunkowego
            </a>
          </div>
        </div>
      }

      <div class="card filter-bar">
        <div class="filter-pills">
          <button
            class="pill"
            [class.active]="severityFilter() === 'all'"
            (click)="severityFilter.set('all')"
          >
            Wszystkie ({{ state.filteredFindings().length }})
          </button>
          <button
            class="pill pill-critical"
            [class.active]="severityFilter() === 'critical'"
            (click)="severityFilter.set('critical')"
          >
            Krytyczne ({{ criticalFindings().length }})
          </button>
          <button
            class="pill"
            [class.active]="severityFilter() === 'high'"
            (click)="severityFilter.set('high')"
          >
            Ważne
          </button>
          <button
            class="pill"
            [class.active]="severityFilter() === 'medium'"
            (click)="severityFilter.set('medium')"
          >
            Średnie
          </button>
          <button
            class="pill"
            [class.active]="severityFilter() === 'resolved'"
            (click)="severityFilter.set('resolved')"
          >
            Naprawione
          </button>
        </div>

        <input
          type="search"
          class="search-input"
          placeholder="Szukaj po opisie lub nazwie sklepu..."
          [ngModel]="searchQuery()"
          (ngModelChange)="searchQuery.set($event)"
        />
      </div>

      <div class="findings-list">
        @for (item of visibleFindings(); track item.id) {
          <div
            class="card finding-card"
            [class.critical-card]="item.severity === 'critical'"
            [class.high-card]="item.severity === 'high'"
            [class.resolved-card]="item.severity === 'resolved'"
          >
            <div class="finding-top">
              <div class="finding-meta">
                @if (item.severity === 'critical') {
                  <span class="badge badge-critical">PILNE / KRYTYCZNE</span>
                } @else {
                  <span
                    class="badge"
                    [class.badge-high]="item.severity === 'high'"
                    [class.badge-medium]="item.severity === 'medium'"
                    [class.badge-resolved]="item.severity === 'resolved'"
                  >
                    {{ severityLabel(item.severity) }}
                  </span>
                }
                <span class="store-name">{{ getStoreDomain(item.storeId) }}</span>
                <span class="detected-at">• Wykryto: {{ item.detectedAt }}</span>
              </div>

              @if (item.severity !== 'resolved') {
                <span class="fix-time">Czas naprawy: ~{{ item.estimatedFixMinutes }} min</span>
              }
            </div>

            <div class="business-view">
              <h2>{{ item.businessTitle }}</h2>
              <p class="summary">{{ item.businessSummary }}</p>

              <div class="impact-grid">
                <div class="impact-box risk-box">
                  <span class="impact-label">Co grozi Twojemu sklepowi?</span>
                  <strong>{{ item.financialRiskPln }}</strong>
                </div>
                <div class="impact-box">
                  <span class="impact-label">Prawo i zaufanie klientów (RODO / NIS2)</span>
                  <strong>{{ item.regulatoryImpact }}</strong>
                </div>
              </div>

              <div class="action-box">
                <span class="action-label">Co należy zrobić:</span>
                <p>{{ item.actionStep }}</p>
              </div>
            </div>

            @if (showTechDetails()) {
              <div class="tech-drawer">
                <div class="tech-header">
                  <span>Komponent: <strong class="mono">{{ item.componentName }}</strong></span>
                  <span>Kod podatności: <strong class="mono">{{ item.cveId }} (CVSS {{ item.cvssScore }})</strong></span>
                </div>
                <pre class="raw-log mono">{{ item.rawScannerLog }}</pre>
              </div>
            }

            <div class="finding-footer">
              @if (item.severity === 'resolved') {
                <span class="resolved-info">{{ item.fixedBy }}</span>
              } @else {
                <div class="footer-btns">
                  <button class="btn btn-primary" (click)="state.resolveFinding(item.id, true)">
                    Zleć naprawę ekspertowi (-0.5h Pakiet Pro)
                  </button>
                  <button class="btn btn-success-soft" (click)="state.resolveFinding(item.id, false)">
                    Oznacz jako naprawione
                  </button>
                  @if (item.severity === 'critical' || item.severity === 'high') {
                    <a routerLink="/incident-response" class="btn btn-danger">
                      Zgłoś incydent
                    </a>
                  }
                </div>
              }
            </div>
          </div>
        } @empty {
          <div class="card empty">
            Brak raportów w tej kategorii.
          </div>
        }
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

    .critical-spotlight {
      background: linear-gradient(135deg, #fef2f2 0%, #fff 100%);
      border: 2px solid #fca5a5;
      display: flex; flex-direction: column; gap: 10px;
      p { font-size: 14px; color: var(--text-secondary); line-height: 1.5; }
    }
    .spotlight-head {
      display: flex; align-items: center; gap: 10px; color: #991b1b; font-size: 16px;
    }
    .pulse-dot {
      width: 11px; height: 11px; border-radius: 50%; background: #dc2626;
      box-shadow: 0 0 0 4px rgba(220, 38, 38, 0.2); flex-shrink: 0;
    }
    .spotlight-actions { display: flex; gap: 10px; flex-wrap: wrap; }

    .filter-bar {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;
      padding: 14px 18px;
    }
    .filter-pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .pill {
      border: 1px solid var(--border-color); background: #fff; padding: 7px 14px;
      border-radius: 999px; font-size: 13px; font-weight: 600; color: var(--text-secondary); cursor: pointer;
      &.active { background: var(--primary); color: #fff; border-color: var(--primary); }
      &.pill-critical:not(.active) { border-color: #fca5a5; color: #b91c1c; background: #fef2f2; }
    }
    .search-input {
      padding: 8px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md);
      min-width: 240px; font-size: 14px;
    }

    .findings-list { display: flex; flex-direction: column; gap: 16px; }
    .finding-card { display: flex; flex-direction: column; gap: 14px; }
    .critical-card {
      border: 1px solid #fca5a5;
      border-left: 6px solid var(--danger);
      background: linear-gradient(180deg, #fffafa 0%, #ffffff 35%);
    }
    .high-card { border-left: 5px solid #ea580c; }
    .resolved-card { opacity: 0.8; background: #fafafa; }

    .finding-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    .finding-meta { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
    .store-name { font-weight: 700; font-size: 13px; }
    .detected-at, .fix-time { font-size: 12px; color: var(--text-muted); }

    .business-view {
      display: flex; flex-direction: column; gap: 12px;
      h2 { font-size: 18px; font-weight: 700; }
    }
    .summary { font-size: 14px; color: var(--text-secondary); line-height: 1.55; }
    .impact-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
    .impact-box {
      background: #f8fafc; border: 1px solid var(--border-color); border-radius: var(--radius-md);
      padding: 12px; display: flex; flex-direction: column; gap: 4px;
      strong { font-size: 13px; }
    }
    .risk-box { background: #fff7ed; border-color: #fed7aa; strong { color: #9a3412; } }
    .impact-label { font-size: 12px; color: var(--text-muted); font-weight: 600; }
    .action-box {
      background: #eff6ff; border: 1px solid #bfdbfe; border-radius: var(--radius-md); padding: 12px 14px;
      p { font-size: 14px; color: #1e3a8a; margin-top: 4px; font-weight: 600; }
    }
    .action-label { font-size: 12px; font-weight: 700; color: var(--primary); text-transform: uppercase; }

    .tech-drawer {
      background: #0f172a; color: #e2e8f0; padding: 12px 14px; border-radius: var(--radius-md);
      display: flex; flex-direction: column; gap: 8px;
    }
    .tech-header { display: flex; flex-wrap: wrap; gap: 16px; font-size: 12px; color: #94a3b8; strong { color: #f8fafc; } }
    .raw-log { font-size: 12px; color: #38bdf8; white-space: pre-wrap; margin: 0; }

    .finding-footer {
      display: flex; justify-content: flex-start; align-items: center; padding-top: 10px;
      border-top: 1px solid var(--border-color);
    }
    .footer-btns { display: flex; gap: 10px; flex-wrap: wrap; }
    .resolved-info { font-size: 13px; font-weight: 600; color: var(--success); }
    .empty { text-align: center; color: var(--text-muted); padding: 36px; }
  `],
})
export class ReportsComponent {
  readonly state = inject(SecushopStateService);

  readonly showTechDetails = signal(false);
  readonly severityFilter = signal<'all' | Severity>('all');
  readonly searchQuery = signal('');

  readonly criticalFindings = computed(() =>
    this.state.filteredFindings().filter((f) => f.severity === 'critical')
  );

  readonly visibleFindings = computed(() => {
    const sev = this.severityFilter();
    const q = this.searchQuery().toLowerCase().trim();
    const list = this.state.filteredFindings().filter((f) => {
      if (sev !== 'all' && f.severity !== sev) return false;
      if (!q) return true;
      return (
        f.businessTitle.toLowerCase().includes(q) ||
        f.businessSummary.toLowerCase().includes(q) ||
        this.getStoreDomain(f.storeId).toLowerCase().includes(q)
      );
    });
    // Sort critical first
    const order: Record<Severity, number> = { critical: 0, high: 1, medium: 2, resolved: 3 };
    return [...list].sort((a, b) => order[a.severity] - order[b.severity]);
  });

  getStoreDomain(storeId: string): string {
    return this.state.stores().find((s) => s.id === storeId)?.domain ?? '';
  }

  severityLabel(sev: Severity): string {
    switch (sev) {
      case 'critical':
        return 'Krytyczne';
      case 'high':
        return 'Ważne';
      case 'medium':
        return 'Średnie';
      case 'resolved':
        return 'Naprawione';
    }
  }
}
