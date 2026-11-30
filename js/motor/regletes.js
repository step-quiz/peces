/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/motor/regletes.js
 * ROL: Les regletes i les fraccions (R1, lot 2). Una regleta de llargada n és
 *      un rectangle n × 1. Cada repte té una barra de referència (fixa, a baix,
 *      de 0 a L) i una o més files per omplir just a sobre, cadascuna amb
 *      regletes iguals que facin tota la barra. Algunes files demanen una
 *      llargada concreta (mida); d'altres, quantes regletes iguals (quantes).
 *   - prepara(repte): el taulell (caixa, zona de les files, barra: el rectangle
 *     de referència, que es dibuixa com a fons i no és cap peça, i peces: les
 *     regletes del magatzem, a la dreta).
 *   - fila(peces, k, repte): l'estat de la fila k (0 = la de sobre la barra):
 *     'buida' | 'feta' | 'no' (hi ha regletes però no fan la barra com cal).
 *   - feta(peces, repte): totes les files fetes.
 *   - respon(repte, [num, den]): si la fracció escrita és la bona (equivalent; si el
 *     repte diu denominador, amb aquest denominador).
 * ARQUITECTURA: Pur, sense DOM. Script clàssic amb exportació dual
 *      (window.Regletes o module.exports).
 * DEPENDÈNCIES: Peces (js/motor/peces.js)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var P = typeof module === 'object' && module.exports ? require('./peces.js') : arrel.Peces;
    var api = fabrica(P);
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Regletes = api;
})(typeof self !== 'undefined' ? self : this, function (P) {
    'use strict';

    var MAGATZEM = 11; // amplada de la zona on comencen les regletes
    var EPS = 1e-6;

    function cops(n, m) {
        var out = [];
        for (var i = 0; i < m; i++) out.push(n);
        return out;
    }

    var LLISTA = [
        { id: 'R1', ref: 10, files: [{ quantes: 2 }], magatzem: [3, 4, 5, 5, 6, 2], resposta: null },
        { id: 'R2', ref: 9, files: [{ mida: 3 }], magatzem: [3, 3, 3, 2, 4, 5], resposta: [1, 3] },
        { id: 'R3', ref: 8, files: [{ quantes: 4 }], magatzem: [2, 2, 2, 2, 3, 4, 1, 1], resposta: [1, 4] },
        {
            id: 'R4',
            ref: 10,
            files: [{ mida: 2 }, { mida: 1 }],
            magatzem: cops(2, 5).concat(cops(1, 10)),
            resposta: [2, 10],
            denominador: 10,
        },
        {
            id: 'R5',
            ref: 12,
            files: [{ mida: 6 }, { mida: 4 }, { mida: 3 }, { mida: 2 }],
            magatzem: cops(6, 2).concat(cops(4, 3), cops(3, 4), cops(2, 6)),
            resposta: [4, 6],
            denominador: 6,
        },
    ];

    function troba(id) {
        for (var i = 0; i < LLISTA.length; i++) if (LLISTA[i].id === id) return LLISTA[i];
        return null;
    }
    /** El primer és obert; els altres, quan l'anterior és fet. */
    function obert(id, fets) {
        var r = troba(id),
            i = LLISTA.indexOf(r);
        return i === 0 || (i > 0 && fets.indexOf(LLISTA[i - 1].id) >= 0);
    }

    /** Una regleta de llargada n (classe r1…r10 per al color). */
    function regleta(n, op) {
        op = op || {};
        return P.peca(P.FORMES.regleta(n), {
            id: op.id,
            x: op.x || 0,
            y: op.y || 0,
            classe: 'r' + n,
            nom: 'regleta de ' + n,
            fixa: !!op.fixa,
        });
    }
    function llargada(p) {
        var b = P.caixa(P.vertexs(p));
        return Math.round((b.x1 - b.x0) * 1e6) / 1e6;
    }

    function prepara(r) {
        var amp = r.ref,
            alt = Math.max(r.files.length + 3, 7);
        var zona = { x0: 0, y0: 0, x1: amp + 0.5, y1: r.files.length + 1 };
        var caixa = { x0: 0, y0: 0, x1: amp + 1 + MAGATZEM, y1: alt };
        var posades = [];
        var ordre = r.magatzem
            .map(function (n, i) {
                return { n: n, i: i };
            })
            .sort(function (a, b) {
                return b.n - a.n || a.i - b.i;
            });
        ordre.forEach(function (o) {
            var fet = false;
            for (var y = alt - 1; y >= 0 && !fet; y--)
                for (var x = amp + 1; x + o.n <= caixa.x1 + EPS && !fet; x++) {
                    var q = regleta(o.n, { id: 'g' + o.i, x: x, y: y });
                    if (
                        !posades.some(function (s) {
                            return P.solapen(q, s);
                        })
                    ) {
                        posades.push(q);
                        fet = true;
                    }
                }
            if (!fet) posades.push(regleta(o.n, { id: 'g' + o.i, x: amp + 1, y: 0 }));
        });
        var barra = [
            [0, 0],
            [r.ref, 0],
            [r.ref, 1],
            [0, 1],
        ];
        return { caixa: caixa, zona: zona, barra: barra, peces: posades };
    }

    /**
     * Les regletes (no la barra) que són a la fila k: centre amb y entre k+1 i k+2 i que comencen abans
     * del final de la barra o just allà (una regleta enganxada a continuació fa que la fila es passi; les
     * del magatzem comencen a ref + 1).
     */
    function deLaFila(peces, k, r) {
        return peces.filter(function (p) {
            if (p.fixa) return false;
            var c = P.centre(P.vertexs(p));
            var b = P.caixa(P.vertexs(p));
            return c[1] > k + 1 && c[1] < k + 2 && b.x0 < r.ref + 0.5;
        });
    }

    function fila(peces, k, r) {
        var f = r.files[k];
        var rs = deLaFila(peces, k, r);
        if (!rs.length) return 'buida';
        var trams = rs
            .map(function (p) {
                var b = P.caixa(P.vertexs(p));
                return { x0: b.x0, x1: b.x1, y0: b.y0, n: llargada(p) };
            })
            .sort(function (a, b) {
                return a.x0 - b.x0;
            });
        var n = trams[0].n;
        var x = 0;
        for (var i = 0; i < trams.length; i++) {
            var t = trams[i];
            if (Math.abs(t.y0 - (k + 1)) > EPS || Math.abs(t.x0 - x) > EPS || Math.abs(t.n - n) > EPS) return 'no';
            x = t.x1;
        }
        if (Math.abs(x - r.ref) > EPS) return 'no';
        if (f.mida !== undefined && Math.abs(n - f.mida) > EPS) return 'no';
        if (f.quantes !== undefined && trams.length !== f.quantes) return 'no';
        return 'feta';
    }

    function feta(peces, r) {
        return r.files.every(function (f, k) {
            return fila(peces, k, r) === 'feta';
        });
    }

    function respon(r, f) {
        if (!f || !r.resposta) return false;
        if (r.denominador && f[1] !== r.denominador) return false;
        return f[0] * r.resposta[1] === f[1] * r.resposta[0];
    }

    return {
        LLISTA: LLISTA,
        respon: respon,
        troba: troba,
        obert: obert,
        regleta: regleta,
        llargada: llargada,
        prepara: prepara,
        deLaFila: deLaFila,
        fila: fila,
        feta: feta,
    };
});
