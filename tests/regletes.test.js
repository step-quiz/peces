/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: tests/regletes.test.js
 * ROL: Proves de les regletes (sense navegador):
 *   1. Cada repte es pot fer amb les regletes del magatzem i, posades a les
 *      files, feta() la dona per bona; la resposta de la fracció és la bona.
 *   2. El que no compta: un forat, regletes desiguals, començar fora de la
 *      punta, passar-se de la barra, llargada o nombre equivocats, i 300
 *      files a l'atzar (només són fetes quan ho han de ser).
 *   3. Taulell: la barra és a baix i no és cap peça; les regletes comencen al magatzem.
 * ÚS: node tests/regletes.test.js
 * ============================================================================
 */
'use strict';
const { suite, ok, eq, finish } = require('./harness');
const P = require('../js/motor/peces.js');
const RG = require('../js/motor/regletes.js');

/** La llargada que ha de tenir cada regleta de la fila f d'un repte. */
function midaDe(r, f) {
    return f.mida !== undefined ? f.mida : r.ref / f.quantes;
}
/** Una solució: per a cada fila, regletes del magatzem posades de punta a punta. */
function solucio(r) {
    const prep = RG.prepara(r);
    const lliures = prep.peces.map(P.copia);
    const out = [];
    r.files.forEach((f, k) => {
        const m = midaDe(r, f);
        for (let x = 0; x < r.ref; x += m) {
            const i = lliures.findIndex(p => RG.llargada(p) === m);
            if (i < 0) throw new Error(`${r.id}: no hi ha prou regletes de ${m}`);
            const p = lliures.splice(i, 1)[0];
            const b = P.caixa(P.vertexs(p));
            P.mou(p, x - b.x0, k + 1 - b.y0);
            out.push(p);
        }
    });
    return out.concat(lliures);
}

suite('1. Cada repte es pot fer');
{
    eq('5 reptes', RG.LLISTA.length, 5);
    for (const r of RG.LLISTA) {
        let sol = null;
        try {
            sol = solucio(r);
        } catch (e) {
            ok(e.message, false);
            continue;
        }
        ok(`${r.id}: el magatzem té les regletes que calen`, true);
        eq(`${r.id}: feta() la dona per bona`, RG.feta(sol, r), true);
        ok(`${r.id}: sense solapaments`, P.solapades(sol).length === 0);
        if (r.resposta) {
            ok(`${r.id}: la resposta ${r.resposta.join('/')} és bona`, RG.respon(r, r.resposta));
            if (r.denominador) {
                const simp = [r.resposta[0] / 2, r.resposta[1] / 2];
                ok(`${r.id}: ${simp.join('/')} no (cal el denominador ${r.denominador})`, !RG.respon(r, simp));
            } else ok(`${r.id}: una fracció equivalent també`, RG.respon(r, [r.resposta[0] * 2, r.resposta[1] * 2]));
            ok(`${r.id}: una altra fracció no`, !RG.respon(r, [r.resposta[0] + 1, r.resposta[1]]));
        }
        // la resposta és la de les regletes de la primera fila respecte de la barra (R1–R3)
        if (r.resposta && r.files.length === 1) {
            const m = midaDe(r, r.files[0]);
            ok(`${r.id}: la resposta és ${m}/${r.ref}`, RG.respon(r, [m, r.ref]));
        }
    }
    eq('R2, R4 i R5 tenen pregunta; R1 no', RG.LLISTA.map(r => (r.resposta ? 1 : 0)).join(''), '01111');
}

suite('2. El que no compta');
{
    const r = RG.troba('R3'); // barra de 8, quatre regletes iguals
    const fila = (llargades, x0 = 0, y = 1) => {
        let x = x0;
        return [].concat(
            llargades.map((n, i) => {
                const p = RG.regleta(n, { id: 'x' + i, x, y });
                x += n;
                return p;
            })
        );
    };
    eq('quatre de 2: feta', RG.fila(fila([2, 2, 2, 2]), 0, r), 'feta');
    eq('res a la fila: buida', RG.fila([], 0, r), 'buida');
    eq('2, 2, 4 (desiguals): no', RG.fila(fila([2, 2, 4]), 0, r), 'no');
    eq('dues de 4 (n’hi calen quatre): no', RG.fila(fila([4, 4]), 0, r), 'no');
    eq('tres de 2 (falta un tros): no', RG.fila(fila([2, 2, 2]), 0, r), 'no');
    eq('quatre de 2 i una més enganxada (es passa): no', RG.fila(fila([2, 2, 2, 2, 1]), 0, r), 'no');
    eq('començant a x = 1: no', RG.fila(fila([2, 2, 2, 2], 1), 0, r), 'no');
    const forat = fila([2, 2, 2]);
    forat.push(RG.regleta(2, { id: 'f', x: 7, y: 1 }));
    eq('amb un forat al mig: no', RG.fila(forat, 0, r), 'no');
    eq('mig pas amunt: no', RG.fila(fila([2, 2, 2, 2], 0, 1.4), 0, r), 'no');
    const r2 = RG.troba('R2'); // barra de 9, regletes de 3
    const nou = [].concat([0, 3, 6].map(x => RG.regleta(3, { id: 'a' + x, x, y: 1 })));
    eq('R2 amb tres de 3: feta', RG.fila(nou, 0, r2), 'feta');
    const unes = [].concat([0, 1, 2, 3, 4, 5, 6, 7, 8].map(x => RG.regleta(1, { id: 'u' + x, x, y: 1 })));
    eq('R2 amb nou d’1 (cal la de 3): no', RG.fila(unes, 0, r2), 'no');
    // 300 files a l'atzar a la barra de 8: només són fetes les de quatre regletes de 2 a partir de 0
    let s = 3;
    const rnd = () => ((s = (s * 1103515245 + 12345) >>> 0), s / 4294967296);
    let bons = 0;
    for (let k = 0; k < 300; k++) {
        const n = 1 + Math.floor(rnd() * 6);
        const ll = [];
        for (let i = 0; i < n; i++) ll.push(1 + Math.floor(rnd() * 4));
        const x0 = rnd() < 0.8 ? 0 : 1;
        const esperat = x0 === 0 && ll.length === 4 && ll.every(v => v === 2);
        if ((RG.fila(fila(ll, x0), 0, r) === 'feta') === esperat) bons++;
    }
    eq('300 files a l’atzar: el veredicte és el que toca', bons, 300);
}

suite('3. Taulell');
{
    for (const r of RG.LLISTA) {
        const prep = RG.prepara(r);
        ok(
            `${r.id}: la barra és a baix, de 0 a ${r.ref}, i no és cap peça`,
            JSON.stringify(P.caixa(prep.barra)) === JSON.stringify({ x0: 0, y0: 0, x1: r.ref, y1: 1 }) &&
                prep.peces.every(p => !p.fixa)
        );
        eq(`${r.id}: totes les regletes del magatzem hi són`, prep.peces.length, r.magatzem.length);
        ok(`${r.id}: cap no se solapa`, P.solapades(prep.peces).length === 0);
        ok(
            `${r.id}: cap no és a les files`,
            r.files.every((f, k) => RG.deLaFila(prep.peces, k, r).length === 0)
        );
        ok(
            `${r.id}: totes dins de la caixa`,
            prep.peces.every(p => {
                const b = P.caixa(P.vertexs(p));
                return b.x0 >= 0 && b.y0 >= 0 && b.x1 <= prep.caixa.x1 + 1e-9 && b.y1 <= prep.caixa.y1 + 1e-9;
            })
        );
        eq(`${r.id}: al principi no està fet`, RG.feta(prep.peces, r), false);
    }
    eq('R1 obert; R2 no', [RG.obert('R1', []), RG.obert('R2', [])].join(), 'true,false');
    eq('R2 obert quan R1 és fet', RG.obert('R2', ['R1']), true);
}

finish('REGLETES');
