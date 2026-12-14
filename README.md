# TutorFlow – System zarządzania korepetycjami - projekt na przedmiot Bazy Danych

TutorFlow to aplikacja internetowa umożliwiająca kompleksowe zarządzanie korepetycjami. System pozwala uczniom wyszukiwać korepetytorów, rezerwować lekcje, zarządzać zadaniami domowymi oraz monitorować postępy w nauce.

Głównym celem projektu jest wykorzystanie **zaawansowanych mechanizmów bazy danych PostgreSQL**, ze szczególnym uwzględnieniem spójności danych, obsługi współbieżności oraz optymalizacji zapytań SQL.

## Funkcjonalności

- **Zarządzanie użytkownikami** – rejestracja, logowanie i obsługa ról (uczeń, korepetytor, administrator).
- **Wyszukiwanie korepetytorów** – filtrowanie według przedmiotu, ceny i dostępności.
- **System rezerwacji** – zarządzanie kalendarzem, rezerwowanie, przekładanie i odwoływanie lekcji.
- **Zarządzanie lekcjami** – historia zajęć, zadania domowe, ocenianie prac i monitorowanie postępów uczniów.
- **Pakiety lekcji** – obsługa wirtualnych pakietów godzin i kontrolowanie ich wykorzystania (bez rzeczywistych płatności).
- **Statystyki** – generowanie raportów dotyczących przeprowadzonych lekcji, aktywności korepetytorów i rozliczeń.

## Aspekty bazodanowe

Projekt koncentruje się na praktycznym wykorzystaniu mechanizmów PostgreSQL:

- **Transakcje i kontrola współbieżności** – zapobieganie podwójnej rezerwacji terminów przez wielu użytkowników.
- **Blokady rekordów** – zapewnienie poprawnego rozliczania pakietów lekcji podczas jednoczesnych operacji.
- **Indeksy i optymalizacja zapytań** – przyspieszenie wyszukiwania korepetytorów oraz analiza wydajności z wykorzystaniem `EXPLAIN ANALYZE`.
- **Triggery** – automatyczne rejestrowanie historii zmian rezerwacji i innych istotnych operacji.
- **Integralność danych** – wykorzystanie kluczy głównych i obcych oraz ograniczeń `UNIQUE`, `CHECK` i `NOT NULL`.

## Stack technologiczny

| Warstwa | Technologia |
|---|---|
| Frontend | Vue.js 3, JavaScript, Vite |
| Backend | Node.js, Express.js |
| Baza danych | PostgreSQL |
| Obsługa bazy danych | pg (node-postgres) |
| Komunikacja | REST API (JSON) |
| Konteneryzacja | Docker Compose |
| Testy | Vitest, Supertest |
| Kontrola wersji | Git, GitHub |

## Struktura projektu

Planowana struktura katalogów:

```text
TutorFlow/
├── frontend/          # Aplikacja Vue.js
├── backend/           # REST API – Node.js + Express.js
├── database/          # Schemat bazy danych i migracje SQL
├── compose.yaml       # Konfiguracja Docker Compose
└── README.md
```

## Cele projektu

- Stworzenie funkcjonalnej aplikacji do zarządzania korepetycjami.
- Zaprojektowanie relacyjnej bazy danych z odpowiednimi powiązaniami i ograniczeniami.
- Zapewnienie spójności danych podczas równoczesnych operacji użytkowników.
- Optymalizacja zapytań SQL i analiza ich wydajności.
- Praktyczne wykorzystanie zaawansowanych mechanizmów PostgreSQL.

## Zespół

Projekt realizowany w ramach przedmiotu **Bazy Danych** przez czteroosobowy zespół studentów.

## Status projektu

**W trakcie przygotowania** – etap projektowania bazy danych i architektury aplikacji.