import { Injectable, computed, signal } from '@angular/core';
import {
  ComplianceItem,
  IncidentTicket,
  Invoice,
  PartnerChannel,
  PlanId,
  Store,
  StoreEngine,
  ToastMessage,
  VulnerabilityFinding,
} from '../models/secushop.models';

@Injectable({ providedIn: 'root' })
export class SecushopStateService {
  readonly stores = signal<Store[]>([
    {
      id: 'store-1',
      name: 'Modne Obuwie 24',
      domain: 'mojsklep-obuwie.pl',
      engine: 'WooCommerce',
      engineVersion: '9.4.1 (WP 6.7)',
      sslValid: true,
      sslExpiresAt: '2027-03-18',
      status: 'critical',
      securityScore: 68,
      lastScanAt: 'Dzisiaj, 08:15',
      blockedBots30d: 1482,
      serverLoadPercent: 0.4,
      outdatedPlugins: 3,
      integrationKey: 'secu_live_wc_8841a9f2',
      partnerAgency: 'WebCraft Studio Katowice',
    },
    {
      id: 'store-2',
      name: 'EkoZabawki24',
      domain: 'ekozabawki24.pl',
      engine: 'PrestaShop',
      engineVersion: '8.1.7',
      sslValid: true,
      sslExpiresAt: '2027-06-02',
      status: 'warning',
      securityScore: 84,
      lastScanAt: 'Dzisiaj, 07:40',
      blockedBots30d: 930,
      serverLoadPercent: 0.3,
      outdatedPlugins: 1,
      integrationKey: 'secu_live_ps_3109c4d1',
    },
    {
      id: 'store-3',
      name: 'Palarnia Kawy Silesia',
      domain: 'kawa-silesia.pl',
      engine: 'WooCommerce',
      engineVersion: '9.4.2 (WP 6.7.1)',
      sslValid: true,
      sslExpiresAt: '2027-09-11',
      status: 'protected',
      securityScore: 96,
      lastScanAt: 'Dzisiaj, 08:30',
      blockedBots30d: 615,
      serverLoadPercent: 0.2,
      outdatedPlugins: 0,
      integrationKey: 'secu_live_wc_7720e5b8',
      partnerAgency: 'HostPol Partner',
    },
  ]);

  readonly selectedStoreId = signal<string>('all');

  readonly findings = signal<VulnerabilityFinding[]>([
    {
      id: 'f-1',
      storeId: 'store-1',
      severity: 'critical',
      detectedAt: 'Dzisiaj, 08:15',
      category: 'Wtyczka / Moduł',
      businessTitle: 'Ryzyko manipulacji cenami produktów w koszyku',
      businessSummary:
        'Nieaktualna wtyczka rabatowa pozwala osobom z zewnątrz podmieniać ceny produktów przed opłaceniem zamówienia. Właściciel może wysyłać towar poniżej kosztów.',
      financialRiskPln: 'Szacowana strata: 4 500 – 18 000 PLN / incydent',
      regulatoryImpact: 'Brak bezpośredniego wycieku danych, ale wysokie ryzyko strat finansowych i przestoju.',
      actionStep: 'Zaktualizuj wtyczkę „Discount Rules for WooCommerce” do wersji 2.6.8 lub zleć aktualizację w ramach Pakietu Pro.',
      estimatedFixMinutes: 10,
      cveId: 'CVE-2024-9942',
      cvssScore: 9.1,
      componentName: 'woo-discount-rules v2.6.1',
      rawScannerLog:
        '[PY-SCANNER] GET /wp-json/wc/v3/discount-rules -> 200 OK | Unauthenticated price override vector matched signature #WC-441 (CVSS 9.1).',
      translationLatencySec: 1.2,
    },
    {
      id: 'f-2',
      storeId: 'store-1',
      severity: 'high',
      detectedAt: 'Dzisiaj, 08:15',
      category: 'Płatności i RODO',
      businessTitle: 'Możliwy wyciek adresów e-mail i telefonów klientów z historii zamówień',
      businessSummary:
        'Błąd uprawnień w module eksportu faktur umożliwia pobranie danych kontaktowych klientów bez logowania do panelu sklepu.',
      financialRiskPln: 'Ryzyko kary UODO (RODO) + utrata zaufania klientów',
      regulatoryImpact: 'Wysokie ryzyko naruszenia RODO (Art. 32) i obowiązku zgłoszenia incydentu w 72h (NIS2).',
      actionStep: 'Zablokuj publiczny dostęp do katalogu /wp-content/uploads/invoices/ i zaktualizuj moduł fakturowania.',
      estimatedFixMinutes: 15,
      cveId: 'CVE-2024-7810',
      cvssScore: 8.2,
      componentName: 'woocommerce-pdf-invoices v3.8.0',
      rawScannerLog:
        '[BASH-AUDIT] curl -I https://mojsklep-obuwie.pl/wp-content/uploads/invoices/ -> HTTP/2 200 (Directory Listing Enabled).',
      translationLatencySec: 1.4,
    },
    {
      id: 'f-3',
      storeId: 'store-2',
      severity: 'medium',
      detectedAt: 'Dzisiaj, 07:40',
      category: 'Hasła i dostępy',
      businessTitle: 'Zbyt słabe hasło do konta pracownika obsługującego zwroty',
      businessSummary:
        'Automatyczny test wykrył, że jedno z kont w panelu PrestaShop używa prostego hasła słownikowego, które boty mogą złamać w kilka minut.',
      financialRiskPln: 'Ryzyko przejęcia panelu i przekierowania płatności',
      regulatoryImpact: 'Niezgodność z podstawowymi wymogami higieny cyfrowej RODO / NIS2.',
      actionStep: 'Wymuś zmianę hasła dla konta „zwroty@ekozabawki24.pl” oraz włącz dwuetapowe logowanie (2FA).',
      estimatedFixMinutes: 5,
      cveId: 'SEC-AUTH-014',
      cvssScore: 6.4,
      componentName: 'PrestaShop BackOffice Auth',
      rawScannerLog:
        '[PY-AUTH-CHECK] Account zwroty@ekozabawki24.pl failed entropy policy (len=8, dict_match=true, 2FA=disabled).',
      translationLatencySec: 0.9,
    },
    {
      id: 'f-4',
      storeId: 'store-1',
      severity: 'medium',
      detectedAt: 'Wczoraj, 22:10',
      category: 'Konfiguracja serwera',
      businessTitle: 'Plik kopii zapasowej bazy danych widoczny w sieci',
      businessSummary:
        'Na serwerze pozostał stary plik testowy z kopią bazy danych po migracji sklepu. Ktoś może go odnaleźć i pobrać dane klientów.',
      financialRiskPln: 'Ryzyko wycieku bazy klientów i kar RODO',
      regulatoryImpact: 'Naruszenie poufności danych osobowych (RODO).',
      actionStep: 'Usuń plik backup_old_2025.sql z głównego folderu sklepu na serwerze FTP.',
      estimatedFixMinutes: 5,
      cveId: 'SEC-FS-009',
      cvssScore: 7.5,
      componentName: 'VPS Webroot /public_html',
      rawScannerLog:
        '[BASH-PROBE] HEAD https://mojsklep-obuwie.pl/backup_old_2025.sql -> HTTP/2 200 (Content-Length: 48291042).',
      translationLatencySec: 1.7,
    },
    {
      id: 'f-5',
      storeId: 'store-3',
      severity: 'resolved',
      detectedAt: '3 dni temu',
      category: 'Wtyczka / Moduł',
      businessTitle: 'Zabezpieczono formularz kontaktowy przed spamem i wstrzykiwaniem kodu',
      businessSummary:
        'Wtyczka formularza została zaktualizowana, a ruch botów zablokowany przez regułę brzegową SecuShop.',
      financialRiskPln: 'Ryzyko wyeliminowane (0 PLN)',
      regulatoryImpact: 'Pełna zgodność RODO przy zbieraniu zapytań klientów.',
      actionStep: 'Brak wymaganych działań — problem rozwiązany.',
      estimatedFixMinutes: 0,
      cveId: 'CVE-2024-5102',
      cvssScore: 7.1,
      componentName: 'contact-form-7 v5.9.8',
      rawScannerLog:
        '[PY-SCANNER] Verified contact-form-7 v5.10.0 patched. XSS payload rejected with HTTP 403.',
      translationLatencySec: 1.1,
      fixedBy: 'Adrian Kacorzyk (Specjalista SecuShop)',
    },
  ]);

  readonly incidents = signal<IncidentTicket[]>([
    {
      id: 'INC-2026-041',
      storeId: 'store-1',
      storeDomain: 'mojsklep-obuwie.pl',
      createdAt: 'Dzisiaj, 06:52',
      type: 'Atak botów / DDoS',
      priority: 'Wysoki (SLA 2h)',
      status: 'Odwirusowanie w toku',
      assignedSpecialist: 'Adrian Kacorzyk',
      description:
        'Nagły skok zapytań do koszyka (ponad 1200 prób testowania skradzionych kart płatniczych w ciągu 20 minut).',
      timeline: [
        { time: '06:52', label: 'Zgłoszenie przyjęte automatycznie', done: true },
        { time: '06:58', label: 'Analiza eksperta (Adrian Kacorzyk)', done: true },
        { time: '07:10', label: 'Wdrożenie blokady botów i filtracji IP', done: true },
        { time: 'W trakcie', label: 'Weryfikacja końcowa i raport biznesowy', done: false },
      ],
    },
    {
      id: 'INC-2026-034',
      storeId: 'store-2',
      storeDomain: 'ekozabawki24.pl',
      createdAt: '28.11.2026, 14:15',
      type: 'Malware / Przekierowania',
      priority: 'Krytyczny (SLA 15 min)',
      status: 'Zabezpieczono',
      assignedSpecialist: 'Adrian Kacorzyk',
      description:
        'Część klientów mobilnych była przekierowywana na fałszywą bramkę płatności po kliknięciu w produkt.',
      timeline: [
        { time: '14:15', label: 'Zgłoszenie alarmowe (Pogotowie Ratunkowe)', done: true },
        { time: '14:22', label: 'Izolacja zainfekowanego modułu PrestaShop', done: true },
        { time: '15:05', label: 'Usunięcie złośliwego kodu JS i zmiana haseł', done: true },
        { time: '15:30', label: 'Sklep przywrócony i zabezpieczony', done: true },
      ],
    },
  ]);

  readonly currentPlan = signal<PlanId>('pro');
  readonly proSupportHoursTotal = signal<number>(3);
  readonly proSupportHoursUsed = signal<number>(0.5);

  readonly complianceItems = signal<ComplianceItem[]>([
    {
      id: 'c-1',
      framework: 'RODO',
      title: 'Szyfrowanie SSL/TLS dla wszystkich kanałów komunikacji i koszyka',
      description: 'Certyfikaty SSL aktywne i monitorowane automatycznie dla wszystkich podpiętych domen.',
      completed: true,
    },
    {
      id: 'c-2',
      framework: 'RODO',
      title: 'Brak publicznego dostępu do kopii zapasowych i faktur klientów',
      description: 'Wymaga usunięcia wykrytego pliku backup_old_2025.sql w sklepie mojsklep-obuwie.pl.',
      completed: false,
    },
    {
      id: 'c-3',
      framework: 'NIS2',
      title: 'Procedura szybkiego raportowania i reakcji na incydenty (Incident Response)',
      description: 'Aktywny moduł Pogotowia Ratunkowego SecuShop z pełną historią zdarzeń.',
      completed: true,
    },
    {
      id: 'c-4',
      framework: 'NIS2',
      title: 'Ciągły monitoring podatności CVE i aktualności komponentów e-commerce',
      description: 'Cykliczne skany Python/Bash co 6 godzin z archiwum raportów biznesowych.',
      completed: true,
    },
  ]);

  readonly invoices = signal<Invoice[]>([
    {
      id: 'inv-1',
      number: 'FV/2026/12/014',
      date: '01.12.2026',
      description: 'Abonament SecuShop Pakiet Pro (Grudzień 2026)',
      amountNetPln: 249,
      status: 'Opłacona',
    },
    {
      id: 'inv-2',
      number: 'FV/2026/11/089',
      date: '28.11.2026',
      description: 'Pogotowie Ratunkowe — usunięcie malware (ekozabawki24.pl)',
      amountNetPln: 890,
      status: 'Opłacona',
    },
    {
      id: 'inv-3',
      number: 'FV/2026/11/012',
      date: '01.11.2026',
      description: 'Abonament SecuShop Pakiet Pro (Listopad 2026)',
      amountNetPln: 249,
      status: 'Opłacona',
    },
  ]);

  readonly toasts = signal<ToastMessage[]>([]);
  private nextToastId = 1;

  readonly partners = signal<PartnerChannel[]>([
    {
      id: 'p-1',
      name: 'WebCraft Studio Katowice',
      type: 'Agencja Webowa',
      offerBundle: 'Utrzymanie i Bezpieczeństwo (WooCommerce)',
      referredClients: 9,
      commissionPercent: 15,
      cacSavingsPercent: 68,
      status: 'Aktywny',
    },
    {
      id: 'p-2',
      name: 'HostPol Cloud',
      type: 'Dostawca Hostingu',
      offerBundle: 'Utrzymanie i Bezpieczeństwo (VPS + SecuShop)',
      referredClients: 7,
      commissionPercent: 20,
      cacSavingsPercent: 74,
      status: 'Aktywny',
    },
    {
      id: 'p-3',
      name: 'Silesia Commerce Dev',
      type: 'Software House',
      offerBundle: 'Pakiet Wdrożeniowy PrestaShop + SecuShop',
      referredClients: 4,
      commissionPercent: 15,
      cacSavingsPercent: 62,
      status: 'Onboarding',
    },
  ]);

  // Model finansowy MRR & BEP (Bootstrapping)
  readonly pricingVariant = signal<'mvp' | 'standard'>('mvp');
  readonly basicSubscribers = signal<number>(14);
  readonly proSubscribers = signal<number>(8);
  readonly oneTimeRevenueMonthPln = signal<number>(3890);
  readonly fixedMonthlyCostPln = 1650; // VPS + OC zawodowe (2000 PLN/rok -> ~167 PLN/mc) + księgowość
  readonly ocPolicyAnnualPln = 2000; // Przedział 1500-2500 PLN/rok
  readonly bepTargetBasicClients = 17; // Poniżej 20 aktywnych klientów w Pakiecie Basic

  readonly basicPricePln = computed(() => (this.pricingVariant() === 'mvp' ? 99 : 299));
  readonly proPricePln = computed(() => (this.pricingVariant() === 'mvp' ? 249 : 349));
  readonly auditPricePln = computed(() => (this.pricingVariant() === 'mvp' ? 1000 : 2999));

  readonly currentMrrPln = computed(
    () =>
      this.basicSubscribers() * this.basicPricePln() +
      this.proSubscribers() * this.proPricePln()
  );

  readonly totalMonthlyRevenuePln = computed(
    () => this.currentMrrPln() + this.oneTimeRevenueMonthPln()
  );

  readonly bepProgressPercent = computed(() =>
    Math.min(100, Math.round((this.currentMrrPln() / this.fixedMonthlyCostPln) * 100))
  );

  readonly bepAchieved = computed(() => this.currentMrrPln() >= this.fixedMonthlyCostPln);

  readonly filteredFindings = computed(() => {
    const storeId = this.selectedStoreId();
    const list = this.findings();
    return storeId === 'all' ? list : list.filter((f) => f.storeId === storeId);
  });

  readonly activeThreatsCount = computed(() =>
    this.filteredFindings().filter((f) => f.severity !== 'resolved').length
  );

  readonly criticalThreatsCount = computed(() =>
    this.filteredFindings().filter((f) => f.severity === 'critical').length
  );

  readonly totalBlockedBots = computed(() => {
    const storeId = this.selectedStoreId();
    const list = this.stores();
    const target = storeId === 'all' ? list : list.filter((s) => s.id === storeId);
    return target.reduce((acc, s) => acc + s.blockedBots30d, 0);
  });

  readonly averageSecurityScore = computed(() => {
    const storeId = this.selectedStoreId();
    const list = this.stores();
    const target = storeId === 'all' ? list : list.filter((s) => s.id === storeId);
    if (!target.length) return 100;
    return Math.round(target.reduce((acc, s) => acc + s.securityScore, 0) / target.length);
  });

  readonly remainingProHours = computed(() =>
    Math.max(0, +(this.proSupportHoursTotal() - this.proSupportHoursUsed()).toFixed(1))
  );

  readonly compliancePercent = computed(() => {
    const items = this.complianceItems();
    const done = items.filter((i) => i.completed).length;
    return Math.round((done / items.length) * 100);
  });

  showToast(text: string, type: ToastMessage['type'] = 'success'): void {
    const id = this.nextToastId++;
    this.toasts.update((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      this.toasts.update((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }

  resolveFinding(findingId: string, useProSupport = false): void {
    const target = this.findings().find((f) => f.id === findingId);
    if (!target || target.severity === 'resolved') return;

    if (useProSupport) {
      if (this.currentPlan() !== 'pro') {
        this.showToast('Zlecenie naprawy specjaliście wymaga Pakietu Pro (249 PLN/mc).', 'warning');
        return;
      }
      if (this.remainingProHours() < 0.5) {
        this.showToast('Wykorzystano limit 3h wsparcia w tym miesiącu.', 'warning');
        return;
      }
      this.proSupportHoursUsed.update((h) => +(h + 0.5).toFixed(1));
    }

    this.findings.update((list) =>
      list.map((f) =>
        f.id === findingId
          ? {
              ...f,
              severity: 'resolved',
              fixedBy: useProSupport
                ? 'Zlecono specjaliście SecuShop (-0.5h z Pakietu Pro)'
                : 'Oznaczono jako naprawione przez właściciela',
            }
          : f
      )
    );

    // Recalculate score for the affected store
    this.stores.update((stores) =>
      stores.map((s) => {
        if (s.id !== target.storeId) return s;
        const nextScore = Math.min(99, s.securityScore + 12);
        return {
          ...s,
          securityScore: nextScore,
          status: nextScore >= 90 ? 'protected' : nextScore >= 75 ? 'warning' : 'critical',
          outdatedPlugins: Math.max(0, s.outdatedPlugins - 1),
        };
      })
    );

    this.showToast(
      useProSupport
        ? 'Zlecenie przekazane do eksperta SecuShop! Indeks bezpieczeństwa wzrósł.'
        : 'Zagrożenie oznaczone jako naprawione. Indeks bezpieczeństwa zaktualizowany.'
    );
  }

  addStore(payload: { name: string; domain: string; engine: StoreEngine; partnerAgency?: string }): Store {
    const cleanDomain = payload.domain.replace(/^https?:\/\//, '').replace(/\/.*$/, '').trim();
    const newStore: Store = {
      id: `store-${Date.now()}`,
      name: payload.name.trim(),
      domain: cleanDomain,
      engine: payload.engine,
      engineVersion: payload.engine === 'WooCommerce' ? '9.4.2 (WP 6.7)' : '8.1.7',
      sslValid: true,
      sslExpiresAt: '2027-11-30',
      status: 'protected',
      securityScore: 92,
      lastScanAt: 'Przed chwilą',
      blockedBots30d: 14,
      serverLoadPercent: 0.2,
      outdatedPlugins: 0,
      integrationKey: `secu_live_${payload.engine === 'WooCommerce' ? 'wc' : 'ps'}_${Math.random()
        .toString(36)
        .slice(2, 10)}`,
      partnerAgency: payload.partnerAgency?.trim() || undefined,
    };

    this.stores.update((prev) => [newStore, ...prev]);
    this.showToast(`Dodano sklep ${newStore.domain} i uruchomiono pierwszy skan.`);
    return newStore;
  }

  submitIncident(payload: {
    storeId: string;
    type: IncidentTicket['type'];
    priority: IncidentTicket['priority'];
    description: string;
  }): void {
    const store = this.stores().find((s) => s.id === payload.storeId);
    const ticket: IncidentTicket = {
      id: `INC-2026-0${Math.floor(42 + Math.random() * 50)}`,
      storeId: payload.storeId,
      storeDomain: store?.domain ?? 'nieznany-sklep.pl',
      createdAt: 'Przed chwilą',
      type: payload.type,
      priority: payload.priority,
      status: 'Zgłoszono',
      assignedSpecialist: 'Adrian Kacorzyk (Dyżur 24/7)',
      description: payload.description,
      timeline: [
        { time: 'Teraz', label: 'Zgłoszenie przyjęte przez Pogotowie Ratunkowe', done: true },
        { time: 'Oczekuje', label: 'Analiza logów i izolacja zagrożenia', done: false },
        { time: 'Oczekuje', label: 'Odwirusowanie i przywrócenie sprzedaży', done: false },
      ],
    };

    this.incidents.update((prev) => [ticket, ...prev]);
    this.showToast(`Zgłoszenie ${ticket.id} wysłane! Specjalista otrzymał alert.`, 'warning');
  }

  switchPlan(plan: PlanId): void {
    this.currentPlan.set(plan);
    this.showToast(
      plan === 'pro'
        ? 'Aktywowano Pakiet Pro (249 PLN netto/mc + 3h wsparcia technicznego).'
        : 'Zmieniono plan na Pakiet Basic (99 PLN netto/mc).'
    );
  }

  orderOneTimeService(name: string, pricePln: number): void {
    const inv: Invoice = {
      id: `inv-${Date.now()}`,
      number: `FV/2026/12/0${Math.floor(20 + Math.random() * 70)}`,
      date: 'Dzisiaj',
      description: name,
      amountNetPln: pricePln,
      status: 'Oczekuje',
    };
    this.invoices.update((prev) => [inv, ...prev]);
    this.showToast(`Zamówiono usługę: ${name}. Wygenerowano proformę ${inv.number}.`);
  }

  toggleCompliance(id: string): void {
    this.complianceItems.update((items) =>
      items.map((item) => (item.id === id ? { ...item, completed: !item.completed } : item))
    );
  }

  markStoreScanned(storeId: string): void {
    this.stores.update((stores) =>
      stores.map((s) =>
        s.id === storeId || storeId === 'all' ? { ...s, lastScanAt: 'Przed chwilą' } : s
      )
    );
    this.showToast('Skanowanie Python/Bash zakończone. Raport Translation Layer (< 2s) jest aktualny.');
  }

  addPartner(payload: {
    name: string;
    type: PartnerChannel['type'];
    offerBundle: string;
    commissionPercent: number;
  }): void {
    const newPartner: PartnerChannel = {
      id: `p-${Date.now()}`,
      name: payload.name.trim(),
      type: payload.type,
      offerBundle: payload.offerBundle.trim() || 'Utrzymanie i Bezpieczeństwo',
      referredClients: 1,
      commissionPercent: payload.commissionPercent,
      cacSavingsPercent: 65,
      status: 'Aktywny',
    };
    this.partners.update((prev) => [newPartner, ...prev]);
    this.showToast(`Dodano partnera B2B2B: ${newPartner.name}.`);
  }

  adjustSubscribers(plan: 'basic' | 'pro', delta: number): void {
    if (plan === 'basic') {
      this.basicSubscribers.update((v) => Math.max(0, v + delta));
    } else {
      this.proSubscribers.update((v) => Math.max(0, v + delta));
    }
  }
}
