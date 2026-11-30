/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: tests/algebra.test.js
 * ROL: Proves de les fitxes d'àlgebra (sense navegador):
 *   1. Cada repte té una solució (les fitxes posades cel·la a cel·la) que
 *      forma() dona per bona amb totes les x que es poden triar (XS); sense una fitxa, amb una
 *      de més o amb una moguda, no.
 *   2. Posicions m·x + n: logica() i amb() tornen les fitxes al mateix lloc;
 *      300 posicions a l'atzar.
 *   3. Expressions: el que s'entén i el que no; respostes de cada repte (bona,
 *      equivalent però sense la forma que demana, equivocada).
 *   4. Taulell i cadena.
 * ÚS: node tests/algebra.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const P = require('../js/motor/peces.js');
const A = require('../js/motor/algebra.js');

/** Les fitxes d'un rectangle (a·x + b) × (c·x + d) amb la cantonada a (x0, y0). */
function rect(a, b, c, d, x, x0 = 1, y0 = 1) {
    const amples = Array(a).fill(x).concat(Array(b).fill(1));
    const alts = Array(c).fill(x).concat(Array(d).fill(1));
    const out = [];
    let n = 0,
        yy = y0;
    for (const h of alts) {
        let xx = x0;
        for (const w of amples) {
            let p;
            if (w === x && h === x) p = A.fitxa('x2', x, { id: 'x2-' + n });
            else if (w === x) p = A.fitxa('x', x, { id: 'x-' + n });
            else if (h === x) p = A.fitxa('x', x, { id: 'x-' + n, gir: 90 });
            else p = A.fitxa('1', x, { id: '1-' + n });
            const bb = P.caixa(P.vertexs(p));
            P.mou(p, xx - bb.x0, yy - bb.y0);
            out.push(p);
            n++;
            xx += w;
        }
        yy += h;
    }
    return out;
}
const SOLUCIO = {
    AM1: x => rect(1, 1, 1, 2, x),
    AM2: x => rect(1, 2, 1, 3, x),
    AM3: x => rect(2, 1, 1, 3, x),
    AF1: x => rect(1, 1, 1, 3, x),
    AF2: x => rect(1, 2, 1, 3, x),
    AF3: x => rect(1, 2, 1, 4, x),
    AC1: x => rect(1, 1, 1, 1, x),
    AC2: x => rect(1, 2, 1, 2, x),
    AC3: x => rect(1, 3, 1, 3, x),
};

suite('1. Cada repte té solució i forma() la reconeix');
{
    eq('9 reptes', A.LLISTA.length, 9);
    for (const r of A.LLISTA) {
        for (const x of A.XS) {
            const prep = A.prepara(r, x);
            const sol = SOLUCIO[r.id](x);
            ok(`${r.id} amb x = ${x}: és bona`, A.forma(r, sol, x, prep.zona));
        }
        const x = A.X0;
        const prep = A.prepara(r, x);
        const sol = SOLUCIO[r.id](x);
        ok(`${r.id}: sense una fitxa, no`, !A.forma(r, sol.slice(1), x, prep.zona));
        const mog = sol.map(P.copia);
        P.mou(mog[mog.length - 1], 0.5, 0);
        ok(`${r.id}: amb una fitxa moguda mig pas, no`, !A.forma(r, mog, x, prep.zona));
        const mes = sol.concat([A.fitxa('1', x, { id: '1-99', x: 1, y: 1 })]);
        ok(`${r.id}: amb una fitxa de més a sobre, no`, !A.forma(r, mes, x, prep.zona));
        // el magatzem té les fitxes que calen
        const n = A.compta(sol),
            m = A.compta(prep.peces);
        ok(`${r.id}: el magatzem en té prou`, m.x2 >= n.x2 && m.x >= n.x && m[1] >= n[1]);
        eq(`${r.id}: al principi no està fet`, A.forma(r, prep.peces, x, prep.zona), false);
    }
    // Un rectangle de x per 1 + 1 + … que només quadra amb una x concreta no compta:
    // amb x = 3, tres unitats en fila fan el mateix que una x.
    const r = A.troba('AF1');
    const x = 3;
    const prep = A.prepara(r, x);
    const trampa = rect(1, 1, 1, 3, x);
    // canvia una x per tres unitats seguides (x = 3)
    const i = trampa.findIndex(p => p.id.startsWith('x-'));
    const bb = P.caixa(P.vertexs(trampa[i]));
    const vertical = bb.y1 - bb.y0 > bb.x1 - bb.x0;
    trampa.splice(i, 1);
    for (let k = 0; k < 3; k++) trampa.push(A.fitxa('1', x, { id: '1-t' + k, x: 0, y: 0 }));
    trampa.slice(-3).forEach((p, k) => {
        const c = P.caixa(P.vertexs(p));
        P.mou(p, (vertical ? bb.x0 : bb.x0 + k) - c.x0, (vertical ? bb.y0 + k : bb.y0) - c.y0);
    });
    ok('una forma que només quadra perquè x = 3 no compta', !A.forma(r, trampa, x, prep.zona));
}

suite('2. Posicions m·x + n');
{
    let s = 5;
    const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0), s / 4294967296);
    let bons = 0;
    for (let k = 0; k < 300; k++) {
        const x = A.X0;
        const t = ['x2', 'x', '1'][Math.floor(rnd() * 3)];
        const m = Math.floor(rnd() * 4),
            n = Math.floor(rnd() * 12) / 2,
            mm = Math.floor(rnd() * 4),
            nn = Math.floor(rnd() * 12) / 2;
        const p = A.fitxa(t, x, { id: t + '-0', gir: rnd() < 0.5 ? 0 : 90 });
        const b = P.caixa(P.vertexs(p));
        P.mou(p, m * x + n - b.x0, mm * x + nn - b.y0);
        const log = A.logica([p], x);
        if (!log) continue;
        const q = A.amb(log, 4)[0];
        const bq = P.caixa(P.vertexs(q));
        if (Math.abs(bq.x0 - (m * 4 + n)) < 1e-9 && Math.abs(bq.y0 - (mm * 4 + nn)) < 1e-9) bons++;
    }
    eq('300 de 300 tornen al mateix lloc amb x = 4', bons, 300);
    // cap x de XS no deixa escriure una mateixa posició de dues maneres (m·x + n = m'·x + n')
    const ambigu = A.XS.concat([A.X_PROVA]).filter(x => {
        for (let k = 1; k <= 14; k++) {
            const v = k * x * 2;
            if (Math.abs(v - Math.round(v)) < 1e-4) return true;
        }
        return false;
    });
    eq('cap x que es pot triar és ambigua', ambigu.join(), '');
    ok('X0 és una de les x que es poden triar', A.XS.indexOf(A.X0) >= 0);
    const lliure = A.fitxa('1', A.X0, { id: '1-0', x: 0.37, y: 1 });
    eq('una fitxa a x = 0,37 (cap m·x + n) no té posició lògica', A.logica([lliure], A.X0), null);
}

suite('3. Expressions');
{
    const v = (t, x) => {
        const f = A.expressio(t);
        return f ? f(x) : null;
    };
    eq('x^2+5x+6 amb x = 2', v('x^2+5x+6', 2), 20);
    eq('x²+5x+6 també', v('x²+5x+6', 2), 20);
    eq('(x+2)(x+3) amb x = 2', v('(x+2)(x+3)', 2), 20);
    eq('(x+3)² amb x = 1', v('(x+3)²', 1), 16);
    eq('2x^2 + 7x + 3 amb x = 1', v('2x^2 + 7x + 3', 1), 12);
    eq('3·x − 1 amb x = 2', v('3·x − 1', 2), 5);
    eq('-x+4 amb x = 1', v('-x+4', 1), 3);
    for (const dolent of ['', 'x+', '(x+1', 'x^', 'alert(1)', 'x**2', '2x)+1', 'y+1'])
        eq(`«${dolent}» no s'entén`, A.expressio(dolent), null);
    const R = (id, t) => A.respon(A.troba(id), t);
    eq('AM2: x^2+5x+6 → bona', R('AM2', 'x^2+5x+6'), 'bona');
    eq('AM2: 6+5x+x² (un altre ordre) → bona', R('AM2', '6+5x+x²'), 'bona');
    eq('AM2: (x+2)(x+3) → forma (cal desenvolupar)', R('AM2', '(x+2)(x+3)'), 'forma');
    eq('AM2: x^2+6x+5 → no', R('AM2', 'x^2+6x+5'), 'no');
    eq('AF2: (x+3)(x+2) → bona', R('AF2', '(x+3)(x+2)'), 'bona');
    eq('AF2: x^2+5x+6 → forma (cal el producte)', R('AF2', 'x^2+5x+6'), 'forma');
    eq('AC3: (x+3)^2 → bona', R('AC3', '(x+3)^2'), 'bona');
    eq('AC3: (x+3)(x+3) → bona', R('AC3', '(x+3)(x+3)'), 'bona');
    eq('AC3: (x+9)^2 → no', R('AC3', '(x+9)^2'), 'no');
    eq('AC3: «quadrat» → nopot', R('AC3', 'quadrat'), 'nopot');
}

suite('4. Taulell i cadena');
{
    for (const r of A.LLISTA)
        for (const x of A.XS) {
            const prep = A.prepara(r, x);
            ok(`${r.id} amb x = ${x}: el magatzem no se solapa`, P.solapades(prep.peces).length === 0);
            ok(
                `${r.id} amb x = ${x}: tot a la caixa`,
                prep.peces.every(p => {
                    const b = P.caixa(P.vertexs(p));
                    return (
                        b.x0 >= prep.zona.x1 &&
                        b.y0 >= -1e-9 &&
                        b.x1 <= prep.caixa.x1 + 1e-9 &&
                        b.y1 <= prep.caixa.y1 + 1e-9
                    );
                })
            );
            if (prep.objectiu) {
                const b = P.caixa(prep.objectiu);
                ok(`${r.id} amb x = ${x}: el marc és dins de la zona`, b.x1 < prep.zona.x1 && b.y1 < prep.zona.y1);
            }
        }
    eq(
        'AM1 i AC1 oberts al principi; AM2 no',
        [A.obert('AM1', []), A.obert('AC1', []), A.obert('AM2', [])].join(),
        'true,true,false'
    );
    eq('AF1 obert quan AM3 és fet', A.obert('AF1', ['AM3']), true);
}

finish('ÀLGEBRA');
