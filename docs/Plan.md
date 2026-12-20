## Role

| Skrót | Rola |
|---|---|
| B1, B2, B3 | Backend: SQL i Express |
| F1, F2 | Frontend: Vue |

W etapach 3 i 4 osoby z frontendu dostają też po jednym zadaniu bazodanowym.

## Zasady

- **Na początku etapu** ustalamy, jak wygląda JSON każdego nowego endpointu. Frontend pracuje wtedy na danych testowych wpisanych w kodzie i nie czeka na backend.
- **Każdy pracuje na własnej gałęzi** i we własnych plikach. Przed scaleniem z `main` ktoś drugi przegląda zmiany.

## Podsumowanie

| Etap | Temat | Endpointy | Najtrudniejsze |
|---|---|---|---|
| 1 | Fundament i konta | 4 | Schemat bazy, triggery, logowanie |
| 2 | Korepetytor | 8 | Generowanie harmonogramu |
| 3 | Uczeń | 6 | Transakcja rezerwacji, zapytanie wyszukiwania |
| 4 | Odwołania i jakość | 2 | Przełożenie, testy współbieżności, analiza wydajności |

---

## Etap 1: fundament i konta

**Cel:** baza ma wszystkie tabele, a użytkownik może się zarejestrować i zalogować.

### B1: schemat bazy (`database/01-schema.sql`)
- `CREATE EXTENSION pgcrypto` do haseł.
- Typy `ENUM`: `user_role`, `schedule_status`, `payment_type`.
- Sześć tabel według diagramu: klucze główne i obce, `NOT NULL`, proste `CHECK` (np. `balance >= 0`, `hourly_rate > 0`, `weekday` od 1 do 7).
- **Pierwszego dnia** tabele `users` i `payments`, żeby B2 i B3 mogli zacząć.
- Po schemacie: helper `tx()` do transakcji i wspólna obsługa błędów, która zamienia kody błędów PostgreSQL na kody HTTP (`23505` na 409, `23514` i `P0001` na 400).
- *Gotowe, gdy* po `down -v` i `up` polecenie `\dt` pokazuje 6 tabel.

### B2: reguły i dane testowe (`02-triggers.sql`, `03-seed.sql`)
- Triggery z rozdziału 3.4. Najpierw trigger salda, bo potrzebuje tylko `users` i `payments`. Potem sprawdzanie ról oraz `booked_at` i `cancelled_at`.
- Złożone ograniczenia z rozdziału 3.5: częściowe indeksy `UNIQUE` i `CHECK` zależny od statusu terminu.
- Dane testowe: kilka przedmiotów, 2–3 korepetytorów ze stawkami i dostępnością, kilku uczniów.
- Saldo uczniów nadajemy przez wiersze `deposit` w `payments`, bo saldo zmienia tylko trigger.
- Hasła zapisujemy przez `crypt('haslo', gen_salt('bf'))`, żeby dało się zalogować na kontach testowych.
- *Gotowe, gdy* ręczny `INSERT` pobrania większego niż saldo kończy się błędem.

### B3: konta
- `POST /api/auth/register` i `POST /api/auth/login`. Logowanie zwraca token JWT z `id` i `role`.
- Middleware `auth(role)`. Można go napisać i sprawdzić jeszcze przed gotową bazą, na ręcznie wygenerowanym tokenie.
- `GET /api/users/me` i `PATCH /api/users/me`.
- `JWT_SECRET` dopisany do `.env.example` i `docker-compose.yaml`.
- *Gotowe, gdy* bez tokenu `/api/users/me` zwraca 401, a z tokenem dane konta.

### F1: szkielet frontendu
- Router ze stronami.
- Klient API, który dokleja token, trzyma go w `localStorage`, a po odpowiedzi 401 przekierowuje na logowanie.
- Layout z menu, które zależy od roli.

### F2: ekrany konta
- Logowanie i rejestracja z wyborem roli.
- Profil: imię, nazwisko, saldo i ich edycja.

---

## Etap 2: korepetytor

**Cel:** korepetytor ustawia ofertę i dostępność, a system sam tworzy mu terminy.

### B1: oferta
- `GET /api/subjects`.
- `PUT /api/tutors/me/subjects/:subjectId`: dodanie przedmiotu albo zmiana stawki (`INSERT ... ON CONFLICT DO UPDATE`).
- `DELETE /api/tutors/me/subjects/:subjectId`. Jeśli istnieją lekcje z tego przedmiotu, klucz obcy blokuje usunięcie i zwracamy 409.
- Trasy `/tutors/me/...` muszą być zdefiniowane **przed** `/tutors/:id`, inaczej Express potraktuje `me` jako `:id`.

### B2: dostępność i generowanie terminów
- `GET`, `POST` i `DELETE /api/tutors/me/availability`.
- Przy usunięciu slotu jego przyszłe wolne terminy zmieniają status na `cancelled`, w tej samej transakcji.
- Zadanie w tle: zapytanie z rozdziału 3.3, uruchamiane przy starcie backendu i potem co godzinę.

### B3: terminy
- `POST /api/schedule`: jednorazowy wolny termin, z pustym `availability_id`.
- `GET /api/schedule/me?status=`: korepetytor widzi swoje terminy, uczeń swoje lekcje, razem z nazwą przedmiotu i danymi drugiej osoby.

### F1: panel oferty
- Lista przedmiotów korepetytora: dodawanie, zmiana stawki, usuwanie.

### F2: panel dostępności
- Edytor tygodnia: dzień i godzina, dodawanie i usuwanie.
- Lista własnych terminów i formularz terminu jednorazowego.

---

## Etap 3: uczeń

**Cel:** uczeń znajduje korepetytora i rezerwuje lekcję.

### B1: wyszukiwanie
- `GET /api/tutors?subject_id=&max_price=`: zapytanie z rozdziału 3.7, czyli korepetytorzy z danym przedmiotem, w cenie i z wolnym przyszłym terminem.
- `GET /api/tutors/:id`: profil z przedmiotami i stawkami.
- `GET /api/tutors/:id/schedule`: przyszłe wolne terminy.

### B2: rezerwacja
- `POST /api/schedule/:id/book`: transakcja z rozdziału 3.3.
- Logikę piszemy jako osobną funkcję `book(client, ...)`, bo w sprincie 4 użyje jej przełożenie.
- Gdy `UPDATE` zmieni 0 wierszy (termin zajęty), zwracamy 409. Brak środków to 400, bo zgłasza go `CHECK` na saldzie.

### B3: saldo
- `POST /api/payments/deposit`: kwota musi być dodatnia, saldo zwiększa trigger.
- `GET /api/payments`: historia operacji, od najnowszych.

### F1: wyszukiwarka
- Filtry przedmiotu i ceny, lista wyników.
- Profil korepetytora z wolnymi terminami.

### F2: rezerwacja i saldo
- Wybór terminu i przedmiotu, potwierdzenie z ceną.
- Ekran salda z wpłatą i historią operacji.

---

## Etap 4: odwołania i jakość

**Cel:** pełny cykl lekcji oraz wyniki do pokazania na zaliczeniu: testy i analiza wydajności.

### B1: odwołanie i wydajność
- **Najpierw** funkcja `cancel(client, ...)` i `POST /api/schedule/:id/cancel`, bo B2 na niej buduje. Funkcja obsługuje trzy przypadki:
  - uczeń: najpóźniej 24 godziny przed lekcją, ze zwrotem i nowym wolnym wierszem na ten sam termin,
  - korepetytor: bez limitu czasu, ze zwrotem, bez nowego wiersza,
  - wolny termin: tylko zmiana statusu na `cancelled`, bez zwrotu.
- Potem `EXPLAIN ANALYZE` zapytania wyszukiwania przed dodaniem indeksów z rozdziału 3.7 i po nim, na danych od F1. Wyniki trafiają do `opis.md`: krótka tabela z czasami i zdanie o zmianie planu z `Seq Scan` na `Index Scan`.

### B2: przełożenie
- `POST /api/schedule/:id/reschedule`: `cancel` i `book` w jednej transakcji. Jeśli nowy termin jest zajęty, cofamy wszystko i stara lekcja zostaje bez zmian.
- Testy odwołania i przełożenia, w tym zasady 24 godzin i zwrotów.

### B3: automatyka i testy współbieżności
- Zadanie w tle: lekcje `booked` godzinę po rozpoczęciu zmieniają status na `completed`.
- Testy w Vitest i Supertest:
  - dwóch uczniów jednocześnie rezerwuje ten sam termin: jeden dostaje 201, drugi 409,
  - uczeń ma środki na jedną lekcję i rezerwuje dwie naraz: jedna przechodzi, druga nie.

### F1: moje lekcje i dane do pomiarów
- Widok „Moje lekcje” z zakładkami „nadchodzące” i „historia” oraz filtrem statusu.
- Zadanie bazodanowe: skrypt, który przez `generate_series` dodaje dużo danych, np. 100 korepetytorów i 50 000 terminów. Bez tego indeksy nie zrobią różnicy w pomiarach B1.

### F2: odwoływanie i dopracowanie
- Przyciski „odwołaj” i „przełóż”. Przy przełożeniu uczeń wybiera nowy termin z wolnych terminów korepetytora.
- Czytelne komunikaty błędów, poprawki wyglądu.
- Zadanie bazodanowe (opcjonalne, jeśli zostanie czasu): zapytanie statystyczne z modułu 5, np. zarobki korepetytora z lekcji `completed`. Wymaga dopisania endpointu do rozdziału 4 w `opis.md`.


---


## Podział zadań na etapy

| Etap | B1 | B2 | B3 | F1 | F2 |
|---|---|---|---|---|---|
| 1. Fundament i konta | Schemat bazy, `tx()`, obsługa błędów | Triggery, złożone ograniczenia, dane testowe | Rejestracja, logowanie, middleware `auth`, `/users/me` | Router, klient API, layout | Logowanie, rejestracja, profil |
| 2. Korepetytor | Przedmioty i stawki korepetytora | Dostępność, generowanie terminów | Termin jednorazowy, `/schedule/me` | Panel oferty | Panel dostępności, lista terminów |
| 3. Uczeń | Wyszukiwanie, profil i wolne terminy korepetytora | Rezerwacja | Wpłata, historia operacji | Wyszukiwarka, profil korepetytora | Rezerwacja, ekran salda |
| 4. Odwołania i jakość | Odwołanie, `EXPLAIN ANALYZE` | Przełożenie, testy odwołań | Zadanie `completed`, testy współbieżności | Moje lekcje, skrypt z dużą ilością danych | Odwoływanie i przekładanie, dopracowanie wyglądu |
