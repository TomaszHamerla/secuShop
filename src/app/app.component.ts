import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SecushopStateService } from './services/secushop-state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="shell" [class.sidebar-open]="mobileMenuOpen()">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-logo" aria-hidden="true">S</div>
          <div>
            <div class="brand-name">SecuShop</div>
            <div class="brand-tag">SaaS Security MŚP</div>
          </div>
        </div>

        <nav class="nav" (click)="mobileMenuOpen.set(false)">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
            <span>Pulpit</span>
          </a>
          <a routerLink="/reports" routerLinkActive="active" class="nav-link">
            <span>Raporty (Translation Layer)</span>
            @if (state.activeThreatsCount() > 0) {
              <span class="nav-count">{{ state.activeThreatsCount() }}</span>
            }
          </a>
          <a routerLink="/stores" routerLinkActive="active" class="nav-link">
            <span>Sklepy i Integracje</span>
          </a>
          <a routerLink="/incident-response" routerLinkActive="active" class="nav-link nav-emergency">
            <span>Pogotowie Ratunkowe</span>
          </a>
          <a routerLink="/billing" routerLinkActive="active" class="nav-link">
            <span>Subskrypcja i RODO/NIS2</span>
          </a>
          <a routerLink="/partners" routerLinkActive="active" class="nav-link">
            <span>MRR, BEP i Partnerzy B2B2B</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="plan-pill">
            <span>Aktywny plan:</span>
            <strong>
              {{
                state.currentPlan() === 'pro'
                  ? 'Pakiet Pro (' + state.proPricePln() + ' PLN)'
                  : 'Pakiet Basic (' + state.basicPricePln() + ' PLN)'
              }}
            </strong>
          </div>
          <div class="vps-status">
            <span class="dot"></span>
            Skanery VPS: Online (24/7)
          </div>
        </div>
      </aside>

      <div class="main-wrap">
        <header class="topbar">
          <button
            class="menu-toggle"
            type="button"
            aria-label="Otwórz menu"
            (click)="mobileMenuOpen.set(!mobileMenuOpen())"
          >
            ☰
          </button>

          <div class="store-selector">
            <label for="globalStoreSelect">Zakres widoku:</label>
            <select
              id="globalStoreSelect"
              [ngModel]="state.selectedStoreId()"
              (ngModelChange)="state.selectedStoreId.set($event)"
            >
              <option value="all">Wszystkie sklepy ({{ state.stores().length }})</option>
              @for (s of state.stores(); track s.id) {
                <option [value]="s.id">{{ s.domain }} ({{ s.engine }})</option>
              }
            </select>
          </div>

          <div class="topbar-right">
            <span class="user-chip">Właściciel sklepu (Demo)</span>
          </div>
        </header>

        <main class="content">
          <router-outlet />
        </main>
      </div>

      @if (state.toasts().length > 0) {
        <div class="toast-stack" role="status" aria-live="polite">
          @for (toast of state.toasts(); track toast.id) {
            <div class="toast" [class]="'toast-' + toast.type">
              {{ toast.text }}
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .shell {
      display: flex;
      min-height: 100vh;
    }

    .sidebar {
      width: 268px;
      background: var(--bg-sidebar);
      color: #f8fafc;
      display: flex;
      flex-direction: column;
      padding: 20px 14px;
      flex-shrink: 0;
      position: sticky;
      top: 0;
      height: 100vh;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 4px 8px 22px;
      border-bottom: 1px solid #1e293b;
    }

    .brand-logo {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      display: grid;
      place-items: center;
      font-weight: 800;
      font-size: 20px;
      color: #fff;
    }

    .brand-name {
      font-size: 18px;
      font-weight: 800;
      letter-spacing: -0.02em;
    }

    .brand-tag {
      font-size: 11px;
      color: #94a3b8;
    }

    .nav {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin-top: 20px;
      flex: 1;
    }

    .nav-link {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 11px 12px;
      border-radius: var(--radius-md);
      color: #cbd5e1;
      text-decoration: none;
      font-size: 14px;
      font-weight: 600;
      transition: background-color 0.15s ease, color 0.15s ease;

      &:hover {
        background: var(--bg-sidebar-hover);
        color: #ffffff;
      }

      &.active {
        background: var(--primary);
        color: #ffffff;
      }
    }

    .nav-emergency.active {
      background: var(--danger);
    }

    .nav-count {
      background: #ef4444;
      color: #fff;
      font-size: 11px;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 999px;
    }

    .sidebar-footer {
      border-top: 1px solid #1e293b;
      padding-top: 14px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .plan-pill {
      background: #1e293b;
      border-radius: var(--radius-md);
      padding: 10px 12px;
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 12px;
      color: #94a3b8;

      strong {
        color: #f8fafc;
        font-size: 13px;
      }
    }

    .vps-status {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: #94a3b8;
      padding: 0 4px;
    }

    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #10b981;
    }

    .main-wrap {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .topbar {
      height: 62px;
      background: var(--bg-surface);
      border-bottom: 1px solid var(--border-color);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      gap: 16px;
      position: sticky;
      top: 0;
      z-index: 20;
    }

    .menu-toggle {
      display: none;
      background: #f1f5f9;
      border: 1px solid var(--border-color);
      border-radius: var(--radius-sm);
      padding: 6px 10px;
      font-size: 18px;
      cursor: pointer;
    }

    .store-selector {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: var(--text-secondary);

      select {
        padding: 7px 12px;
        border: 1px solid var(--border-color);
        border-radius: var(--radius-md);
        font-size: 13px;
        font-weight: 600;
        background: #f8fafc;
      }
    }

    .user-chip {
      font-size: 13px;
      font-weight: 600;
      color: var(--text-secondary);
      background: #f1f5f9;
      padding: 6px 12px;
      border-radius: 999px;
    }

    .content {
      padding: 24px;
      max-width: 1320px;
      width: 100%;
      margin: 0 auto;
    }

    .toast-stack {
      position: fixed;
      bottom: 20px;
      right: 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
      z-index: 50;
      max-width: 360px;
    }

    .toast {
      padding: 12px 16px;
      border-radius: var(--radius-md);
      color: #fff;
      font-size: 13px;
      font-weight: 600;
      box-shadow: var(--shadow-md);
    }

    .toast-success { background: #059669; }
    .toast-info { background: #2563eb; }
    .toast-warning { background: #d97706; }

    @media (max-width: 860px) {
      .menu-toggle { display: inline-flex; }
      .sidebar {
        position: fixed;
        left: -280px;
        z-index: 40;
        transition: left 0.2s ease;
      }
      .shell.sidebar-open .sidebar {
        left: 0;
      }
      .topbar { padding: 0 14px; }
      .content { padding: 16px; }
      .user-chip { display: none; }
    }
  `],
})
export class AppComponent {
  readonly state = inject(SecushopStateService);
  readonly mobileMenuOpen = signal(false);
}
