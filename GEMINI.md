# Książę Podziemi — kontekst dla agenta

## Jak powstała gra
- Paweł (syn Marcina) napisał pierwszą wersję w pliku `src/graPawl.html`. To był punkt wyjścia.
- Marcin rozwija grę dalej z pomocą Claude: grafika pixel-art, dźwięk, walka, bossowie, drzewko umiejętności, kuźnia, ekwipunek, kreator map i wersja mobilna.
- Gra jest w całości po polsku (interfejs, napisy, nazwy).

## Co jest ważne
- **Wersja mobilna dla telefonu jest najważniejsza.** Paweł gra na iPhonie, a Samsung i iPhone muszą działać płynnie (60 fps). Każda zmiana w grafice czy efektach musi zostać sprawdzona pod kątem wydajności na telefonie.
- **Sterowanie dotykiem:** joystick po lewej, przyciski po prawej. Gracz może zmienić stronę (tryb leworęczny) i kolejność przycisków. Przyciski mają być prawie przezroczyste.
- **Pasek szybkich menu z góry ekranu** (Kuźnia, Skille, Ekwipunek, Wygląd) otwiera się pociągnięciem uchwytu w dół, nie stuknięciem.
- **Zalane Jaskinie** (`src/flood.js`): 4 odcinki z nurkowaniem i zapasem powietrza, wplecione w kampanię po rozdziałach 2, 7, 11 i 16 (`FLOOD_AT`). Przeprawy zostają po co trzecim rozdziale.
- **Wygląd bossów** (`src/bossart.js`): klatki rysowane kodem do pamięci, stopy w punkcie (48, 82). Ataki i zachowanie są osobno w `src/boss.js`.
- **Menu pauzy** zawiera: Wznów, Restart, Ustawienia, Menu główne. Wygląd jest na górnym pasku i w menu głównym.
- **Publikowane pliki w katalogu głównym** (Netlify): `index.html` to rozdzielacz, który według urządzenia otwiera `mobile.html` (telefon, tablet) albo `pc.html` (komputer). Ręczny wybór zapamiętuje `?v=pc` / `?v=mobile`, a `?v=auto` wraca do wykrywania; w Ustawieniach gry jest przycisk zmiany wersji. Tych plików nie edytuj ręcznie: źródło rozdzielacza to `src/launcher.html`, resztę buduje `build.py`.

## Jak budować
1. Wejdź do katalogu `src/`.
2. Uruchom `python3 build.py mobile publish`. Wymaga Node.js i `npx esbuild`.
3. Polecenie samo skopiuje do katalogu głównego `index.html` (rozdzielacz), `mobile.html` i `pc.html`.
4. Zatwierdź zmiany i wyślij je na `main`. Netlify opublikuje grę automatycznie.

## Zasady dla agenta
- Odpowiadaj po polsku, chyba że Marcin pisze po angielsku.
- Nie zmieniaj publikacji (Netlify) ani ustawień repozytorium bez wyraźnej zgody Marcina.
- Przed zmianami sprawdź, czy wersja mobilna nadal się buduje i działa w przeglądarce w trybie telefonu.
- Nie zmieniaj czcionek, kolorów motywu ani stylu pixel-art bez prośby Marcina.
