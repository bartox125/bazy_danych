# TutorFlow – System zarządzania korepetycjami - projekt na przedmiot Bazy Danych

TutorFlow to aplikacja internetowa do zarządzania korepetycjami. Uczniowie wyszukują korepetytorów, rezerwują lekcje i opłacają je z wirtualnego salda. Korepetytorzy ustalają swoją dostępność, stawki i prowadzą harmonogram zajęć.

Głównym celem projektu jest wykorzystanie **zaawansowanych mechanizmów bazy danych PostgreSQL**, ze szczególnym uwzględnieniem spójności danych, obsługi współbieżności oraz optymalizacji zapytań SQL.

## Funkcjonalności

- **Zarządzanie użytkownikami** – rejestracja, logowanie i obsługa ról (uczeń, korepetytor).
- **Wyszukiwanie korepetytorów** – filtrowanie według przedmiotu, ceny i wolnych terminów.
- **Dostępność korepetytora** – stałe godzinowe sloty powtarzające się co tydzień.
- **Harmonogram i rezerwacje** – terminy na najbliższe 1–2 tygodnie tworzone na podstawie dostępności; rezerwowanie, przekładanie i odwoływanie lekcji.
- **Historia lekcji** – podgląd lekcji zarezerwowanych, zakończonych i odwołanych.
- **Wirtualne saldo** – wpłaty ucznia, pobranie ceny lekcji przy rezerwacji i zwrot po odwołaniu (bez rzeczywistych płatności).

## Baza danych

Baza składa się z 6 tabel.

![Schemat bazy danych](docs/schemat-bazy.png)

Źródło diagramu (PlantUML): [docs/schemat-bazy.puml](docs/schemat-bazy.puml)

| Tabela | Zawartość |
|---|---|
| `users` | Konta uczniów i korepetytorów, rola oraz aktualne saldo |
| `subjects` | Lista przedmiotów |
| `tutor_subjects` | Przedmioty, których uczy dany korepetytor, i jego stawka za godzinę |
| `availability` | Stałe, cotygodniowe sloty godzinowe korepetytora |
| `schedule` | Konkretne terminy wraz z danymi rezerwacji: uczeń, przedmiot, cena i status |
| `payments` | Wszystkie operacje na saldzie: wpłaty, pobrania i zwroty |

### Statusy terminu

| Status | Znaczenie |
|---|---|
| `free` | Termin wolny |
| `booked` | Termin zarezerwowany przez ucznia |
| `completed` | Lekcja zakończona |
| `cancelled` | Lekcja lub termin odwołany |

### Najważniejsze zasady

- **Rezerwacja** – uczeń wybiera wolny termin i przedmiot. W jednej transakcji termin zmienia status na `booked`, a z salda pobierana jest cena lekcji.
- **Cena** – stawka jest kopiowana do `schedule.price` w chwili rezerwacji, więc jej późniejsza zmiana nie wpływa na wcześniej zarezerwowane lekcje.
- **Odwołanie przez ucznia** – możliwe najpóźniej 24 godziny przed lekcją. Uczeń otrzymuje zwrot, a w harmonogramie powstaje nowy wolny wiersz na ten sam termin.
- **Odwołanie przez korepetytora** – uczeń otrzymuje zwrot, a termin nie wraca do puli wolnych.
- **Przełożenie** – odwołanie starego terminu i rezerwacja nowego w jednej transakcji.
- **Historia** – odwołane wiersze nie są usuwane ani używane ponownie. Jeden wiersz w `schedule` to najwyżej jedna rezerwacja.
- **Tworzenie terminów** – przy generowaniu harmonogramu pomijane są terminy, które mają już jakikolwiek wiersz, także odwołany.

## Aspekty bazodanowe

Projekt koncentruje się na praktycznym wykorzystaniu mechanizmów PostgreSQL:

- **Transakcje i kontrola współbieżności** – termin można zająć tylko wtedy, gdy nadal ma status `free`, co zapobiega podwójnej rezerwacji przez wielu użytkowników.
- **Blokady rekordów** – zmiana salda blokuje wiersz użytkownika, dzięki czemu jednoczesne operacje są rozliczane po kolei.
- **Indeksy i optymalizacja zapytań** – przyspieszenie wyszukiwania korepetytorów i wolnych terminów oraz analiza wydajności z wykorzystaniem `EXPLAIN ANALYZE`.
- **Triggery:**
  - aktualizacja `users.balance` po dodaniu operacji do `payments`,
  - sprawdzanie ról, np. czy `tutor_id` wskazuje korepetytora, a `student_id` ucznia,
  - zapis daty rezerwacji i odwołania przy zmianie statusu terminu.
- **Integralność danych** – klucze główne i obce oraz ograniczenia `UNIQUE`, `CHECK` i `NOT NULL`, między innymi:
  - saldo nie może być ujemne,
  - korepetytor nie może mieć dwóch aktywnych terminów o tej samej godzinie (częściowy indeks `UNIQUE`),
  - zarezerwować można tylko przedmiot, którego uczy dany korepetytor (złożony klucz obcy),
  - jedna rezerwacja ma najwyżej jedno pobranie i jeden zwrot.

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
├── database/           # skrypty inicjujące bazę danych
├── backend/           # REST API – Node.js + Express.js
├── docs/              #opis aplikacji, poszczególnych etapów
├── docker-compose.yaml       # Konfiguracja Docker Compose
└── README.md
```

## Cele projektu

- Stworzenie funkcjonalnej aplikacji do zarządzania korepetycjami.
- Zaprojektowanie relacyjnej bazy danych z odpowiednimi powiązaniami i ograniczeniami.
- Zapewnienie spójności danych podczas równoczesnych operacji użytkowników.
- Optymalizacja zapytań SQL i analiza ich wydajności.
- Praktyczne wykorzystanie zaawansowanych mechanizmów PostgreSQL.

## Możliwe rozszerzenia

- Zadania domowe i ocenianie prac.
- Monitorowanie postępów uczniów.

## Jak uruchomić

Zmień nazwę z .env.example na .env, włącz Dockera, wykonaj docker compose up --build w katalogu z projektem, otwórz http://localhost:5173.

Po każdej zmianie plików w database/ trzeba uruchomić docker compose down -v, inaczej skrypty się nie wykonają.

## Zespół

Projekt realizowany w ramach przedmiotu **Bazy Danych** przez pięciosobowy zespół studentów.

## Status projektu

**W trakcie przygotowania** – etap projektowania bazy danych i architektury aplikacji.
