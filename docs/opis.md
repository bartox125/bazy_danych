# 1. Podział funkcjonalności na 5 modułów

## Moduł 1 — Rezerwacje i harmonogram
* Kalendarz dostępności korepetytorów.
* Rezerwowanie, przekładanie i odwoływanie lekcji.
* Cykliczne terminy, np. każdy poniedziałek o 17:00.
* Lista rezerwowa na zajęte terminy.

> **Problem bazodanowy:** współbieżność rezerwacji i zapobieganie nakładaniu się terminów.

---

## Moduł 2 — Użytkownicy i wyszukiwanie korepetytorów
* Rejestracja i logowanie.
* Role: uczeń, korepetytor, administrator.
* Wyszukiwanie po przedmiocie, cenie i dostępności.
* Opinie i oceny korepetytorów.

> **Problem bazodanowy:** optymalizacja złożonych zapytań, indeksowanie oraz kontrola dostępu do danych.

---

## Moduł 3 — Zarządzanie nauką
* Zadawanie i oddawanie prac domowych.
* Historia wykonanych lekcji.
* Ocena postępów ucznia.
* Materiały edukacyjne przypisane do zajęć.

> **Problem bazodanowy:** przechowywanie historii zmian oraz relacje między lekcjami, uczniami i zadaniami.

---

## Moduł 4 — Płatności i rozliczenia
* Rejestrowanie płatności za lekcje.
* Pakiety lekcji opłacane z góry.
* Zwroty środków po odwołaniu zajęć.
* Saldo ucznia i historia operacji.

> **Problem bazodanowy:** transakcje ACID oraz zapobieganie podwójnemu wykorzystaniu opłaconej lekcji.

---

## Moduł 5 — Panel administracyjny i analityka
* Statystyki przeprowadzonych lekcji.
* Raporty przychodów korepetytorów.
* Ranking najpopularniejszych przedmiotów.
* Historia operacji i zmian rezerwacji.

> **Problem bazodanowy:** agregacje, widoki materializowane i optymalizacja zapytań analitycznych.