/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: tests/tangram.test.js
 * ROL: Proves del tangram (sense navegador):
 *   1. Cada silueta (T1) i cada fracció (T2) té solució (tools/resol-tangram.js)
 *      i, posada al taulell de debò (girat 45° si cal), Tangram.omple la dona
 *      per bona; sense una peça, o amb una peça moguda, no.
 *   2. Quadrats (T3): una solució per a 1, 2, 3, 4, 5 i 7 peces; amb 6 no n'hi
 *      ha (cap suma de 6 peces és l'àrea d'un quadrat de la xarxa); el que no és
 *      un quadrat no compta; i el quadrat aguanta 300 moviments a l'atzar.
 *   3. Taulell: les peces comencen al magatzem, sense solapar-se ni tapar la silueta.
 *   3b. Convexos (T4): l'enumeració en dona exactament 13 i són els de CONVEXOS; cada
 *      un es reconeix girat, mogut o reflectit; la barca i sis peces no compten.
 *   4. Fraccions escrites, cadena de reptes oberts.
 * ÚS: node tests/tangram.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const P = require('../js/motor/peces.js');
const TG = require('../js/motor/tangram.js');
const { resol } = require('../tools/resol-tangram.js');

/** Les peces d'una solució de la xarxa, girades i mogudes com la silueta al taulell. */
function colloca(sol, r, prep) {
    const g0 = TG.gira(r.silueta[0], r.gir || 0);
    const d = [prep.objectiu[0][0] - g0[0], prep.objectiu[0][1] - g0[1]];
    return sol.map(s => {
        const t = P.tangram()[s.i];
        const p = P.peca(t.forma, { id: 'k' + s.i, gir: s.gir, mirall: s.mirall, x: s.x, y: s.y });
        const c = P.centre(P.vertexs(p));
        P.gira(p, r.gir || 0);
        const c2 = TG.gira(c, r.gir || 0);
        P.mou(p, c2[0] + d[0] - c[0], c2[1] + d[1] - c[1]);
        return p;
    });
}

suite('1. Siluetes i fraccions: tenen solució i omple() la reconeix');
{
    for (const r of TG.SILUETES.concat(TG.FRACCIONS)) {
        const sol = resol(r.silueta, r.peces);
        ok(`${r.id}: té solució amb les seves peces`, !!sol);
        if (!sol) continue;
        const prep = TG.prepara(r);
        const peces = colloca(sol, r, prep);
        ok(`${r.id}: les peces de la solució no se solapen`, P.solapades(peces).length === 0);
        eq(`${r.id}: totes són a la zona de muntatge`, TG.aLaZona(peces, prep.zona).length, peces.length);
        ok(
            `${r.id}: omple() la dona per bona${r.gir % 90 ? ' (girada ' + r.gir + '°)' : ''}`,
            TG.omple(peces, prep.objectiu)
        );
        ok(`${r.id}: sense una peça, no`, !TG.omple(peces.slice(1), prep.objectiu));
        const moguda = peces.map(P.copia);
        P.mou(moguda[0], 0.5, 0);
        ok(`${r.id}: amb una peça moguda mig pas, no`, !TG.omple(moguda, prep.objectiu));
        if (r.gir % 90) {
            // cada vèrtex de la solució és un punt d'encaix (o un vèrtex d'una altra peça)
            const anc = prep.ancoratges;
            const tots = peces.every(p =>
                P.vertexs(p).every(v => anc.some(a => Math.hypot(a[0] - v[0], a[1] - v[1]) < 1e-6))
            );
            ok(`${r.id}: tots els vèrtexs de la solució són punts d'encaix`, tots);
        }
    }
    eq('8 siluetes, 5 fraccions', TG.SILUETES.length + ' ' + TG.FRACCIONS.length, '8 5');
    ok(
        'totes les siluetes tenen l’àrea del tangram (16)',
        TG.SILUETES.every(r => Math.abs(P.area(r.silueta) - 16) < 1e-9)
    );
}

suite('2. Quadrats');
{
    const REGIONS = {
        1: [
            [
                [1, 0],
                [2, 1],
                [1, 2],
                [0, 1],
            ],
            [3],
        ],
        2: [
            [
                [1, 0],
                [2, 1],
                [1, 2],
                [0, 1],
            ],
            [4, 5],
        ],
        3: [
            [
                [0, 0],
                [2, 0],
                [2, 2],
                [0, 2],
            ],
            [2, 4, 5],
        ],
        4: [
            [
                [2, 0],
                [4, 2],
                [2, 4],
                [0, 2],
            ],
            [0, 2, 4, 5],
        ],
        5: [
            [
                [2, 0],
                [4, 2],
                [2, 4],
                [0, 2],
            ],
            [2, 3, 4, 5, 6],
        ],
        7: [
            [
                [0, 0],
                [4, 0],
                [4, 4],
                [0, 4],
            ],
            [0, 1, 2, 3, 4, 5, 6],
        ],
    };
    let s = 7;
    const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0), s / 4294967296);
    for (const n of [1, 2, 3, 4, 5, 7]) {
        const [pol, quines] = REGIONS[n];
        const sol = resol(pol, quines);
        ok(`${n} peces: hi ha una solució`, !!sol);
        const r = { silueta: pol, gir: 0 };
        const peces = colloca(sol, r, { objectiu: pol });
        eq(`${n} peces: quadrat() la dona per bona`, TG.quadrat(peces), true);
        let bons = 0;
        for (let k = 0; k < 300; k++) {
            const g = 45 * Math.floor(rnd() * 8),
                dx = rnd() * 6,
                dy = rnd() * 6;
            const q = peces.map(p => {
                const c = P.copia(p);
                const cc = P.centre(P.vertexs(c));
                const nc = TG.gira(cc, g);
                P.gira(c, g);
                P.mou(c, nc[0] - cc[0] + dx, nc[1] - cc[1] + dy);
                return c;
            });
            if (TG.quadrat(q)) bons++;
        }
        eq(`${n} peces: el quadrat continua essent-ho girat i mogut (300 de 300)`, bons, 300);
    }
    // amb 6 peces: les àrees possibles (12, 14, 15) no són de cap quadrat de la xarxa
    const arees = P.tangram().map(t => P.area(t.forma));
    const sis = new Set(arees.map((a, i) => 16 - a));
    const quadrats = new Set([1, 2, 4, 8, 9, 16, 18]);
    ok(
        '6 peces: cap suma possible (12, 14, 15) és l’àrea d’un quadrat',
        [...sis].every(a => !quadrats.has(a))
    );
    eq('6 peces: el repte Q6 diu que no es pot', TG.troba('Q6').possible, false);
    // el que no és un quadrat
    const t = P.tangram();
    const grans = [P.peca(t[0].forma), P.peca(t[1].forma)];
    eq('dos triangles grans fan un triangle, no un quadrat', TG.quadrat(grans), false);
    eq('el paral·lelogram sol no és un quadrat', TG.quadrat([P.peca(t[6].forma)]), false);
    const separades = [P.peca(t[4].forma), P.peca(t[5].forma, { x: 5 })];
    eq('dos triangles separats no fan un quadrat', TG.quadrat(separades), false);
    const solapades = [
        P.peca([
            [0, 0],
            [2, 0],
            [2, 2],
            [0, 2],
        ]),
        P.peca(
            [
                [0, 0],
                [2, 0],
                [2, 2],
                [0, 2],
            ],
            { x: 1 }
        ),
    ];
    eq('dues peces que se solapen no compten', TG.quadrat(solapades), false);
    eq('cap peça: no', TG.quadrat([]), false);
}

suite('3. Taulell');
{
    for (const r of TG.LLISTA) {
        const prep = TG.prepara(r);
        ok(`${r.id}: les peces del magatzem no se solapen`, P.solapades(prep.peces).length === 0);
        eq(`${r.id}: cap peça no comença a la zona de muntatge`, TG.aLaZona(prep.peces, prep.zona).length, 0);
        ok(
            `${r.id}: totes les peces són dins de la caixa`,
            prep.peces.every(p => {
                const b = P.caixa(P.vertexs(p));
                return b.x0 >= -1e-9 && b.y0 >= -1e-9 && b.x1 <= prep.caixa.x1 + 1e-9 && b.y1 <= prep.caixa.y1 + 1e-9;
            })
        );
        if (prep.objectiu) {
            const b = P.caixa(prep.objectiu);
            ok(
                `${r.id}: la silueta és dins de la zona`,
                b.x0 > 0 && b.y0 > 0 && b.x1 < prep.zona.x1 && b.y1 < prep.zona.y1
            );
            ok(`${r.id}: al principi no està feta`, !TG.omple(TG.aLaZona(prep.peces, prep.zona), prep.objectiu));
        }
    }
}

suite('3b. Els 13 polígons convexos (T4)');
{
    // l'enumeració: polígons convexos d'àrea 16 amb costats a 0°, 45° o 90°, que tenen solució
    const D = [
        [1, 0],
        [1, 1],
        [0, 1],
        [-1, 1],
        [-1, 0],
        [-1, -1],
        [0, -1],
        [1, -1],
    ];
    const vistos = new Set();
    const trobats = [];
    const M = 8;
    for (let a0 = 0; a0 <= M; a0++)
        for (let a1 = 0; a1 <= M; a1++)
            for (let a2 = 0; a2 <= M; a2++)
                for (let a3 = 0; a3 <= M; a3++)
                    for (let a4 = 0; a4 <= M; a4++)
                        for (let a5 = 0; a5 <= M; a5++) {
                            const a7 = a3 + a4 + a5 - a0 - a1;
                            if (a7 < 0 || a7 > M) continue;
                            const a6 = a1 + a2 + a3 - a5 - a7;
                            if (a6 < 0 || a6 > M) continue;
                            const a = [a0, a1, a2, a3, a4, a5, a6, a7];
                            if (a.filter(v => v > 0).length < 3) continue;
                            const pol = [[0, 0]];
                            let x = 0,
                                y = 0;
                            a.forEach((l, k) => {
                                if (!l) return;
                                x += D[k][0] * l;
                                y += D[k][1] * l;
                                pol.push([x, y]);
                            });
                            pol.pop();
                            if (Math.abs(P.area(pol) - 16) > 1e-9) continue;
                            const sig = TG.signatura(pol);
                            if (vistos.has(sig)) continue;
                            vistos.add(sig);
                            if (resol(pol)) trobats.push(sig);
                        }
    eq('l’enumeració en troba exactament 13', trobats.length, 13);
    eq('són els 13 de CONVEXOS', trobats.slice().sort().join('|'), TG.CONVEXOS.map(TG.signatura).sort().join('|'));
    let s = 11;
    const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0), s / 4294967296);
    TG.CONVEXOS.forEach((pol, k) => {
        const sol = resol(pol);
        let bons = 0;
        for (let t = 0; t < 20; t++) {
            const g = 45 * Math.floor(rnd() * 8);
            const r = { silueta: pol, gir: g };
            const ob = pol.map(q => TG.gira(q, g)).map(q => [q[0] + 2 + rnd() * 3, q[1] + 2 + rnd() * 3]);
            if (TG.convex(colloca(sol, r, { objectiu: ob })) === k) bons++;
        }
        eq(`convex ${k + 1}: es reconeix girat i mogut (20 de 20)`, bons, 20);
        // reflectit sencer (mirall de tot el polígon)
        const mir = pol.map(q => [-q[0], q[1]]);
        const solm = resol(mir);
        eq(
            `convex ${k + 1}: reflectit també és el mateix`,
            TG.convex(colloca(solm, { silueta: mir, gir: 0 }, { objectiu: mir })),
            k
        );
    });
    const barca = TG.troba('S8');
    eq(
        'la barca (no convexa) no compta',
        TG.convex(colloca(resol(barca.silueta), barca, { objectiu: barca.silueta })),
        -1
    );
    const q = TG.CONVEXOS[12];
    eq('amb sis peces no compta', TG.convex(colloca(resol(q), { silueta: q, gir: 0 }, { objectiu: q }).slice(1)), -1);
}

suite('4. Fraccions i cadena');
{
    eq('«3/8»', JSON.stringify(TG.fraccio('3/8')), '[3,8]');
    eq('« 2 / 16 »', JSON.stringify(TG.fraccio(' 2 / 16 ')), '[2,16]');
    eq('«1:4» també', JSON.stringify(TG.fraccio('1:4')), '[1,4]');
    eq('«2» és 2/1', JSON.stringify(TG.fraccio('2')), '[2,1]');
    eq('«1/0» no', TG.fraccio('1/0'), null);
    eq('«mig» no', TG.fraccio('mig'), null);
    eq('«0,5» no (cal una fracció)', TG.fraccio('0,5'), null);
    ok('2/16 = 1/8', TG.iguals([2, 16], [1, 8]));
    ok('3/16 ≠ 1/8', !TG.iguals([3, 16], [1, 8]));
    eq(
        'S1, F1, Q1 i K1 oberts al principi',
        ['S1', 'F1', 'Q1', 'K1'].map(id => TG.obert(id, [])).join(),
        'true,true,true,true'
    );
    eq('S2 tancat al principi', TG.obert('S2', []), false);
    eq('S2 obert quan S1 és fet', TG.obert('S2', ['S1']), true);
    const ids = TG.LLISTA.map(r => r.id);
    eq('ids únics', new Set(ids).size, ids.length);
}

finish('TANGRAM');
