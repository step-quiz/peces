# Peces

Matemàtiques amb peces que es mouen, es giren i encaixen, per a l'ESO: **tangram** (siluetes, fraccions i quadrats), **poliòminos** (troba'ls tots), **regletes** (fraccions) i una **taula lliure** per jugar o projectar a classe. Fet amb el motor de peces comú de step-quiz-commons, sense incrustar cap eina de fora.

Web: https://peces.step-quiz.net

## Tangram (`tangram.html`)

Les set peces del quadrat. S'arrosseguen; tocar una peça la gira 45°; el botó *Reflecteix* (o la tecla F) la gira com en un mirall. Amb el teclat: Tab per triar una peça, fletxes per moure-la, R per girar-la. Les peces s'enganxen als punts de la quadrícula i als vèrtexs de les altres peces. Tres grups de reptes; en cada grup el primer és obert i cada repte fet obre el següent.

| Repte | Què fa l'alumne |
|---|---|
| S1 · Quadrat | Siluetes: omplir la silueta amb les set peces |
| S2 · Triangle | |
| S3 · Rectangle | (silueta girada 45°: les peces s'enganxen a punts propis, sense quadrícula) |
| S4 · Paral·lelogram | |
| S5 · Trapezi isòsceles | (girada 45°) |
| S6 · Trapezi rectangle | |
| S7 · Hexàgon | |
| S8 · Barca | |
| F1 · El quadrat | Fraccions: cobrir una peça amb altres peces i escriure quina part del quadrat gran és (el triangle petit en fa 1/16) |
| F2 · El paral·lelogram | |
| F3 · El triangle mitjà | |
| F4 · El triangle gran | |
| F5 · La meitat | Omplir mig quadrat amb les cinc peces petites |
| Q1 · 1 peça | Quadrats: fer un quadrat amb n peces a la zona de muntatge |
| Q2 · 2 peces | |
| Q3 · 3 peces | |
| Q4 · 4 peces | |
| Q5 · 5 peces | |
| Q6 · 6 peces | No es pot: el botó *No es pot fer* és la resposta (i la frase diu per què, amb àrees) |
| Q7 · 7 peces | |

**El veredicte** (decisió D3): «Fet!» i una frase que diu per què; mai punts, comptes ni toleràncies. Una silueta és feta quan les peces de la zona de muntatge l'omplen exactament (`Peces.compara`); un quadrat, quan les peces de la zona no se solapen, n'hi ha les que demana el repte i fan un quadrat sense forats. Una fracció escrita s'accepta en qualsevol forma equivalent (`2/16` o `1/8`).

Totes les siluetes es poden fer: `tools/resol-tangram.js` en troba una solució (cobertura exacta sobre la quadrícula partida en quarts), i els tests la posen al taulell de debò i comproven que el web la dona per bona.

## Poliòminos (`poliominos.html`)

Formes de quadrets units pels costats. L'alumne marca quadrets en una quadrícula de 6 × 6 (tocant-los, o amb fletxes i Enter) i afegeix la forma a la col·lecció. Si ja la té (potser girada o reflectida), surt «Aquest ja el tens» i es marca a la galeria. La galeria té una casella buida per a cada forma que falta, sense números (decisió G4). Cada col·lecció completa obre la següent.

| Pas | Quadrets | Formes |
|---|---|---|
| P3 · Triòminos | 3 | 2 |
| P4 · Tetròminos | 4 | 5 |
| P5 · Pentòminos | 5 | 12 |

## Regletes (`regletes.html`)

Regletes de llargada 1 a 10, cadascuna del seu color (la llegenda és al panell). A baix hi ha una barra fixa; cada fila de sobre s'ha d'omplir amb regletes iguals de punta a punta (si una regleta es passa de la barra o en queda un forat, no compta). Algunes files demanen una llargada concreta i d'altres, quantes regletes iguals. Després, si el repte ho demana, l'alumne escriu una fracció; a R4 i R5 amb el denominador que demana (desens, sisens). El primer repte és obert i cada repte fet obre el següent. No s'hi fa servir cap nom de marca: són «regletes».

| Repte | Barra | Files |
|---|---|---|
| R1 · La meitat | 10 | dues regletes iguals |
| R2 · Un terç | 9 | regletes de 3; pregunta: 1/3 |
| R3 · Quarts | 8 | quatre regletes iguals; pregunta: 1/4 |
| R4 · Cinquens i desens | 10 | regletes de 2 i d'1; pregunta: 1/5 = 2/10 |
| R5 · El mur del 12 | 12 | meitats, terços, quarts i sisens; pregunta: 2/3 = 4/6 |

## Taula lliure (`taula.html`)

Sense reptes ni veredicte: afegir un tangram, els 12 pentòminos o les regletes de l'1 al 10, girar, reflectir, duplicar i treure la peça triada, desfer i refer, buidar la taula (dos clics), baixar-la en un fitxer i tornar-la a obrir. La primera vegada s'obre amb un tangram.

## Desar

Tot es desa en aquest navegador (`localStorage`, no surt de l'ordinador): `peces:v1:fets` (reptes fets, del tangram i de les regletes), `peces:v1:tangram` (on són les peces de cada repte), `peces:v1:actual` (el darrer repte del tangram obert), `peces:v1:regletes` (on són les regletes de cada repte), `peces:v1:actualregletes` (el darrer repte de regletes), `peces:v1:poliominos` (les col·leccions), `peces:v1:taula` (la taula lliure) i `peces:v1:gest` (la mà que ensenya el gest surt una sola vegada).

## Fitxers

| Fitxer | Què fa |
|---|---|
| `index.html`, `tangram.html`, `poliominos.html`, `regletes.html`, `taula.html` | Les pàgines |
| `js/motor/peces.js`, `js/ui/peces-svg.js`, `js/ui/gest.js`, `css/peces.css` | El motor de peces, el taulell, la mà del gest i el seu estil (fitxers comuns de step-quiz-commons: no s'editen aquí) |
| `js/motor/tangram.js` | Els reptes del tangram, el taulell de cada repte, la comprovació del quadrat i les fraccions |
| `js/motor/poliominos.js` | Forma canònica, connexió, quants n'hi ha |
| `js/motor/regletes.js` | Els reptes de regletes, el taulell, la comprovació de cada fila i de la fracció |
| `js/ui/textos.js` | Tots els textos que veu l'alumne |
| `js/ui/comu.js` | Desar i llegir, missatges |
| `js/ui/tangram.js`, `js/ui/poliominos.js`, `js/ui/regletes.js`, `js/ui/taula.js` | Els controladors de cada pàgina |
| `css/tokens.css`, `css/web.css` | Colors (clar i fosc) i estils |
| `tools/resol-tangram.js` | Resol siluetes de tangram (per als tests i per dissenyar-ne de noves) |

Funciona **obrint `index.html` amb doble clic** (sense servidor ni connexió). La CSP de `_headers` no deixa connectar enlloc.

## Proves

Des de l'arrel del repositori (només cal Node i Python 3):

```
node tests/run-all.js
```

`tests/tangram.test.js` (cada silueta i fracció té solució i el web la reconeix; quadrats d'1 a 7 peces, que han d'aguantar 300 moviments a l'atzar; amb 6 no se'n pot fer cap), `tests/poliominos.test.js` (1, 1, 2, 5, 12 i 35 formes; la forma canònica no canvia en 300 casos a l'atzar), `tests/regletes.test.js` (cada repte es pot fer amb les regletes del magatzem; forats, regletes desiguals o que es passen no compten; 300 files a l'atzar), `tests/repo.test.js`, `tools/versio.py` (els `?v=`) i `tests/docs_vs_codi.py` (aquest README quadra amb el codi).

Si canvies un CSS o un JS: `python3 tools/versio.py`.

## Pujar canvis

Es poden pujar ZIP a `_uploads/` (GitHub → `_uploads/` → *Add file* → *Upload files*): el workflow `.github/workflows/unzip-upload.yml` els descomprimeix a l'arrel i en fa commit. El workflow `.github/workflows/comuns.yml` posa al dia cada dia els fitxers comuns.

<!-- atribucio-centre:inici -->

---

Material desenvolupat per **David Arso Civil** per al Departament de Matemàtiques de l'INS Miquel Tarradell.
Contingut sota CC BY-NC-SA 4.0, codi sota llicència MIT. Vegeu [`LLICENCIA.md`](LLICENCIA.md).

<!-- atribucio-centre:final -->
