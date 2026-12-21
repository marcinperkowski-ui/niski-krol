# Wysoki Król: Pieśń Podziemi — kontekst dla agenta

## Jak powstała gra
- Paweł (syn Marcina) napisał pierwszą wersję w pliku `src/graPawl.html`. To był punkt wyjścia.
- Marcin rozwija grę dalej z pomocą Claude: grafika pixel-art, dźwięk, walka, bossowie, drzewko umiejętności, kuźnia, ekwipunek, kreator map i wersja mobilna.
- Gra jest w całości po polsku (interfejs, napisy, nazwy).

## Co jest ważne
- **Wersja mobilna dla telefonu jest najważniejsza.** Paweł gra na iPhonie, a Samsung i iPhone muszą działać płynnie (60 fps). Każda zmiana w grafice czy efektach musi zostać sprawdzona pod kątem wydajności na telefonie.
- **Sterowanie dotykiem:** joystick po lewej, przyciski po prawej. Gracz może zmienić stronę (tryb leworęczny) i kolejność przycisków. Przyciski mają być prawie przezroczyste.
- **Pasek szybkich menu z góry ekranu** (Kuźnia, Skille, Ekwipunek) otwiera się pociągnięciem uchwytu w dół, nie stuknięciem.
- **Menu pauzy** zawiera: Wznów, Ustawienia, Wygląd, Restart, Menu główne.
- **Plik `index.html` w katalogu głównym to gotowa wersja mobilna** publikowana przez Netlify. Nie edytuj go ręcznie. Zmiany rób w `src/`, a potem przebuduj.

## Jak budować
1. Wejdź do katalogu `src/`.
2. Uruchom `python3 build.py mobile`. Wymaga Node.js i `npx esbuild`.
3. Wynik `src/graPawl_mobile.html` skopiuj jako `index.html` do katalogu głównego.
4. Zatwierdź zmiany i wyślij je na `main`. Netlify opublikuje grę automatycznie.

## Zasady dla agenta
- Odpowiadaj po polsku, chyba że Marcin pisze po angielsku.
- Nie zmieniaj publikacji (Netlify) ani ustawień repozytorium bez wyraźnej zgody Marcina.
- Przed zmianami sprawdź, czy wersja mobilna nadal się buduje i działa w przeglądarce w trybie telefonu.
- Nie zmieniaj czcionek, kolorów motywu ani stylu pixel-art bez prośby Marcina.
