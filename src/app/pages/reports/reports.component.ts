import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Severity } from '../../models/secushop.models';
import { SecushopStateService } from '../../services/secushop-state.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Raporty i Translation Layer</h1>
          <p class="subtitle">
            Przełączaj się między prostym językiem korzyści biznesowych a surowymi logami technicznymi (CVE).
          </p>
        </div>

        <div class="mode-switch">
          <button
            class="switch-btn"
            [class.active]="viewMode() === 'business'"
            (click)="viewMode.set('business')"
          >
            Język Biznesowy (Translation Layer)
          </button>
          <button
            class="switch-btn"
            [class.active]="viewMode() === 'technical'"
            (click)="viewMode.set('technical')"
          >
            Widok Techniczny (CVE / Logi)
          </button>
        </div>
      </div>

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
            class="pill"
            [class.active]="severityFilter() === 'critical'"
            (click)="severityFilter.set('critical')"
          >
            Krytyczne
          </button>
          <button
            class="pill"
            [class.active]="severityFilter() === 'high'"
            (click)="severityFilter.set('high')"
          >
            Wysokie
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
          placeholder="Szukaj po frazie, wtyczce lub CVE..."
          [ngModel]="searchQuery()"
          (ngModelChange)="searchQuery.set($event)"
        />
      </div>

      <div class="findings-list">
        @for (item of visibleFindings(); track item.id) {
          <div class="card finding-card" [class.resolved-card]="item.severity === 'resolved'">
            <div class="finding-top">
              <div class="finding-meta">
                <span
                  class="badge"
                  [class.badge-critical]="item.severity === 'critical'"
                  [class.badge-high]="item.severity === 'high'"
                  [class.badge-medium]="item.severity === 'medium'"
                  [class.badge-resolved]="item.severity === 'resolved'"
                >
                  {{ severityLabel(item.severity) }}
                </span>
                <span class="badge badge-info">{{ item.category }}</span>
                <span class="store-name">{{ getStoreDomain(item.storeId) }}</span>
                <span class="detected-at">Wykryto: {{ item.detectedAt }}</span>
                <span class="badge badge-success">Translation Layer: {{ item.translationLatencySec }} s (&lt; 2s)</span>
              </div>

              @if (item.severity !== 'resolved') {
                <span class="fix-time">Szacowany czas naprawy: ~{{ item.estimatedFixMinutes }} min</span>
              }
            </div>

            @if (viewMode() === 'business') {
              <div class="business-view">
                <h2>{{ item.businessTitle }}</h2>
                <p class="summary">{{ item.businessSummary }}</p>

                <div class="impact-grid">
                  <div class="impact-box">
                    <span class="impact-label">Ryzyko finansowe</span>
                    <strong>{{ item.financialRiskPln }}</strong>
                  </div>
                  <div class="impact-box">
                    <span class="impact-label">Wpływ prawny (RODO / NIS2)</span>
                    <strong>{{ item.regulatoryImpact }}</strong>
                  </div>
                </div>

                <div class="action-box">
                  <span class="action-label">Co należy zrobić (krok po kroku):</span>
                  <p>{{ item.actionStep }}</p>
                </div>
              </div>
            } @else {
              <div class="tech-view">
                <div class="tech-header">
                  <div>
                    <span class="tech-label">Komponent:</span>
                    <strong class="mono">{{ item.componentName }}</strong>
                  </div>
                  <div>
                    <span class="tech-label">Identyfikator:</span>
                    <strong class="mono">{{ item.cveId }} (CVSS {{ item.cvssScore }})</strong>
                  </div>
                </div>
                <pre class="raw-log mono">{{ item.rawScannerLog }}</pre>
                <p class="tech-note">
                  Wskazówka: Przełącz na „Język Biznesowy”, aby zobaczyć przełożenie tego logu na ryzyko finansowe.
                </p>
              </div>
            }

            <div class="finding-footer">
              @if (item.severity === 'resolved') {
                <span class="resolved-info">{{ item.fixedBy }}</span>
              } @else {
                <div class="footer-btns">
                  <button class="btn btn-success-soft" (click)="state.resolveFinding(item.id, false)">
                    Oznacz jako naprawione
                  </button>
                  <button class="btn btn-primary" (click)="state.resolveFinding(item.id, true)">
                    Zleć naprawę ekspertowi (-0.5h Pakiet Pro)
                  </button>
                </div>
              }
            </div>
          </div>
        } @empty {
          <div class="card empty">
            Brak raportów spełniających wybrane kryteria filtrowania.
          </div>
        }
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

    .mode-switch {
      display: inline-flex; background: #e2e8f0; padding: 4px; border-radius: var(--radius-md); gap: 4px;
    }
    .switch-btn {
      border: none; background: transparent; padding: 8px 14px; border-radius: var(--radius-sm);
      font-size: 13px; font-weight: 600; color: var(--text-secondary); cursor: pointer;
      &.active { background: #ffffff; color: var(--primary); box-shadow: var(--shadow-sm); }
    }

    .filter-bar {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px;
      padding: 14px 18px;
    }
    .filter-pills { display: flex; flex-wrap: wrap; gap: 8px; }
    .pill {
      border: 1px solid var(--border-color); background: #fff; padding: 6px 12px;
      border-radius: 999px; font-size: 13px; font-weight: 600; color: var(--text-secondary); cursor: pointer;
      &.active { background: var(--primary); color: #fff; border-color: var(--primary); }
    }
    .search-input {
      padding: 8px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md);
      min-width: 240px; font-size: 14px;
    }

    .findings-list { display: flex; flex-direction: column; gap: 16px; }
    .finding-card { display: flex; flex-direction: column; gap: 14px; }
    .resolved-card { opacity: 0.85; background: #fafafa; }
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
    .impact-label { font-size: 12px; color: var(--text-muted); font-weight: 600; }
    .action-box {
      background: #eff6ff; border: 1px solid #bfdbfe; border-radius: var(--radius-md); padding: 12px 14px;
      p { font-size: 14px; color: #1e3a8a; margin-top: 4px; font-weight: 500; }
    }
    .action-label { font-size: 12px; font-weight: 700; color: var(--primary); text-transform: uppercase; }

    .tech-view { display: flex; flex-direction: column; gap: 10px; }
    .tech-header { display: flex; flex-wrap: wrap; gap: 20px; font-size: 13px; }
    .tech-label { color: var(--text-muted); margin-right: 6px; }
    .raw-log {
      background: #0f172a; color: #38bdf8; padding: 14px; border-radius: var(--radius-md);
      font-size: 12px; white-space: pre-wrap; margin: 0; line-height: 1.5;
    }
    .tech-note { font-size: 12px; color: var(--text-muted); }

    .finding-footer {
      display: flex; justify-content: flex-end; align-items: center; padding-top: 8px;
      border-top: 1px solid var(--border-color);
    }
    .footer-btns { display: flex; gap: 10px; flex-wrap: wrap; }
    .resolved-info { font-size: 13px; font-weight: 600; color: var(--success); }
    .empty { text-align: center; color: var(--text-muted); padding: 36px; }
  `],
})
export class ReportsComponent {
  readonly state = inject(SecushopStateService);

  readonly viewMode = signal<'business' | 'technical'>('business');
  readonly severityFilter = signal<'all' | Severity>('all');
  readonly searchQuery = signal('');

  readonly visibleFindings = computed(() => {
    const sev = this.severityFilter();
    const q = this.searchQuery().toLowerCase().trim();
    return this.state.filteredFindings().filter((f) => {
      if (sev !== 'all' && f.severity !== sev) return false;
      if (!q) return true;
      return (
        f.businessTitle.toLowerCase().includes(q) ||
        f.businessSummary.toLowerCase().includes(q) ||
        f.cveId.toLowerCase().includes(q) ||
        f.componentName.toLowerCase().includes(q)
      );
    });
  });

  getStoreDomain(storeId: string): string {
    return this.state.stores().find((s) => s.id === storeId)?.domain ?? '';
  }

  severityLabel(sev: Severity): string {
    switch (sev) {
      case 'critical':
        return 'Krytyczne';
      case 'high':
        return 'Wysokie';
      case 'medium':
        return 'Średnie';
      case 'resolved':
        return 'Naprawione';
    }
  }
}
