# SecuShop — Frontend MVP (Angular 19)

Interaktywny prototyp panelu klienta **SecuShop** (SaaS + Consulting dla małych i średnich sklepów e-commerce na WooCommerce / PrestaShop), przygotowany na podstawie biznesplanu startupu.

## Widoki w aplikacji

1. **Pulpit Bezpieczeństwa (`/dashboard`)** — Indeks Bezpieczeństwa sklepu, KPI (zagrożenia, zablokowane boty, RODO/NIS2), symulacja szybkiego skanu Python/Bash na żywo oraz najważniejsze alerty Translation Layer.
2. **Raporty i Translation Layer (`/reports`)** — przełączanie między językiem biznesowym (ryzyko finansowe, kroki naprawcze) a widokiem technicznym (CVE, CVSS, logi skanera), filtrowanie, wyszukiwanie oraz akcje naprawy.
3. **Monitorowane Sklepy i Integracje (`/stores`)** — lista sklepów WooCommerce / PrestaShop, status SSL, klucze integracji oraz formularz dodawania nowego sklepu.
4. **Pogotowie Ratunkowe / Incident Response (`/incident-response`)** — zgłaszanie incydentów krytycznych (włamanie, malware, ransomware, boty) oraz podgląd osi czasu interwencji.
5. **Subskrypcja, Zgodność RODO/NIS2 i Usługi (`/billing`)** — przełączanie planów (Pakiet Basic 99 PLN netto/mc, Pakiet Pro 249 PLN netto/mc z 3h wsparcia), interaktywna checklista RODO/NIS2, zamawianie usług jednorazowych oraz historia faktur.

## Uruchomienie lokalne

```bash
npm install
npm start
```

Aplikacja będzie dostępna pod adresem `http://localhost:4200`.

## Budowanie i uruchomienie w Dockerze

```bash
docker build -t secushop-frontend .
docker run -d -p 8080:80 --name secushop-ui secushop-frontend
```

Następnie otwórz `http://localhost:8080`.
