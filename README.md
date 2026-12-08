# Nio ringar

Ett kinesiskt ringpussel, *jiǔliánhuán* (九连环, ”nio länkade ringar”), för åk 4–9. Barnet tar av
ringarna från stången en i taget; mönstret av ringar på och av visas som ettor och nollor, och som ett
vanligt binärt tal som säger hur många drag som är kvar. Del av serien **Världens spel** på skolappar.org.

- `index.html` – meny, kortet ”Var kommer spelet ifrån?”, spelet (allt i HTML/SVG, ingen byggsteg).
- `app.js` – pusslet, rita, Kottens tips, testkroken `window.__nr`.
- `ursprung.js` + `style.css` – seriens ram (karta, tidslinje, ord, ”Visste du?”, ”Vi vet inte säkert”,
  släktträd), likadan i alla spel i serien.
- `kotten.js`, `kotten/`, `sma-ljud.js` – maskoten och de små ljuden (samma filer som i de andra apparna).
- `larare.html` – för lärare: regler, Lgr22, källor, diskussionsfrågor.
- `sw.js`, `manifest.webmanifest` – fungerar offline och kan läggas på hemskärmen.

## Regler (så som appen spelar dem)

- Ring 1 är ringen längst till höger. Den får alltid tas av eller sättas på.
- Ring *k* > 1 får tas av eller sättas på bara när ring *k*−1 sitter på och alla ringar till höger om
  den (1 … *k*−2) är av.
- Mål: alla ringar av. Efter det: ”tvärtom”, alla på igen.
- 3–9 ringar. Minsta antal drag från alla på: 5, 10, 21, 42, 85, 170, 341.
- ”Lär dig reglerna”: tre steg (1, 2 och 3 ringar), en regel i taget.
- Ingen motståndare. Frågetecknet ger Kottens tips: nästa ring i den kortaste lösningen (grön).

Matematiken: ringarna är en binärt reflekterad Gray-kod *g*. Det binära talet *b* (b = g XOR g>>1 XOR
g>>2 …) är exakt antalet drag kvar till alla av, och tillståndens graf är en enda lång väg.

## Testkrok

```js
__nr.start(n, 'av'|'pa')  // nytt pussel med n ringar (3–9)
__nr.larDig(i)            // lektionssteg i (0–2)
__nr.tap(k)               // tryck på ring k (1 = längst till höger); false om den sitter fast
__nr.hint()               // Kottens tips: vilken ring som är nästa
__nr.solve()              // spelar den kortaste lösningen härifrån, returnerar antal drag
__nr.next()               // knappen ”Nästa” efter en lösning
__nr.state()              // { n, rings, goal, moves, min, left, solved, lesson, hint, text, errs }
```

## AI

Texten, reglerna och Kottens tips skrevs med AI när spelet byggdes och ligger färdiga i appen. Inget
skickas till någon AI när barnet spelar, inget barns data lämnar enheten och barnet kan därför aldrig
få ett oväntat svar.

## Drift

Statisk sida. `Dockerfile` + `deploy/nginx.conf` (nginx på port 8080) som de andra apparna.
Adress när den publiceras: https://nioringar.skolappar.org/
