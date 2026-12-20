# 1. Podział funkcjonalności na 5 modułów

| Moduł | Status | Tabele |
|---|---|---|
| 1. Rezerwacje i harmonogram | w zakresie | `availability`, `schedule` |
| 2. Użytkownicy i wyszukiwanie korepetytorów | w zakresie | `users`, `subjects`, `tutor_subjects`, `schedule` |
| 3. Zarządzanie nauką | jeszcze nie wiadomo, poza historią lekcji | `schedule` |
| 4. Płatności i rozliczenia | w zakresie | `payments`, `users`, `schedule` |
| 5. Panel administracyjny i analityka | jeszcze nie wiadomo | `schedule`, `payments` |

## Moduł 1 — Rezerwacje i harmonogram
* Cotygodniowa dostępność korepetytora, np. każdy poniedziałek o 17:00.
* Harmonogram na najbliższe dwa tygodnie tworzony na podstawie dostępności.
* Rezerwowanie, przekładanie i odwoływanie lekcji.

> **Problem bazodanowy:** współbieżność rezerwacji i zapobieganie nakładaniu się terminów.

---

## Moduł 2 — Użytkownicy i wyszukiwanie korepetytorów
* Rejestracja i logowanie.
* Role: uczeń, korepetytor.
* Przedmioty i stawki korepetytora.
* Wyszukiwanie po przedmiocie, cenie i wolnych terminach.

> **Problem bazodanowy:** optymalizacja złożonych zapytań, indeksowanie oraz pilnowanie ról.

---

## Moduł 3 — Zarządzanie nauką - jeszcze nie wiadomo

Dostępne w obecnym schemacie:
* Historia lekcji zakończonych i odwołanych.

Wymaga dodatkowych tabel:
* Zadawanie i oddawanie prac domowych.
* Ocena postępów ucznia.
* Materiały edukacyjne przypisane do zajęć.

> **Problem bazodanowy:** zachowanie historii lekcji bez osobnej tabeli, a po rozbudowie relacje między lekcjami, uczniami i zadaniami.

---

## Moduł 4 — Płatności i rozliczenia
* Wpłaty na wirtualne saldo ucznia (bez rzeczywistych płatności).
* Pobranie ceny lekcji w chwili rezerwacji.
* Zwrot środków po odwołaniu lekcji.
* Saldo ucznia i historia operacji.

> **Problem bazodanowy:** transakcje ACID, blokady rekordów oraz zapobieganie podwójnemu pobraniu i podwójnemu zwrotowi.

---

## Moduł 5 — Panel administracyjny i analityka - jeszcze nie wiadomo

Dostępne w obecnym schemacie:
* Statystyki przeprowadzonych lekcji i zarobków korepetytorów.
* Historia operacji na saldzie oraz daty rezerwacji i odwołań.

Wymaga zmiany schematu:
* Panel administracyjny, ponieważ `users.role` nie ma roli administratora.

> **Problem bazodanowy:** agregacje, widoki zmaterializowane i optymalizacja zapytań analitycznych.

# 2. Schemat bazy danych

![Schemat bazy danych](schemat-bazy.png)

## Legenda

### Tabela na diagramie

Każda ramka to jedna tabela i ma trzy części:

1. **Nagłówek**: nazwa tabeli.
2. **Środek**: kolumny w postaci `nazwa : TYP`.
3. **Dół**: najważniejsze ograniczenia, np. dozwolone wartości. Tabela `subjects` nie ma tej części. Pełniejsza lista jest w rozdziale 3.5.

| Oznaczenie | Znaczenie |
|---|---|
| **pogrubiona nazwa** | Kolumna należy do klucza głównego |
| `«PK»` | Klucz główny: jednoznacznie wskazuje wiersz |
| `«PK, identity»` | Klucz główny generowany automatycznie (`GENERATED ALWAYS AS IDENTITY`) |
| `«FK»` | Klucz obcy: wskazuje wiersz w innej tabeli |
| `«PK, FK»` | Kolumna jest częścią klucza głównego i zarazem kluczem obcym |
| `«unique»` | Wartość nie może się powtórzyć w tabeli |
| `unique (a, b)` | Nie może się powtórzyć para wartości |
| `«enum»` | Typ wyliczeniowy PostgreSQL (`ENUM`) o stałym zestawie wartości |
| `[0..1]` przy kolumnie | Kolumna może być pusta (`NULL`); pozostałe są wymagane |

### Linie między tabelami

Linia oznacza powiązanie przez klucz obcy. Strzałka `▸` pokazuje kierunek czytania opisu, a nazwa w nawiasie to kolumna z kluczem obcym.

| Liczność na końcu linii | Znaczenie |
|---|---|
| `1` | Dokładnie jeden |
| `0..1` | Żaden albo jeden |
| `0..*` | Dowolnie wiele, także zero |
| `0..2` | Najwyżej dwa |

Przykład: `users 1 — ustala (tutor_id) ▸ — 0..* availability` czytamy: jeden korepetytor ustala dowolnie wiele slotów dostępności, a każdy slot należy do dokładnie jednego korepetytora.

### Wszystkie powiązania

| Od | Do | Klucz obcy | Znaczenie |
|---|---|---|---|
| `users` | `tutor_subjects` | `tutor_id` | Korepetytor uczy przedmiotów |
| `subjects` | `tutor_subjects` | `subject_id` | Przedmiot ma wielu korepetytorów |
| `users` | `availability` | `tutor_id` | Korepetytor ustala dostępność |
| `users` | `schedule` | `tutor_id` | Korepetytor prowadzi lekcję |
| `users` | `schedule` | `student_id` | Uczeń rezerwuje termin |
| `users` | `schedule` | `cancelled_by` | Użytkownik odwołał termin |
| `tutor_subjects` | `schedule` | `(tutor_id, subject_id)` | Lekcja dotyczy przedmiotu, którego uczy ten korepetytor |
| `availability` | `schedule` | `availability_id` | Termin powstał z tego slotu |
| `users` | `payments` | `user_id` | Użytkownik ma operacje na saldzie |
| `schedule` | `payments` | `schedule_id` | Lekcja ma najwyżej jedno pobranie i jeden zwrot |

### Wartości słownikowe

| Kolumna | Wartość | Znaczenie |
|---|---|---|
| `users.role` | `student` | Uczeń |
| | `tutor` | Korepetytor |
| `schedule.status` | `free` | Termin wolny |
| | `booked` | Termin zarezerwowany |
| | `completed` | Lekcja zakończona |
| | `cancelled` | Lekcja lub termin odwołany |
| `payments.type` | `deposit` | Wpłata na saldo, kwota dodatnia |
| | `charge` | Pobranie za lekcję, kwota ujemna |
| | `refund` | Zwrot za odwołaną lekcję, kwota dodatnia |
| `availability.weekday` | `1`–`7` | Poniedziałek–niedziela |

# 3. Działanie bazy danych

## 3.1. Rola poszczególnych tabel

**`users`** przechowuje konta uczniów i korepetytorów. Hasło jest zapisane jako skrót (`password_hash`). Kolumna `balance` to aktualne saldo; zmienia ją wyłącznie trigger po dodaniu wiersza do `payments`.

**`subjects`** to wspólna lista przedmiotów. Dzięki niej „Matematyka” istnieje w bazie raz i można po niej pewnie wyszukiwać.

**`tutor_subjects`** łączy korepetytorów z przedmiotami (relacja wiele do wielu) i przechowuje stawkę. Ten sam korepetytor może mieć inną stawkę za każdy przedmiot.

**`availability`** to szablon tygodnia, np. „poniedziałek 17:00”. Nie zawiera dat ani rezerwacji.

**`schedule`** to konkretne terminy, np. „21.12.2026 17:00”. Wolny termin ma puste dane rezerwacji. Po rezerwacji ten sam wiersz zawiera ucznia, przedmiot, cenę i datę rezerwacji.

**`payments`** działa jak wyciąg z konta: każda wpłata, pobranie i zwrot to nowy wiersz. Wierszy się nie edytuje ani nie usuwa.

## 3.2. Cykl życia terminu

```text
                 rezerwacja              lekcja się odbyła
      [free] ----------------> [booked] ------------------> [completed]
         |                        |
         | korepetytor            | uczeń lub korepetytor
         | usuwa termin           | odwołuje lekcję
         v                        v
     [cancelled]             [cancelled]
```

`completed` i `cancelled` to stany końcowe. Odwołany wiersz nigdy nie wraca do `free`. Jeśli termin ma być znów dostępny, powstaje nowy wiersz. Dlatego **jeden wiersz to najwyżej jedna rezerwacja**, a tabela `schedule` sama stanowi historię lekcji.

Przykład: uczeń 7 odwołał lekcję, a ten sam termin zajął uczeń 8.

| id | starts_at | status | student_id | price |
|---|---|---|---|---|
| 15 | 21.12.2026 17:00 | `cancelled` | 7 | 80 |
| 101 | 21.12.2026 17:00 | `booked` | 8 | 80 |

## 3.3. Najważniejsze operacje

W przykładach uczeń ma `id = 7`, a przedmiot `id = 3`. W aplikacji te wartości są parametrami zapytania. Jeśli któryś `UPDATE` zmieni 0 wierszy, backend przerywa operację i wykonuje `ROLLBACK`.

### Tworzenie harmonogramu

Backend uruchamia zapytanie raz dziennie. Uzupełnia ono terminy na kolejne 14 dni i pomija te, które mają już jakikolwiek wiersz, także odwołany. Dzięki temu nie odtwarza terminów usuniętych przez korepetytora.

```sql
INSERT INTO schedule (tutor_id, availability_id, starts_at)
SELECT t.tutor_id, t.id, t.starts_at
FROM (
  SELECT a.tutor_id, a.id,
         (d.day::date + a.start_time) AT TIME ZONE 'Europe/Warsaw' AS starts_at
  FROM availability a
  JOIN generate_series(current_date + 1, current_date + 14, interval '1 day') AS d(day)
    ON EXTRACT(ISODOW FROM d.day) = a.weekday
) t
WHERE NOT EXISTS (
  SELECT 1 FROM schedule s
  WHERE s.tutor_id = t.tutor_id AND s.starts_at = t.starts_at
)
ON CONFLICT DO NOTHING;
```

Usunięcie slotu z `availability` nie usuwa terminów, które już z niego powstały. Niezarezerwowane trzeba osobno oznaczyć jako `cancelled`.

### Wpłata

Do `payments` trafia wiersz `deposit`, a trigger zwiększa saldo. Wpłata jest wirtualna i nie ma powiązanej lekcji, więc `schedule_id` jest puste.

### Rezerwacja

1. Termin zmienia status na `booked`, ale tylko jeśli nadal jest wolny.
2. Stawka z `tutor_subjects` jest kopiowana do `schedule.price`. Późniejsza zmiana stawki nie zmienia ceny tej lekcji.
3. Do `payments` trafia pobranie, a trigger zmniejsza saldo.
4. Jeśli brakuje środków, baza odrzuca operację i termin pozostaje wolny.

```sql
BEGIN;

UPDATE schedule s
SET status = 'booked', student_id = 7, subject_id = 3, price = ts.hourly_rate
FROM tutor_subjects ts
WHERE s.id = 15 AND s.status = 'free' AND s.starts_at > now()
  AND ts.tutor_id = s.tutor_id AND ts.subject_id = 3;

INSERT INTO payments (user_id, type, amount, schedule_id)
SELECT student_id, 'charge', -price, id FROM schedule WHERE id = 15;

COMMIT;
```

### Odwołanie przez ucznia

Uczeń może odwołać lekcję najpóźniej 24 godziny przed jej rozpoczęciem. Dostaje zwrot, a w harmonogramie pojawia się nowy wolny wiersz na ten sam termin.

```sql
BEGIN;

UPDATE schedule
SET status = 'cancelled', cancelled_by = 7
WHERE id = 15 AND student_id = 7 AND status = 'booked'
  AND starts_at >= now() + interval '24 hours';

INSERT INTO payments (user_id, type, amount, schedule_id)
SELECT student_id, 'refund', price, id FROM schedule WHERE id = 15;

INSERT INTO schedule (tutor_id, availability_id, starts_at)
SELECT tutor_id, availability_id, starts_at FROM schedule WHERE id = 15;

COMMIT;
```

### Odwołanie przez korepetytora

Przebiega tak samo, ale bez limitu 24 godzin i bez ostatniego `INSERT`. Termin nie wraca do wolnych, bo korepetytor jest wtedy niedostępny. Jeśli odwołany termin był wolny, nie ma też zwrotu.

### Przełożenie lekcji

To odwołanie starego terminu i rezerwacja nowego **w jednej transakcji**. Zwrot jest wykonywany przed nowym pobraniem, więc uczeń nie potrzebuje środków na dwie lekcje naraz. Jeśli nowy termin okaże się zajęty, cała operacja jest cofana i stara lekcja pozostaje bez zmian. Nowa rezerwacja dostaje aktualną stawkę korepetytora. Gdy lekcję przekłada korepetytor, stary termin nie wraca do wolnych.

### Zakończenie lekcji

Po upływie godziny od rozpoczęcia backend zmienia status z `booked` na `completed`. Saldo się nie zmienia, bo cena została pobrana przy rezerwacji. Zarobki korepetytora to suma `price` z jego lekcji `completed`.

## 3.4. Triggery

| Tabela | Kiedy działa | Co robi |
|---|---|---|
| `payments` | po dodaniu wiersza | Dodaje `amount` do `users.balance` |
| `tutor_subjects`, `availability`, `schedule` | przed dodaniem lub zmianą wiersza | Sprawdza, czy `tutor_id` wskazuje korepetytora, a `student_id` ucznia |
| `schedule` | przed zmianą wiersza | Ustawia `booked_at` przy rezerwacji i `cancelled_at` przy odwołaniu |

Trigger działa w tej samej transakcji co operacja, która go wywołała. Jeśli zgłosi błąd, cofana jest całość, np. rezerwacja razem z pobraniem.

## 3.5. Ograniczenia pilnujące poprawności danych

| Zasada | Mechanizm |
|---|---|
| Saldo nie może być ujemne | `CHECK (balance >= 0)` |
| Korepetytor ma jeden aktywny termin o danej godzinie | `UNIQUE (tutor_id, starts_at) WHERE status <> 'cancelled'` |
| Uczeń nie ma dwóch lekcji o tej samej godzinie | `UNIQUE (student_id, starts_at) WHERE status IN ('booked', 'completed')` |
| Lekcje zaczynają się o pełnej godzinie, więc nie zachodzą na siebie | `CHECK` na `start_time` i `starts_at` |
| Można zarezerwować tylko przedmiot, którego uczy korepetytor | Klucz obcy `(tutor_id, subject_id)` |
| Wolny termin nie ma ucznia, przedmiotu ani ceny, a zarezerwowany i zakończony ma wszystkie trzy | `CHECK` zależny od `status` |
| Lekcja ma najwyżej jedno pobranie i jeden zwrot | `UNIQUE (schedule_id, type)` |
| Znak kwoty zgadza się z typem operacji | `CHECK` na `type` i `amount` |
| Wpłata nie ma lekcji, a pobranie i zwrot muszą ją mieć | `CHECK` na `type` i `schedule_id` |

## 3.6. Współbieżność

**Dwóch uczniów rezerwuje ten sam termin.** Pierwszy `UPDATE` blokuje wiersz w `schedule`. Drugi czeka, a po zatwierdzeniu pierwszej transakcji ponownie sprawdza warunek `status = 'free'`. Termin jest już zajęty, więc zmienia 0 wierszy i backend cofa operację.

**Jeden uczeń rezerwuje dwie lekcje naraz, a ma środki na jedną.** Oba pobrania zmieniają ten sam wiersz w `users`, więc drugie czeka na pierwsze. Potem widzi już pomniejszone saldo, `CHECK (balance >= 0)` zgłasza błąd i druga rezerwacja jest cofana.

Oba przypadki działają na domyślnym poziomie izolacji PostgreSQL (`READ COMMITTED`).

## 3.7. Wyszukiwanie i indeksy

Wyszukiwarka łączy `users`, `tutor_subjects` i `schedule`. Pokazuje korepetytorów, którzy uczą danego przedmiotu, mieszczą się w cenie i mają przyszły termin `free`. Nie korzysta z `availability`, bo ta tabela nie wie, które terminy są zajęte.

| Indeks | Do czego służy |
|---|---|
| `tutor_subjects (subject_id, hourly_rate)` | Filtrowanie po przedmiocie i cenie |
| `schedule (tutor_id, starts_at) WHERE status = 'free'` | Szukanie wolnych terminów |
| `schedule (student_id, starts_at)` | Historia lekcji ucznia |
| `payments (user_id, created_at)` | Historia operacji na saldzie |

Skuteczność indeksów porównamy przez `EXPLAIN ANALYZE` przed ich dodaniem i po nim.

## 3.8. Czego obecny schemat nie obejmuje

* Prac domowych, ocen i materiałów (moduł 3).
* Roli administratora (moduł 5).
* Stałych rezerwacji ucznia: cykliczna jest dostępność korepetytora, a każdą lekcję uczeń rezerwuje osobno.
* Wypłat dla korepetytorów: zarobki są tylko obliczane z zakończonych lekcji.
* Pełnego dziennika zmian: zapisywane są tylko daty rezerwacji i odwołania oraz osoba odwołująca.

# 4. API

Backend udostępnia REST API w formacie JSON pod adresem `/api`. Kolumna „Rola” mówi, kto może wywołać endpoint. Kreska (—) oznacza endpoint dostępny bez logowania. Pozostałe wymagają nagłówka `Authorization: Bearer <token>`, a token zwraca logowanie. Identyfikator użytkownika backend zawsze odczytuje z tokenu, nigdy z treści żądania. Błąd ma postać `{ "error": "komunikat" }`.

Tworzenie harmonogramu i oznaczanie lekcji jako `completed` nie mają endpointów. Backend wykonuje je automatycznie co godzinę (rozdział 3.3).

### Konto

| Metoda | Endpoint | Rola | Opis |
|---|---|---|---|
| `POST` | `/api/auth/register` | — | Rejestracja: `email`, `password`, `first_name`, `last_name`, `role` |
| `POST` | `/api/auth/login` | — | Logowanie, zwraca token JWT |
| `GET` | `/api/users/me` | uczeń, korepetytor | Dane konta i aktualne saldo |
| `PATCH` | `/api/users/me` | uczeń, korepetytor | Zmiana imienia i nazwiska |

### Wyszukiwanie korepetytorów

| Metoda | Endpoint | Rola | Opis |
|---|---|---|---|
| `GET` | `/api/subjects` | — | Lista przedmiotów |
| `GET` | `/api/tutors?subject_id=&max_price=` | — | Korepetytorzy, którzy uczą przedmiotu, mieszczą się w cenie i mają wolne terminy |
| `GET` | `/api/tutors/:id` | — | Profil korepetytora z przedmiotami i stawkami |
| `GET` | `/api/tutors/:id/schedule` | — | Przyszłe wolne terminy korepetytora |

### Oferta i dostępność korepetytora

| Metoda | Endpoint | Rola | Opis |
|---|---|---|---|
| `PUT` | `/api/tutors/me/subjects/:subjectId` | korepetytor | Dodanie przedmiotu lub zmiana stawki: `hourly_rate` |
| `DELETE` | `/api/tutors/me/subjects/:subjectId` | korepetytor | Usunięcie przedmiotu z oferty |
| `GET` | `/api/tutors/me/availability` | korepetytor | Własna dostępność tygodniowa |
| `POST` | `/api/tutors/me/availability` | korepetytor | Dodanie cyklicznego slotu: `weekday`, `start_time` |
| `DELETE` | `/api/tutors/me/availability/:id` | korepetytor | Usunięcie slotu i odwołanie jego wolnych terminów |

### Harmonogram i rezerwacje

| Metoda | Endpoint | Rola | Opis |
|---|---|---|---|
| `GET` | `/api/schedule/me?status=` | uczeń, korepetytor | Lekcje i terminy użytkownika, także historia |
| `POST` | `/api/schedule` | korepetytor | Dodanie jednorazowego wolnego terminu: `starts_at` |
| `POST` | `/api/schedule/:id/book` | uczeń | Rezerwacja i pobranie opłaty: `subject_id` |
| `POST` | `/api/schedule/:id/cancel` | uczeń, korepetytor | Odwołanie lekcji lub wolnego terminu, ze zwrotem, jeśli lekcja była opłacona |
| `POST` | `/api/schedule/:id/reschedule` | uczeń, korepetytor | Przełożenie lekcji na inny termin: `new_schedule_id` |

### Saldo

| Metoda | Endpoint | Rola | Opis |
|---|---|---|---|
| `GET` | `/api/payments` | uczeń, korepetytor | Historia operacji na saldzie |
| `POST` | `/api/payments/deposit` | uczeń | Wirtualna wpłata na saldo: `amount` |
