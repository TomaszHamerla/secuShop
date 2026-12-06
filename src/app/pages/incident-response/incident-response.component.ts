import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IncidentTicket } from '../../models/secushop.models';
import { SecushopStateService } from '../../services/secushop-state.service';

@Component({
  selector: 'app-incident-response',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page">
      <div class="page-header">
        <div>
          <h1>Pogotowie Ratunkowe</h1>
          <p class="subtitle">
            Pilna pomoc naszego zespołu w razie włamania, wirusów lub zablokowania sklepu.
          </p>
        </div>
        <div class="sla-pill">
          Dyżur 24/7: <strong>Adrian Kacorzyk</strong> • Czas reakcji: <strong>15 min</strong>
        </div>
      </div>

      <div class="tabs-bar">
        <button
          class="tab-btn"
          [class.active]="activeTab() === 'new'"
          (click)="activeTab.set('new')"
        >
          Zgłoś nowy incydent
        </button>
        <button
          class="tab-btn"
          [class.active]="activeTab() === 'list'"
          (click)="activeTab.set('list')"
        >
          Moje zgłoszenia ({{ state.incidents().length }})
        </button>
      </div>

      @if (activeTab() === 'new') {
        <form class="card ir-form" (ngSubmit)="submit()">
          <h2>Opisz problem — zajmiemy się resztą</h2>
          <p class="form-desc">
            Zauważyłeś dziwne przekierowania, zmianę cen lub brak dostępu do sklepu? Wyślij zgłoszenie w 30 sekund.
          </p>

          <div class="form-grid">
            <div class="field">
              <label for="incStore">Którego sklepu dotyczy problem?</label>
              <select id="incStore" [(ngModel)]="storeId" name="storeId" required>
                @for (s of state.stores(); track s.id) {
                  <option [value]="s.id">{{ s.name }} ({{ s.domain }})</option>
                }
              </select>
            </div>

            <div class="field">
              <label for="incType">Co się dzieje?</label>
              <select id="incType" [(ngModel)]="type" name="type">
                <option value="Włamanie / Zmiana cen">Włamanie / Zmiana cen produktów</option>
                <option value="Malware / Przekierowania">Wirus / Przekierowania klientów</option>
                <option value="Ransomware">Zablokowane pliki (Ransomware)</option>
                <option value="Atak botów / DDoS">Sklep bardzo wolno działa (Atak botów)</option>
              </select>
            </div>

            <div class="field">
              <label for="incPriority">Jak pilna jest sprawa?</label>
              <select id="incPriority" [(ngModel)]="priority" name="priority">
                <option value="Krytyczny (SLA 15 min)">Bardzo pilne — sklep nie sprzedaje (15 min)</option>
                <option value="Wysoki (SLA 2h)">Pilne — podejrzane zachowanie (2h)</option>
              </select>
            </div>
          </div>

          <div class="field">
            <label for="incDesc">Krótki opis własnymi słowami</label>
            <textarea
              id="incDesc"
              rows="4"
              required
              placeholder="Np. Klienci zgłaszają, że po kliknięciu w produkt otwiera się obca strona..."
              [(ngModel)]="description"
              name="description"
            ></textarea>
          </div>

          <button type="submit" class="btn btn-danger">Wyślij pilne zgłoszenie do eksperta</button>
        </form>
      }

      @if (activeTab() === 'list') {
        <div class="tickets-col">
          @for (ticket of state.incidents(); track ticket.id) {
            <div class="card ticket-card">
              <div class="ticket-head">
                <div>
                  <span class="mono ticket-id">{{ ticket.id }}</span>
                  <h3>{{ ticket.type }} — {{ ticket.storeDomain }}</h3>
                </div>
                <span
                  class="badge"
                  [class.badge-success]="ticket.status === 'Zabezpieczono'"
                  [class.badge-warning]="ticket.status !== 'Zabezpieczono'"
                >
                  {{ ticket.status }}
                </span>
              </div>

              <div class="ticket-meta">
                <span>Zgłoszono: {{ ticket.createdAt }}</span>
                <span>•</span>
                <span>{{ ticket.priority }}</span>
                <span>•</span>
                <span>Opiekun: <strong>{{ ticket.assignedSpecialist }}</strong></span>
              </div>

              <p class="ticket-desc">{{ ticket.description }}</p>

              <div class="timeline">
                @for (step of ticket.timeline; track $index) {
                  <div class="tl-step" [class.done]="step.done">
                    <span class="tl-dot"></span>
                    <span class="tl-time">{{ step.time }}</span>
                    <span class="tl-label">{{ step.label }}</span>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .page { display: flex; flex-direction: column; gap: 18px; }
    .page-header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 16px;
      h1 { font-size: 24px; font-weight: 700; }
    }
    .subtitle { color: var(--text-secondary); margin-top: 4px; font-size: 14px; }
    .sla-pill {
      background: #fef2f2; border: 1px solid #fecaca; color: #991b1b;
      padding: 8px 14px; border-radius: var(--radius-md); font-size: 13px;
    }

    .tabs-bar {
      display: flex; flex-wrap: wrap; gap: 8px; border-bottom: 2px solid var(--border-color); padding-bottom: 10px;
    }
    .tab-btn {
      border: 1px solid var(--border-color); background: #fff; padding: 9px 16px;
      border-radius: var(--radius-md); font-size: 14px; font-weight: 600; color: var(--text-secondary); cursor: pointer;
      &.active { background: var(--danger); color: #fff; border-color: var(--danger); }
    }

    .ir-form { display: flex; flex-direction: column; gap: 14px; h2 { font-size: 18px; font-weight: 700; } }
    .form-desc { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    .field {
      display: flex; flex-direction: column; gap: 6px;
      label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
      select, textarea {
        padding: 9px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md);
        font-size: 14px; background: #fff;
      }
    }

    .tickets-col { display: flex; flex-direction: column; gap: 14px; }
    .ticket-card { display: flex; flex-direction: column; gap: 12px; }
    .ticket-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
    .ticket-id { font-size: 12px; color: var(--text-muted); }
    .ticket-head h3 { font-size: 16px; font-weight: 700; margin-top: 2px; }
    .ticket-meta { display: flex; flex-wrap: wrap; gap: 8px; font-size: 12px; color: var(--text-muted); }
    .ticket-desc { font-size: 14px; color: var(--text-secondary); line-height: 1.5; }

    .timeline { display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 1px solid var(--border-color); }
    .tl-step { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--text-muted); &.done { color: var(--text-primary); } }
    .tl-dot { width: 9px; height: 9px; border-radius: 50%; background: #cbd5e1; flex-shrink: 0; }
    .tl-step.done .tl-dot { background: var(--success); }
    .tl-time { font-weight: 600; min-width: 64px; font-size: 12px; }
  `],
})
export class IncidentResponseComponent {
  readonly state = inject(SecushopStateService);
  readonly activeTab = signal<'new' | 'list'>('new');

  storeId = this.state.stores()[0]?.id ?? '';
  type: IncidentTicket['type'] = 'Malware / Przekierowania';
  priority: IncidentTicket['priority'] = 'Krytyczny (SLA 15 min)';
  description = '';

  submit(): void {
    if (!this.storeId || !this.description.trim()) return;
    this.state.submitIncident({
      storeId: this.storeId,
      type: this.type,
      priority: this.priority,
      description: this.description.trim(),
    });
    this.description = '';
    this.activeTab.set('list');
  }
}
