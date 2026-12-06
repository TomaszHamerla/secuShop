import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { StoreEngine } from '../../models/secushop.models';
import { SecushopStateService } from '../../services/secushop-state.service';

@Component({
  selector: 'app-stores',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Monitorowane Sklepy i Integracje</h1>
          <p class="subtitle">
            Lekkie wtyczki i skrypty dla WooCommerce oraz PrestaShop — monitoring 24/7 bez obciążania serwera sklepu.
          </p>
        </div>
        <button class="btn btn-primary" (click)="showAddForm.set(!showAddForm())">
          {{ showAddForm() ? 'Zamknij formularz' : '+ Podłącz nowy sklep' }}
        </button>
      </div>

      @if (showAddForm()) {
        <form class="card add-form" (ngSubmit)="submitNewStore()">
          <h2>Podłącz nowy sklep do monitoringu SecuShop</h2>
          <div class="form-grid">
            <div class="field">
              <label for="storeName">Nazwa sklepu</label>
              <input
                id="storeName"
                type="text"
                required
                placeholder="np. Sportowy Świat"
                [(ngModel)]="newName"
                name="newName"
              />
            </div>

            <div class="field">
              <label for="storeDomain">Domena sklepu</label>
              <input
                id="storeDomain"
                type="text"
                required
                placeholder="np. sportowyswiat.pl"
                [(ngModel)]="newDomain"
                name="newDomain"
              />
            </div>

            <div class="field">
              <label for="storeEngine">Silnik e-commerce</label>
              <select id="storeEngine" [(ngModel)]="newEngine" name="newEngine">
                <option value="WooCommerce">WooCommerce (WordPress)</option>
                <option value="PrestaShop">PrestaShop</option>
              </select>
            </div>

            <div class="field">
              <label for="partnerAgency">Agencja partnerska (opcjonalnie)</label>
              <input
                id="partnerAgency"
                type="text"
                placeholder="np. WebCraft Studio"
                [(ngModel)]="newPartner"
                name="newPartner"
              />
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary">Dodaj i wygeneruj klucz integracji</button>
            <button type="button" class="btn btn-outline" (click)="showAddForm.set(false)">Anuluj</button>
          </div>
        </form>
      }

      <div class="stores-grid">
        @for (store of state.stores(); track store.id) {
          <div class="card store-card">
            <div class="store-head">
              <div>
                <div class="store-title-row">
                  <h2>{{ store.name }}</h2>
                  <span
                    class="badge"
                    [class.badge-success]="store.status === 'protected'"
                    [class.badge-warning]="store.status === 'warning'"
                    [class.badge-critical]="store.status === 'critical'"
                  >
                    Indeks {{ store.securityScore }}/100
                  </span>
                </div>
                <div class="store-domain">{{ store.domain }}</div>
              </div>
              <span class="engine-pill">{{ store.engine }}</span>
            </div>

            <div class="metrics-row">
              <div class="metric">
                <span>Wersja silnika</span>
                <strong>{{ store.engineVersion }}</strong>
              </div>
              <div class="metric">
                <span>Certyfikat SSL</span>
                <strong class="text-success">Aktywny (do {{ store.sslExpiresAt }})</strong>
              </div>
              <div class="metric">
                <span>Obciążenie CPU</span>
                <strong>{{ store.serverLoadPercent }}% (Lekki agent)</strong>
              </div>
              <div class="metric">
                <span>Zablokowane boty</span>
                <strong>{{ store.blockedBots30d }} / 30 dni</strong>
              </div>
            </div>

            @if (store.partnerAgency) {
              <div class="partner-bar">
                Opieka partnerska (Agencja): <strong>{{ store.partnerAgency }}</strong>
              </div>
            }

            <div class="integration-box">
              <div class="integration-label">Klucz wtyczki SecuShop ({{ store.engine }}):</div>
              <div class="key-row">
                <code class="mono">{{ store.integrationKey }}</code>
                <button class="btn btn-outline btn-sm" (click)="copyKey(store.integrationKey)">Kopiuj</button>
              </div>
            </div>

            <div class="store-actions">
              <span class="last-scan">Ostatni skan: {{ store.lastScanAt }}</span>
              <button class="btn btn-primary btn-sm" (click)="state.markStoreScanned(store.id)">
                Skanuj teraz
              </button>
            </div>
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

    .add-form {
      display: flex; flex-direction: column; gap: 16px; border-color: #bfdbfe; background: #f8fbff;
      h2 { font-size: 17px; font-weight: 700; }
    }
    .form-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px;
    }
    .field {
      display: flex; flex-direction: column; gap: 6px;
      label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
      input, select {
        padding: 9px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md);
        font-size: 14px; background: #fff;
      }
    }
    .form-actions { display: flex; gap: 10px; }

    .stores-grid {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); gap: 18px;
    }
    .store-card { display: flex; flex-direction: column; gap: 14px; }
    .store-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
    .store-title-row { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; h2 { font-size: 17px; font-weight: 700; } }
    .store-domain { font-size: 13px; color: var(--primary); font-weight: 600; margin-top: 2px; }
    .engine-pill {
      font-size: 12px; font-weight: 700; background: #f1f5f9; color: var(--text-primary);
      padding: 4px 10px; border-radius: var(--radius-sm);
    }

    .metrics-row {
      display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;
      background: #f8fafc; padding: 12px; border-radius: var(--radius-md); border: 1px solid var(--border-color);
    }
    .metric {
      display: flex; flex-direction: column; gap: 2px;
      span { font-size: 11px; color: var(--text-muted); }
      strong { font-size: 13px; }
    }
    .text-success { color: var(--success); }

    .partner-bar {
      font-size: 12px; color: var(--text-secondary); background: #eff6ff;
      padding: 7px 10px; border-radius: var(--radius-sm);
    }

    .integration-box {
      display: flex; flex-direction: column; gap: 6px;
    }
    .integration-label { font-size: 12px; color: var(--text-muted); font-weight: 600; }
    .key-row {
      display: flex; align-items: center; justify-content: space-between; gap: 8px;
      background: #0f172a; color: #e2e8f0; padding: 8px 12px; border-radius: var(--radius-md);
      code { font-size: 12px; overflow: hidden; text-overflow: ellipsis; }
    }
    .btn-sm { padding: 5px 10px; font-size: 12px; }

    .store-actions {
      display: flex; justify-content: space-between; align-items: center; padding-top: 8px;
      border-top: 1px solid var(--border-color);
    }
    .last-scan { font-size: 12px; color: var(--text-muted); }
  `],
})
export class StoresComponent {
  readonly state = inject(SecushopStateService);
  readonly showAddForm = signal(false);

  newName = '';
  newDomain = '';
  newEngine: StoreEngine = 'WooCommerce';
  newPartner = '';

  submitNewStore(): void {
    if (!this.newName.trim() || !this.newDomain.trim()) return;
    this.state.addStore({
      name: this.newName,
      domain: this.newDomain,
      engine: this.newEngine,
      partnerAgency: this.newPartner,
    });
    this.newName = '';
    this.newDomain = '';
    this.newPartner = '';
    this.showAddForm.set(false);
  }

  copyKey(key: string): void {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(key).catch(() => {});
    }
    this.state.showToast(`Skopiowano klucz integracji: ${key}`, 'info');
  }
}
