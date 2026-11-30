#!/usr/bin/env python3
"""
PROJECTE: peces (Step Quiz, vanilla JS)
FITXER: tests/docs_vs_codi.py
ROL: Que el README diu el mateix que el codi:
  - les rutes entre `cometes` del README existeixen;
  - la taula del tangram té S1–S8, F1–F5 i Q1–Q7 amb els noms de
    js/ui/textos.js, en l'ordre de js/motor/tangram.js;
  - la taula dels poliòminos té P3–P5 amb els noms i el nombre de formes;
  - les claus de localStorage són les de js/ui/comu.js;
  - els nombres que cita (300 moviments, 300 casos) són els dels tests.
ÚS: python3 tests/docs_vs_codi.py   (només biblioteca estàndard)
"""
import pathlib
import re
import sys

ARREL = pathlib.Path(__file__).resolve().parent.parent
llegeix = lambda rel: (ARREL / rel).read_text(encoding='utf-8')
errors = []


def comprova(cond, msg):
    if not cond:
        errors.append(msg)


readme = llegeix('README.md')

# 1. Rutes citades
for ruta in re.findall(r'`([^`\s]+\.(?:js|css|html|py|yml|md))(?:\?[^`]*)?`', readme):
    rel = ruta.split('?')[0]
    if rel.startswith('.github/'):
        continue
    comprova((ARREL / rel).exists(), f'README.md cita `{rel}`, que no existeix')

# 2. Tangram
textos = llegeix('js/ui/textos.js')
motor = llegeix('js/motor/tangram.js')
ordre = re.findall(r"id: '([SF]\d+)'", motor) + [f'Q{n}' for n in range(1, 8)] + ['K1']
noms = dict(re.findall(r"^\s{12}([SFQK]\d+): \{\s*\n?\s*nom: '([^']+)'", textos, re.M))
files = re.findall(r'^\| ([SFQK]\d+) · ([^|]+?) \|', readme, re.M)
comprova([f for f, _ in files] == ordre, f'README.md: la taula del tangram no va en l’ordre {ordre}')
for f, nom in files:
    nc = noms.get(f, '').replace('’', "'")
    comprova(nom.replace('’', "'") == nc, f'README.md: {f} es diu «{nc}» a js/ui/textos.js, no «{nom}»')

# 3. Poliòminos
quants = dict(re.findall(r'(\d): (\d+)', re.search(r'var QUANTS = \{([^}]*)\}', llegeix('js/motor/poliominos.js')).group(1)))
for p, n in (('P3', '3'), ('P4', '4'), ('P5', '5')):
    nom = re.search(rf"{p}: \{{\s*nom: '([^']+)'", textos).group(1)
    comprova(re.search(rf'^\| {p} · {re.escape(nom)} \| {n} \| {quants[n]} \|', readme, re.M),
             f'README.md: falta la fila «| {p} · {nom} | {n} | {quants[n]} |»')

# 3b. Regletes
mr = llegeix('js/motor/regletes.js')
ids = re.findall(r"id: '(R\d+)',\s*ref: (\d+)", mr)
comprova(len(ids) == 5, f'js/motor/regletes.js hauria de tenir 5 reptes, en té {len(ids)}')
for rid, ref in ids:
    nom = re.search(rf"{rid}: \{{\s*nom: '([^']+)'", textos).group(1)
    comprova(re.search(rf'^\| {rid} · {re.escape(nom)} \| {ref} \|', readme, re.M),
             f'README.md: falta la fila «| {rid} · {nom} | {ref} |» (barra de {ref})')
comprova('k < 300' in llegeix('tests/regletes.test.js') and '300 files' in readme,
         'README.md i tests/regletes.test.js: 300 files a l’atzar')

# 3c. Fitxes d'àlgebra
ma = llegeix('js/motor/algebra.js')
for aid in re.findall(r"id: '(A[MFC]\d)',\s*grup", ma):
    nom = re.search(rf"\s{{12}}{aid}: \{{\s*nom: '([^']+)'", textos).group(1)
    comprova(f'| {aid} · {nom} |' in readme, f'README.md: falta la fila «| {aid} · {nom} |» de les fitxes')
xs = re.search(r'var XS = \[([^\]]+)\]', ma).group(1).replace(' ', '')
comprova(xs.replace('.', ',').replace(',', '; ', 0) and all(v.replace('.', ',') in readme for v in xs.split(',')),
         f'README.md ha de citar les x que es poden triar ({xs})')

# 4. Claus de localStorage
for clau in re.findall(r"'(peces:v1:[a-z]+)'", llegeix('js/ui/comu.js')):
    comprova(f'`{clau}`' in readme, f'README.md no cita la clau `{clau}` de js/ui/comu.js')

# 5. Nombres
comprova('k < 300' in llegeix('tests/tangram.test.js') and '300 moviments' in readme,
         'README.md i tests/tangram.test.js: 300 moviments a l’atzar')
comprova('k < 300' in llegeix('tests/poliominos.test.js') and '300 casos' in readme,
         'README.md i tests/poliominos.test.js: 300 casos a l’atzar')

if errors:
    print(f'✗ peces: {len(errors)} discrepàncies entre la documentació i el codi:')
    for e in errors:
        print('  - ' + e)
    sys.exit(1)
print('✓ peces: la documentació quadra amb el codi.')
