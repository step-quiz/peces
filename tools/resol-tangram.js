/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: tools/resol-tangram.js
 * ROL: Resol una silueta de tangram (cobertura exacta), per comprovar que cada
 *      silueta dels reptes es pot fer de debò. No és del web: el fan servir els
 *      tests (tests/tangram.test.js) i qui dissenya siluetes noves.
 *   La silueta és un polígon amb vèrtexs enters i costats horitzontals,
 *   verticals o a 45°. Cada casella de la quadrícula es parteix per les dues
 *   diagonals en 4 quarts; una peça del tangram, girada de 90 en 90 graus i
 *   amb vèrtexs enters, és una unió de quarts. La silueta també.
 *   Busca (amb tornada enrere) quina peça cobreix el primer quart lliure.
 * ÚS: node tools/resol-tangram.js            → resol les siluetes de js/motor/tangram.js
 *     require('./tools/resol-tangram.js').resol(poligon, [índexs de peces])
 *       → null o [{ i, gir, mirall, x, y }] (camps de Peces.peca)
 * ============================================================================
 */
'use strict';
const P = require('../js/motor/peces.js');

const QUARTS = [
    [0.5, 1 / 6],
    [5 / 6, 0.5],
    [0.5, 5 / 6],
    [1 / 6, 0.5],
]; // centres dels quarts S, E, N, O d'una casella

function quartsDe(pol) {
    const c = P.caixa(pol);
    const out = [];
    for (let i = Math.floor(c.x0); i < Math.ceil(c.x1); i++)
        for (let j = Math.floor(c.y0); j < Math.ceil(c.y1); j++)
            QUARTS.forEach((q, k) => {
                if (P.dins(pol, i + q[0], j + q[1])) out.push(i + ',' + j + ',' + k);
            });
    return out;
}

/** Les orientacions diferents d'una peça del tangram, amb la caixa a l'origen. */
function orientacions(i) {
    const t = P.tangram()[i];
    const vistes = {};
    const out = [];
    for (const mirall of [false, true])
        for (const gir of [0, 90, 180, 270]) {
            const p = P.peca(t.forma, { gir, mirall });
            const vs = P.vertexs(p);
            const c = P.caixa(vs);
            const pol = vs.map(v => [Math.round(v[0] - c.x0), Math.round(v[1] - c.y0)]);
            if (vs.some((v, k) => Math.abs(v[0] - c.x0 - pol[k][0]) > 1e-9 || Math.abs(v[1] - c.y0 - pol[k][1]) > 1e-9))
                throw new Error('vèrtexs no enters');
            const q = quartsDe(pol).sort();
            const clau = q.join(' ');
            if (vistes[clau]) continue;
            vistes[clau] = true;
            out.push({ gir, mirall, bx: c.x0, by: c.y0, quarts: q.map(s => s.split(',').map(Number)) });
        }
    return out;
}

function resol(pol, quines) {
    quines = quines || [0, 1, 2, 3, 4, 5, 6];
    const objectiu = new Set(quartsDe(pol));
    const total = quines.reduce((s, i) => s + P.area(P.tangram()[i].forma), 0);
    if (Math.abs(objectiu.size / 4 - total) > 1e-9) return null; // un quart fa 1/4
    const ordre = [...objectiu].map(s => s.split(',').map(Number));
    ordre.sort((a, b) => a[1] - b[1] || a[0] - b[0] || a[2] - b[2]);
    const ors = {};
    quines.forEach(i => (ors[i] = orientacions(i)));
    const forma = i =>
        JSON.stringify(
            P.tangram()
                [i].forma.map(v => v.slice())
                .sort()
        );
    const tapat = new Set();
    const usades = [];
    const sol = [];
    function primerLliure() {
        for (const q of ordre) if (!tapat.has(q.join(','))) return q;
        return null;
    }
    function busca() {
        const q = primerLliure();
        if (!q) return true;
        const provades = new Set();
        for (const i of quines) {
            if (usades.includes(i)) continue;
            const f = forma(i) + P.area(P.tangram()[i].forma);
            if (provades.has(f)) continue; // dues peces iguals: n'hi ha prou de provar-ne una
            provades.add(f);
            for (const o of ors[i])
                for (const a of o.quarts) {
                    if (a[2] !== q[2]) continue;
                    const dx = q[0] - a[0],
                        dy = q[1] - a[1];
                    const cel = o.quarts.map(b => b[0] + dx + ',' + (b[1] + dy) + ',' + b[2]);
                    if (!cel.every(c => objectiu.has(c) && !tapat.has(c))) continue;
                    cel.forEach(c => tapat.add(c));
                    usades.push(i);
                    sol.push({ i, gir: o.gir, mirall: o.mirall, x: dx - o.bx, y: dy - o.by });
                    if (busca()) return true;
                    sol.pop();
                    usades.pop();
                    cel.forEach(c => tapat.delete(c));
                }
        }
        return false;
    }
    return busca() ? sol.slice() : null;
}

module.exports = { resol, quartsDe, orientacions };

if (require.main === module) {
    const T = require('../js/motor/tangram.js');
    for (const s of T.SILUETES.concat(T.FRACCIONS)) {
        const r = resol(s.silueta, s.peces);
        console.log(`${s.id}: ${r ? 'té solució' : 'SENSE SOLUCIÓ'}`);
    }
}
