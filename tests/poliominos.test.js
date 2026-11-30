/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: tests/poliominos.test.js
 * ROL: Proves dels poliòminos (sense navegador): quants n'hi ha de cada mida,
 *      la forma canònica no canvia en girar, reflectir o moure (300 casos a
 *      l'atzar), connectat(), avalua() i valida() (el que es llegeix de localStorage).
 * ÚS: node tests/poliominos.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const PL = require('../js/motor/poliominos.js');
const P = require('../js/motor/peces.js');

suite('1. Quants n’hi ha');
{
    eq(
        '1, 1, 2, 5, 12, 35 (de 1 a 6 quadrets)',
        [1, 2, 3, 4, 5, 6].map(n => PL.tots(n).length).join(', '),
        '1, 1, 2, 5, 12, 35'
    );
    for (const n of [3, 4, 5]) eq(`QUANTS[${n}] és el que surt`, PL.QUANTS[n], PL.tots(n).length);
    ok(
        'el contorn de cada pentòmino té àrea 5',
        PL.tots(5).every(t => Math.abs(P.area(P.FORMES.poliomino(PL.caselles(t))) - 5) < 1e-9)
    );
}

suite('2. La forma canònica no depèn de la posició');
{
    let s = 99;
    const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0), s / 4294967296);
    const F = [
        (x, y) => [x, y],
        (x, y) => [-y, x],
        (x, y) => [-x, -y],
        (x, y) => [y, -x],
        (x, y) => [-x, y],
        (x, y) => [y, x],
        (x, y) => [x, -y],
        (x, y) => [-y, -x],
    ];
    const tots = PL.tots(5).concat(PL.tots(4));
    let bons = 0;
    for (let k = 0; k < 300; k++) {
        const t = tots[Math.floor(rnd() * tots.length)];
        const f = F[Math.floor(rnd() * 8)];
        const dx = Math.floor(rnd() * 9) - 4,
            dy = Math.floor(rnd() * 9) - 4;
        const cel = PL.caselles(t)
            .map(c => f(c[0], c[1]))
            .map(c => [c[0] + dx, c[1] + dy]);
        // barrejades
        cel.sort(() => 0).reverse();
        if (PL.canonica(cel) === t) bons++;
    }
    eq('300 de 300', bons, 300);
    ok(
        'la L i la J són la mateixa (reflexió)',
        PL.canonica([
            [0, 0],
            [0, 1],
            [0, 2],
            [1, 0],
        ]) ===
            PL.canonica([
                [1, 0],
                [1, 1],
                [1, 2],
                [0, 0],
            ])
    );
    ok(
        'la I i la L no',
        PL.canonica([
            [0, 0],
            [0, 1],
            [0, 2],
            [0, 3],
        ]) !==
            PL.canonica([
                [0, 0],
                [0, 1],
                [0, 2],
                [1, 0],
            ])
    );
}

suite('3. connectat i avalua');
{
    ok(
        'en fila: connectat',
        PL.connectat([
            [0, 0],
            [1, 0],
            [2, 0],
        ])
    );
    ok(
        'només per un vèrtex: no',
        !PL.connectat([
            [0, 0],
            [1, 1],
            [2, 2],
        ])
    );
    ok('buit: no', !PL.connectat([]));
    eq('res marcat → buit', PL.avalua([], 3, []).estat, 'buit');
    eq(
        '4 quadrets quan en calen 3 → mida',
        PL.avalua(
            [
                [0, 0],
                [1, 0],
                [2, 0],
                [3, 0],
            ],
            3,
            []
        ).estat,
        'mida'
    );
    eq(
        'separats → solt',
        PL.avalua(
            [
                [0, 0],
                [1, 0],
                [3, 0],
            ],
            3,
            []
        ).estat,
        'solt'
    );
    const r = PL.avalua(
        [
            [0, 0],
            [1, 0],
            [2, 0],
        ],
        3,
        []
    );
    eq('nou', r.estat, 'nou');
    eq(
        'el mateix en vertical → repetit',
        PL.avalua(
            [
                [4, 1],
                [4, 2],
                [4, 3],
            ],
            3,
            [r.canonica]
        ).estat,
        'repetit'
    );
}

suite('4. valida (el que es llegeix de localStorage)');
{
    const bo = PL.tots(3);
    eq('dos triòminos bons', PL.valida(bo, 3).length, 2);
    eq('repetits fora', PL.valida([bo[0], bo[0]], 3).length, 1);
    eq('de mida equivocada fora', PL.valida(PL.tots(4), 3).length, 0);
    eq('textos no canònics fora', PL.valida(['1,0;0,0;2,0'], 3).length, 0);
    eq('brossa fora', PL.valida([42, null, '<b>', 'x,y'], 3).length, 0);
    eq('no és una llista → buida', PL.valida('hola', 3).length, 0);
    eq('mai més dels que hi ha', PL.valida(PL.tots(5).concat(PL.tots(5)), 5).length, 12);
}

finish('POLIÒMINOS');
