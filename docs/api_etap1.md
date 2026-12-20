# API: etap 1 (konta)

Ten plik ustala format żądań i odpowiedzi dla endpointów etapu 1. Lista wszystkich endpointów jest w rozdziale 4 w [opis.md](opis.md), a podział pracy w [Plan.md](Plan.md).


## Konwencje

Te zasady obowiązują we wszystkich etapach.

| Sprawa | Ustalenie |
|---|---|
| Adres | Wszystkie endpointy zaczynają się od `/api` |
| Format | JSON w obie strony, nagłówek `Content-Type: application/json` |
| Nazwy pól | `snake_case`, takie same jak kolumny w bazie, np. `first_name` |
| Id | Liczba |
| Kwoty | Liczba z dwoma miejscami po przecinku, np. `150.00` |
| Daty i godziny | Tekst ISO 8601 w UTC, np. `"2026-12-21T16:00:00.000Z"`. Frontend wyświetla czas lokalny. |
| Listy | Zwykła tablica `[...]`, bez stronicowania |
| Utworzenie zasobu | `201` i utworzony obiekt |
| Usunięcie zasobu | `204` bez treści |
| Błąd | `{ "error": "komunikat po polsku" }`. Frontend może pokazać komunikat bez zmian. |
| Hasło | `password_hash` nigdy nie trafia do odpowiedzi |

### Uwierzytelnianie

Rejestracja i logowanie zwracają token JWT. Endpointy, które wymagają logowania, przyjmują go w nagłówku:

```text
Authorization: Bearer eyJhbGciOi...
```

- Token zawiera `id` i `role` użytkownika i jest ważny 7 dni.
- Frontend trzyma token w `localStorage`. Wylogowanie to usunięcie tokenu, bez wywołania API.
- Identyfikator użytkownika backend zawsze bierze z tokenu, nigdy z treści żądania.

### Błędy wspólne dla wszystkich endpointów

| Kod | Treść | Kiedy |
|---|---|---|
| `401` | `{ "error": "Zaloguj się" }` | Brak tokenu, token nieprawidłowy albo wygasł. Frontend przekierowuje na logowanie. |
| `403` | `{ "error": "Brak uprawnień" }` | Endpoint jest dla innej roli |
| `500` | `{ "error": "Błąd serwera" }` | Nieoczekiwany błąd. Szczegóły trafiają tylko do logów backendu. |

### Obiekt użytkownika

Ten sam kształt zwracają rejestracja, logowanie i oba endpointy `/users/me`.

```json
{
  "id": 7,
  "email": "anna@example.com",
  "first_name": "Anna",
  "last_name": "Nowak",
  "role": "student",
  "balance": 150.00
}
```

| Pole | Typ | Uwagi |
|---|---|---|
| `id` | liczba | |
| `email` | tekst | Zapisany małymi literami |
| `first_name` | tekst | |
| `last_name` | tekst | |
| `role` | tekst | `"student"` albo `"tutor"` |
| `balance` | liczba | Korepetytor też ma to pole, zwykle `0.00` |

---

## POST /api/auth/register

Rola: — (bez logowania)

Tworzy konto i od razu loguje, więc frontend nie musi potem wywoływać logowania.

Żądanie:

```json
{
  "email": "anna@example.com",
  "password": "tajne1234",
  "first_name": "Anna",
  "last_name": "Nowak",
  "role": "student"
}
```

| Pole | Wymagane | Zasady |
|---|---|---|
| `email` | tak | Musi zawierać `@` |
| `password` | tak | Co najmniej 8 znaków |
| `first_name` | tak | Niepusty tekst |
| `last_name` | tak | Niepusty tekst |
| `role` | tak | `"student"` albo `"tutor"` |

Odpowiedź `201`:

```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "id": 7,
    "email": "anna@example.com",
    "first_name": "Anna",
    "last_name": "Nowak",
    "role": "student",
    "balance": 0.00
  }
}
```

Błędy:

| Kod | Treść |
|---|---|
| `400` | `{ "error": "Uzupełnij wszystkie pola" }` |
| `400` | `{ "error": "Hasło musi mieć co najmniej 8 znaków" }` |
| `400` | `{ "error": "Nieprawidłowa rola" }` |
| `409` | `{ "error": "Konto z tym adresem e-mail już istnieje" }` |

---

## POST /api/auth/login

Rola: — (bez logowania)

Żądanie:

```json
{
  "email": "anna@example.com",
  "password": "tajne1234"
}
```

Odpowiedź `200`: taka sama jak przy rejestracji, czyli `token` i `user`.

```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "id": 7,
    "email": "anna@example.com",
    "first_name": "Anna",
    "last_name": "Nowak",
    "role": "student",
    "balance": 150.00
  }
}
```

Błędy:

| Kod | Treść |
|---|---|
| `400` | `{ "error": "Podaj e-mail i hasło" }` |
| `401` | `{ "error": "Nieprawidłowy e-mail lub hasło" }` |

Komunikat jest ten sam, gdy konto nie istnieje i gdy hasło jest złe. Dzięki temu nie da się sprawdzić, czy dany e-mail ma konto.

---

## GET /api/users/me

Rola: uczeń, korepetytor

Zwraca dane zalogowanego użytkownika. Frontend wywołuje go po odświeżeniu strony, żeby sprawdzić, czy zapisany token jest ważny, i pobrać aktualne saldo.

Żądanie: bez treści, tylko nagłówek `Authorization`.

Odpowiedź `200`: [obiekt użytkownika](#obiekt-użytkownika).

```json
{
  "id": 7,
  "email": "anna@example.com",
  "first_name": "Anna",
  "last_name": "Nowak",
  "role": "student",
  "balance": 150.00
}
```

Błędy: tylko [wspólne](#błędy-wspólne-dla-wszystkich-endpointów).

---

## PATCH /api/users/me

Rola: uczeń, korepetytor

Zmienia imię lub nazwisko. Można wysłać jedno pole albo oba.

Żądanie:

```json
{
  "first_name": "Anna",
  "last_name": "Kowalska"
}
```

| Pole | Wymagane | Zasady |
|---|---|---|
| `first_name` | nie | Niepusty tekst |
| `last_name` | nie | Niepusty tekst |

Inne pola, np. `email`, `role` albo `balance`, backend pomija. Nie da się nimi zmienić roli ani salda.

Odpowiedź `200`: zaktualizowany [obiekt użytkownika](#obiekt-użytkownika).

```json
{
  "id": 7,
  "email": "anna@example.com",
  "first_name": "Anna",
  "last_name": "Kowalska",
  "role": "student",
  "balance": 150.00
}
```

Błędy:

| Kod | Treść |
|---|---|
| `400` | `{ "error": "Podaj imię lub nazwisko" }` |
| `400` | `{ "error": "Imię i nazwisko nie mogą być puste" }` |

---

## Uwagi dla backendu

- **Liczby z bazy.** `pg` zwraca kolumny `NUMERIC` i `BIGINT` jako tekst. Żeby kwoty i id były liczbami, `db.js` ustawia:
  ```js
  const { types } = require('pg')
  types.setTypeParser(1700, parseFloat)  // NUMERIC
  types.setTypeParser(20, Number)        // BIGINT
  ```
- **Hasła** zapisuje i sprawdza baza przez `pgcrypto`:
  ```sql
  -- rejestracja
  INSERT INTO users (email, password_hash, first_name, last_name, role)
  VALUES (lower($1), crypt($2, gen_salt('bf')), $3, $4, $5)
  RETURNING id, email, first_name, last_name, role, balance;

  -- logowanie
  SELECT id, email, first_name, last_name, role, balance
  FROM users
  WHERE email = lower($1) AND password_hash = crypt($2, password_hash);
  ```
- **Zajęty e-mail** to błąd `23505` z ograniczenia `UNIQUE` na `users.email`. Wspólna obsługa błędów zwraca dla niego ogólny komunikat, więc rejestracja łapie go sama i zwraca komunikat z tabeli wyżej.
- **Token** tworzy `jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: '7d' })`.
