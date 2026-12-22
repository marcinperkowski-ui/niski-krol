# Książę Podziemi

Gra 2D pixel-art publikowana przez Netlify. `index.html` w katalogu głównym sam wybiera wersję według urządzenia: `mobile.html` na telefonie i tablecie, `pc.html` na komputerze.

Przebudowa obu wersji i rozdzielacza (wymaga Node.js i `npx esbuild`):

    cd src && python3 build.py mobile publish

Polecenie kopiuje `index.html`, `mobile.html` i `pc.html` do katalogu głównego. Potem wyślij zmiany na `main`.
