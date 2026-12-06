export type StoreEngine = 'WooCommerce' | 'PrestaShop';

export type Severity = 'critical' | 'high' | 'medium' | 'resolved';

export type PlanId = 'basic' | 'pro';

export interface Store {
  id: string;
  name: string;
  domain: string;
  engine: StoreEngine;
  engineVersion: string;
  sslValid: boolean;
  sslExpiresAt: string;
  status: 'protected' | 'warning' | 'critical';
  securityScore: number;
  lastScanAt: string;
  blockedBots30d: number;
  serverLoadPercent: number;
  outdatedPlugins: number;
  integrationKey: string;
  partnerAgency?: string;
}

export interface VulnerabilityFinding {
  id: string;
  storeId: string;
  severity: Severity;
  detectedAt: string;
  category: 'Wtyczka / Moduł' | 'Konfiguracja serwera' | 'Hasła i dostępy' | 'Płatności i RODO';
  // Translation Layer (język biznesowy)
  businessTitle: string;
  businessSummary: string;
  financialRiskPln: string;
  regulatoryImpact: string;
  actionStep: string;
  estimatedFixMinutes: number;
  // Technical Layer (surowe dane ze skanera Python/Bash + CVE)
  cveId: string;
  cvssScore: number;
  componentName: string;
  rawScannerLog: string;
  translationLatencySec: number;
  fixedBy?: string;
}

export interface PartnerChannel {
  id: string;
  name: string;
  type: 'Agencja Webowa' | 'Software House' | 'Dostawca Hostingu';
  offerBundle: string;
  referredClients: number;
  commissionPercent: number;
  cacSavingsPercent: number;
  status: 'Aktywny' | 'Onboarding';
}

export interface IncidentTicket {
  id: string;
  storeId: string;
  storeDomain: string;
  createdAt: string;
  type: 'Włamanie / Zmiana cen' | 'Malware / Przekierowania' | 'Ransomware' | 'Atak botów / DDoS';
  priority: 'Krytyczny (SLA 15 min)' | 'Wysoki (SLA 2h)';
  status: 'Zgłoszono' | 'Analiza eksperta' | 'Odwirusowanie w toku' | 'Zabezpieczono';
  assignedSpecialist: string;
  description: string;
  timeline: { time: string; label: string; done: boolean }[];
}

export interface ComplianceItem {
  id: string;
  framework: 'RODO' | 'NIS2';
  title: string;
  description: string;
  completed: boolean;
}

export interface Invoice {
  id: string;
  number: string;
  date: string;
  description: string;
  amountNetPln: number;
  status: 'Opłacona' | 'Oczekuje';
}

export interface ToastMessage {
  id: number;
  type: 'success' | 'info' | 'warning';
  text: string;
}
