import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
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
          <h1>Pogotowie Ratunkowe (Incident Response)</h1>
          <p class="subtitle">
            Szybkie reagowanie na włamania, infekcje malware, ransomware oraz masowe ataki botów.
          </p>
        </div>
        <div class="sla-pill">
          Dyżur eksperta: <strong>Adrian Kacorzyk</strong> • Czas reakcji SLA: <strong>15 min</strong>
        </div>
      </div>

      <div class="ir-layout">
        <form class="card ir-form" (ngSubmit)="submit()">
          <h2>Zgłoś incydent bezpieczeństwa</h2>
          <p class="form-desc">
            Zauważyłeś dziwne przekierowania, zmianę cen, brak dostępu do panelu lub ostrzeżenie przeglądarki?
            Wyślij zgłoszenie — nasz zespół natychmiast rozpocznie odwirusowanie.
          </p>

          <div class="field">
            <label for="incStore">Sklep objęty incydentem</label>
            <select id="incStore" [(ngModel)]="storeId" name="storeId" required>
              @for (s of state.stores(); track s.id) {
                <option [value]="s.id">{{ s.name }} ({{ s.domain }})</option>
              }
            </select>
          </div>

          <div class="field">
            <label for="incType">Rodzaj zdarzenia</label>
            <select id="incType" [(ngModel)]="type" name="type">
              <option value="Włamanie / Zmiana cen">Włamanie / Zmiana cen</option>
              <option value="Malware / Przekierowania">Malware / Przekierowania</option>
              <option value="Ransomware">Ransomware / Zaszyfrowane pliki</option>
              <option value="Atak botów / DDoS">Atak botów / Przeciążenie koszyka</option>
            </select>
          </div>

          <div class="field">
            <label for="incPriority">Tryb interwencji</label>
            <select id="incPriority" [(ngModel)]="priority" name="priority">
              <option value="Krytyczny (SLA 15 min)">Krytyczny — sklep nie działa (SLA 15 min)</option>
              <option value="Wysoki (SLA 2h)">Wysoki — podejrzana aktywność (SLA 2h)</option>
            </select>
          </div>

          <div class="field">
            <label for="incDesc">Opis sytuacji (własnymi słowami)</label>
            <textarea
              id="incDesc"
              rows="4"
              required
              placeholder="Opisz krótko, co się dzieje w sklepie..."
              [(ngModel)]="description"
              name="description"
            ></textarea>
          </div>

          <button type="submit" class="btn btn-danger">Wyślij alarm do Pogotowia Ratunkowego</button>
        </form>

        <div class="tickets-col">
          <h2>Historia i aktywne interwencje</h2>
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
                <span>Priorytet: {{ ticket.priority }}</span>
                <span>•</span>
                <span>Prowadzący: <strong>{{ ticket.assignedSpecialist }}</strong></span>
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
    .sla-pill {
      background: #fef2f2; border: 1px solid #fecaca; color: #991b1b;
      padding: 8px 14px; border-radius: var(--radius-md); font-size: 13px;
    }

    .ir-layout {
      display: grid; grid-template-columns: minmax(300px, 1fr) minmax(0, 1.5fr); gap: 20px; align-items: start;
    }
    @media (max-width: 960px) {
      .ir-layout { grid-template-columns: 1fr; }
    }

    .ir-form {
      display: flex; flex-direction: column; gap: 14px;
      h2 { font-size: 18px; font-weight: 700; }
    }
    .form-desc { font-size: 13px; color: var(--text-secondary); line-height: 1.5; }
    .field {
      display: flex; flex-direction: column; gap: 6px;
      label { font-size: 13px; font-weight: 600; color: var(--text-secondary); }
      select, textarea {
        padding: 9px 12px; border: 1px solid var(--border-color); border-radius: var(--radius-md);
        font-size: 14px; background: #fff;
      }
    }

    .tickets-col {
      display: flex; flex-direction: column; gap: 14px;
      h2 { font-size: 18px; font-weight: 700; }
    }
    .ticket-card { display: flex; flex-direction: column; gap: 12px; }
    .ticket-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
    .ticket-id { font-size: 12px; color: var(--text-muted); }
    .ticket-head h3 { font-size: 16px; font-weight: 700; margin-top: 2px; }
    .ticket-meta { display: flex; flex-wrap: wrap; gap: 8px; font-size: 12px; color: var(--text-muted); }
    .ticket-desc { font-size: 14px; color: var(--text-secondary); line-height: 1.5; }

    .timeline {
      display: flex; flex-direction: column; gap: 8px; padding-top: 10px; border-top: 1px solid var(--border-color);
    }
    .tl-step {
      display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--text-muted);
      &.done { color: var(--text-primary); }
    }
    .tl-dot {
      width: 9px; height: 9px; border-radius: 50%; background: #cbd5e1; flex-shrink: 0;
    }
    .tl-step.done .tl-dot { background: var(--success); }
    .tl-time { font-weight: 600; min-width: 64px; font-size: 12px; }
  `],
})
export class IncidentResponseComponent {
  readonly state = inject(SecushopStateService);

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
  }
}
