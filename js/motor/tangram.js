/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/motor/tangram.js
 * ROL: Els reptes del tangram (T1 siluetes, T2 fraccions, T3 quadrats, T4 la
 *      col·lecció dels 13 polígons convexos) i les
 *      comprovacions que no són del motor comú:
 *   - prepara(repte): el taulell d'un repte (caixa, zona de muntatge, silueta
 *     ja col·locada i girada, punts d'encaix, peces inicials al magatzem).
 *   - aLaZona(peces, zona): les peces que l'alumne ha posat a la zona.
 *   - quadrat(peces): si les peces fan un quadrat sense forats ni solapaments.
 *   - fraccio(text): llegeix «3/8» o «2» → [num, den] (o null); iguals(a, b).
 *   - convex(peces): quin dels 13 polígons convexos fan les set peces (−1 si cap);
 *     signatura(pol): empremta que no canvia en moure, girar o reflectir.
 *   Les siluetes es donen en la «xarxa del tangram» (vèrtexs enters, costats a
 *   0°, 45° o 90°), on cada peça girada de 90 en 90 graus té vèrtexs enters:
 *   així tools/resol-tangram.js en pot comprovar la solució. gir (múltiple de
 *   45°) és com es dibuixa: amb 45° els vèrtexs ja no són enters, i el taulell
 *   no fa servir la quadrícula sinó els punts girats de la xarxa (ancoratges).
 * ARQUITECTURA: Pur, sense DOM. Script clàssic amb exportació dual
 *      (window.Tangram o module.exports).
 * DEPENDÈNCIES: Peces (js/motor/peces.js)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var P = typeof module === 'object' && module.exports ? require('./peces.js') : arrel.Peces;
    var api = fabrica(P);
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Tangram = api;
})(typeof self !== 'undefined' ? self : this, function (P) {
    'use strict';

    var TOTES = [0, 1, 2, 3, 4, 5, 6];
    var CLASSES = ['', 'b', 'c', 'd', 'e', 'c', 'b'];
    var MAGATZEM = 9.5; // amplada de la zona on comencen les peces

    // T1 · Siluetes (tots els 7 trossos). Comprovades amb tools/resol-tangram.js.
    var SILUETES = [
        {
            id: 'S1',
            silueta: [
                [0, 0],
                [4, 0],
                [4, 4],
                [0, 4],
            ],
            gir: 0,
        },
        {
            id: 'S2',
            silueta: [
                [0, 0],
                [8, 0],
                [4, 4],
            ],
            gir: 0,
        },
        {
            id: 'S3',
            silueta: [
                [0, 0],
                [2, 2],
                [-2, 6],
                [-4, 4],
            ],
            gir: -45,
        },
        {
            id: 'S4',
            silueta: [
                [0, 0],
                [0, 4],
                [-4, 8],
                [-4, 4],
            ],
            gir: -90,
        },
        {
            id: 'S5',
            silueta: [
                [0, 0],
                [0, 4],
                [-2, 6],
                [-6, 6],
            ],
            gir: 45,
        },
        {
            id: 'S6',
            silueta: [
                [0, 0],
                [0, 6],
                [-4, 6],
                [-4, 4],
            ],
            gir: -90,
        },
        {
            id: 'S7',
            silueta: [
                [0, 0],
                [2, 2],
                [2, 4],
                [0, 6],
                [-2, 4],
                [-2, 2],
            ],
            gir: 90,
        },
        {
            id: 'S8',
            silueta: [
                [2, 0],
                [6, 0],
                [8, 2],
                [6, 2],
                [4, 4],
                [2, 2],
                [0, 2],
            ],
            gir: 0,
        },
    ];
    SILUETES.forEach(function (s) {
        s.peces = TOTES;
        s.grup = 'T1';
    });

    // T2 · Fraccions: omplir una peça amb altres peces i dir quina part del quadrat és.
    var FRACCIONS = [
        {
            id: 'F1',
            silueta: [
                [1, 0],
                [2, 1],
                [1, 2],
                [0, 1],
            ],
            peces: [4, 5],
            resposta: [1, 8],
        },
        {
            id: 'F2',
            silueta: [
                [0, 0],
                [2, 0],
                [3, 1],
                [1, 1],
            ],
            peces: [4, 5],
            resposta: [1, 8],
        },
        {
            id: 'F3',
            silueta: [
                [0, 0],
                [2, 0],
                [0, 2],
            ],
            peces: [4, 5],
            resposta: [1, 8],
        },
        {
            id: 'F4',
            silueta: [
                [0, 0],
                [4, 0],
                [2, 2],
            ],
            peces: [2, 4, 5],
            resposta: [1, 4],
        },
        {
            id: 'F5',
            silueta: [
                [0, 0],
                [4, 0],
                [0, 4],
            ],
            peces: [2, 3, 4, 5, 6],
            resposta: [1, 2],
        },
    ];
    FRACCIONS.forEach(function (s) {
        s.gir = 0;
        s.grup = 'T2';
    });

    // T3 · Quadrats amb n peces (amb 6 no es pot).
    var QUADRATS = [1, 2, 3, 4, 5, 6, 7].map(function (n) {
        return { id: 'Q' + n, n: n, possible: n !== 6, grup: 'T3', peces: TOTES };
    });

    // T4 · Els 13 polígons convexos que es poden fer amb les set peces (Wang i Hsiung, 1942), a la
    // xarxa del tangram. Surten d'enumerar els polígons convexos d'àrea 16 amb costats a 0°, 45° o 90° i
    // quedar-se amb els que tools/resol-tangram.js resol (en són exactament 13: ho comprova el test).
    var CONVEXOS = [
        [
            [0, 0],
            [0, 4],
            [-2, 6],
            [-6, 6],
        ],
        [
            [0, 0],
            [0, 4],
            [-3, 7],
            [-5, 5],
        ],
        [
            [0, 0],
            [0, 4],
            [-4, 8],
            [-4, 4],
        ],
        [
            [0, 0],
            [0, 6],
            [-4, 6],
            [-4, 4],
        ],
        [
            [0, 0],
            [0, 6],
            [-1, 7],
            [-3, 7],
            [-3, 3],
        ],
        [
            [0, 0],
            [0, 8],
            [-4, 4],
        ],
        [
            [0, 0],
            [1, 1],
            [1, 5],
            [-3, 5],
            [-4, 4],
        ],
        [
            [0, 0],
            [1, 1],
            [1, 5],
            [-1, 7],
            [-2, 6],
            [-2, 2],
        ],
        [
            [0, 0],
            [2, 2],
            [-2, 6],
            [-4, 4],
        ],
        [
            [0, 0],
            [2, 2],
            [2, 4],
            [1, 5],
            [-1, 5],
            [-3, 3],
        ],
        [
            [0, 0],
            [2, 2],
            [2, 4],
            [0, 6],
            [-2, 4],
            [-2, 2],
        ],
        [
            [0, 0],
            [2, 0],
            [2, 2],
            [-1, 5],
            [-3, 5],
            [-3, 3],
        ],
        [
            [0, 0],
            [4, 0],
            [4, 4],
            [0, 4],
        ],
    ];
    var COL = [{ id: 'K1', grup: 'T4', peces: TOTES }];

    var LLISTA = SILUETES.concat(FRACCIONS, QUADRATS, COL);
    function troba(id) {
        for (var i = 0; i < LLISTA.length; i++) if (LLISTA[i].id === id) return LLISTA[i];
        return null;
    }
    function delGrup(g) {
        return LLISTA.filter(function (r) {
            return r.grup === g;
        });
    }
    /** El primer de cada grup és obert; els altres, quan l'anterior del grup és fet. */
    function obert(id, fets) {
        var r = troba(id);
        if (!r) return false;
        var g = delGrup(r.grup),
            i = g.indexOf(r);
        return i === 0 || fets.indexOf(g[i - 1].id) >= 0;
    }

    function gira(q, graus) {
        var a = (graus * Math.PI) / 180,
            c = Math.cos(a),
            s = Math.sin(a);
        var r = function (v) {
            return Math.round(v * 1e12) / 1e12;
        };
        return [r(q[0] * c - q[1] * s), r(q[0] * s + q[1] * c)];
    }

    /** Peces del tangram ordenades al magatzem (de dalt a baix, d'esquerra a dreta), sense solapar-se. */
    function alMagatzem(index, x0, caixa) {
        var girs = [90, 180, 0, 0, 270, 90, 0];
        var posades = [];
        index.forEach(function (i) {
            var t = P.tangram()[i];
            var p = P.peca(t.forma, { id: 'k' + i, nom: t.nom, classe: CLASSES[i], gir: girs[i] });
            var b = P.caixa(P.vertexs(p));
            P.mou(p, Math.round(b.x0) - b.x0, Math.round(b.y0) - b.y0);
            b = P.caixa(P.vertexs(p));
            var fet = false;
            for (var y = Math.floor(caixa.y1 - (b.y1 - b.y0)); y >= caixa.y0 && !fet; y--)
                for (var x = Math.ceil(x0); x + (b.x1 - b.x0) <= caixa.x1 && !fet; x++) {
                    var q = P.copia(p);
                    P.mou(q, x - b.x0, y - b.y0);
                    if (
                        !posades.some(function (r) {
                            return P.solapen(q, r);
                        })
                    ) {
                        posades.push(q);
                        fet = true;
                    }
                }
            if (!fet) posades.push(p);
        });
        return posades;
    }

    /**
     * El taulell d'un repte: { caixa, zona, objectiu (polígon o null), ancoratges, xarxa, peces }.
     * La zona de muntatge és a l'esquerra; el magatzem, a la dreta.
     */
    function prepara(r) {
        var objectiu = null,
            ancoratges = [],
            xarxa = 1,
            zona;
        if (r.silueta) {
            var g = r.silueta.map(function (q) {
                return gira(q, r.gir || 0);
            });
            var b = P.caixa(g);
            var altS = Math.max(Math.ceil(b.y1 - b.y0) + 2, 9);
            var dx = 1 - b.x0,
                dy = Math.floor((altS - (b.y1 - b.y0)) / 2) - b.y0;
            objectiu = g.map(function (q) {
                return [q[0] + dx, q[1] + dy];
            });
            var bo = P.caixa(objectiu);
            zona = { x0: 0, y0: 0, x1: Math.ceil(bo.x1) + 1, y1: Math.ceil(bo.y1) + 1 };
            if ((r.gir || 0) % 90 !== 0) {
                xarxa = 0;
                var bl = P.caixa(r.silueta);
                for (var i = Math.floor(bl.x0) - 1; i <= bl.x1 + 1; i++)
                    for (var j = Math.floor(bl.y0) - 1; j <= bl.y1 + 1; j++) {
                        var q = gira([i, j], r.gir);
                        q = [q[0] + dx, q[1] + dy];
                        if (
                            q[0] >= bo.x0 - 1e-9 &&
                            q[0] <= bo.x1 + 1e-9 &&
                            q[1] >= bo.y0 - 1e-9 &&
                            q[1] <= bo.y1 + 1e-9
                        )
                            ancoratges.push(q);
                    }
            }
        } else zona = { x0: 0, y0: 0, x1: r.grup === 'T4' ? 12 : 10, y1: 10 };
        var alt = Math.max(zona.y1, 9);
        zona.y1 = alt;
        var caixa = { x0: 0, y0: 0, x1: zona.x1 + MAGATZEM, y1: alt };
        return {
            caixa: caixa,
            zona: zona,
            objectiu: objectiu,
            ancoratges: ancoratges,
            xarxa: xarxa,
            peces: alMagatzem(r.peces, zona.x1 + 0.5, { x0: 0, y0: 0, x1: caixa.x1, y1: alt }),
        };
    }

    /** Les peces amb el centre a dins de la zona. */
    function aLaZona(peces, zona) {
        return peces.filter(function (p) {
            var c = P.centre(P.vertexs(p));
            return c[0] > zona.x0 && c[0] < zona.x1 && c[1] > zona.y0 && c[1] < zona.y1;
        });
    }

    /** Si les peces omplen exactament el polígon objectiu (les de fora de la zona no compten). */
    function omple(peces, objectiu) {
        return P.compara(peces, [objectiu]).exacte;
    }

    // ── Quadrat (T3) ──────────────────────────────────────────────────────
    function envolupant(punts) {
        // El mateix vèrtex de dues peces pot diferir en 1e-12: s’arrodoneix a 1e-7 i es treuen els repetits; tres punts alineats amb tolerància 1e-6
        var vist = {},
            ps = [];
        punts.forEach(function (q) {
            var r = [Math.round(q[0] * 1e7) / 1e7, Math.round(q[1] * 1e7) / 1e7];
            var k = r[0] + ',' + r[1];
            if (!vist[k]) {
                vist[k] = true;
                ps.push(r);
            }
        });
        ps.sort(function (a, b) {
            return a[0] - b[0] || a[1] - b[1];
        });
        var creu = function (o, a, b) {
            return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        };
        var baix = [],
            dalt = [];
        ps.forEach(function (p) {
            while (baix.length >= 2 && creu(baix[baix.length - 2], baix[baix.length - 1], p) <= 1e-6) baix.pop();
            baix.push(p);
        });
        ps.slice()
            .reverse()
            .forEach(function (p) {
                while (dalt.length >= 2 && creu(dalt[dalt.length - 2], dalt[dalt.length - 1], p) <= 1e-6) dalt.pop();
                dalt.push(p);
            });
        return baix.slice(0, -1).concat(dalt.slice(0, -1));
    }
    /** Les peces fan un quadrat: cap solapament, l'envolupant convexa és un quadrat i té la mateixa àrea. */
    function quadrat(peces) {
        if (!peces.length || P.solapades(peces).length) return false;
        var punts = [];
        var area = 0;
        peces.forEach(function (p) {
            var v = P.vertexs(p);
            area += P.area(v);
            punts = punts.concat(v);
        });
        var h = envolupant(punts);
        if (h.length !== 4) return false;
        var tol = 1e-5;
        var c = [0, 1, 2, 3].map(function (k) {
            var a = h[k],
                b = h[(k + 1) % 4];
            return [b[0] - a[0], b[1] - a[1]];
        });
        var l = c.map(function (v) {
            return Math.hypot(v[0], v[1]);
        });
        for (var k = 0; k < 4; k++) {
            if (Math.abs(l[k] - l[0]) > tol) return false;
            var u = c[k],
                w = c[(k + 1) % 4];
            if (Math.abs(u[0] * w[0] + u[1] * w[1]) > tol) return false;
        }
        return Math.abs(P.area(h) - area) < 1e-4; // les àrees de debò són múltiples d’1/4
    }

    // ── Polígons convexos (T4) ────────────────────────────────────────────
    /**
     * Una empremta del polígon convex que no canvia si es mou, es gira (qualsevol angle) o es reflecteix:
     * la seqüència de costats i angles, la més petita de totes les maneres de començar-la i recórrer-la.
     */
    function signatura(pol) {
        var h = envolupant(pol);
        var n = h.length;
        var costat = function (k) {
            var a = h[k],
                b = h[(k + 1) % n];
            return Math.hypot(b[0] - a[0], b[1] - a[1]).toFixed(3);
        };
        var angle = function (k) {
            var a = h[(k + n - 1) % n],
                b = h[k],
                c = h[(k + 1) % n];
            var u = [a[0] - b[0], a[1] - b[1]],
                w = [c[0] - b[0], c[1] - b[1]];
            return Math.round(
                (Math.acos(
                    Math.max(
                        -1,
                        Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1])))
                    )
                ) *
                    180) /
                    Math.PI
            );
        };
        var seq = [];
        for (var k = 0; k < n; k++) seq.push(angle(k) + '/' + costat(k));
        // al revés: angle del vèrtex k i el costat que hi arriba
        var rev = [];
        for (var j = 0; j < n; j++) rev.push(angle((n - j) % n) + '/' + costat((2 * n - j - 1) % n));
        var millor = null;
        [seq, rev].forEach(function (q) {
            for (var i = 0; i < n; i++) {
                var t = q.slice(i).concat(q.slice(0, i)).join(' ');
                if (millor === null || t < millor) millor = t;
            }
        });
        return millor;
    }
    var SIGNATURES = CONVEXOS.map(signatura);

    /**
     * Si les peces fan un polígon convex amb les set peces (sense solapaments, sense forats): l'índex
     * a CONVEXOS (0–12), o -1 si no.
     */
    function convex(peces) {
        if (peces.length !== 7 || P.solapades(peces).length) return -1;
        var punts = [],
            area = 0;
        peces.forEach(function (p) {
            var v = P.vertexs(p);
            area += P.area(v);
            punts = punts.concat(v);
        });
        var h = envolupant(punts);
        if (Math.abs(P.area(h) - area) > 1e-4) return -1;
        return SIGNATURES.indexOf(signatura(h));
    }

    // ── Fraccions ─────────────────────────────────────────────────────────
    function fraccio(text) {
        var t = String(text || '')
            .replace(/\s+/g, '')
            .replace(':', '/');
        var m = /^(\d{1,4})(?:\/(\d{1,4}))?$/.exec(t);
        if (!m) return null;
        var d = m[2] === undefined ? 1 : Number(m[2]);
        if (d === 0) return null;
        return [Number(m[1]), d];
    }
    function iguals(a, b) {
        return !!a && !!b && a[0] * b[1] === a[1] * b[0];
    }

    return {
        SILUETES: SILUETES,
        FRACCIONS: FRACCIONS,
        QUADRATS: QUADRATS,
        CONVEXOS: CONVEXOS,
        signatura: signatura,
        convex: convex,
        LLISTA: LLISTA,
        CLASSES: CLASSES,
        troba: troba,
        delGrup: delGrup,
        obert: obert,
        prepara: prepara,
        aLaZona: aLaZona,
        omple: omple,
        quadrat: quadrat,
        envolupant: envolupant,
        fraccio: fraccio,
        iguals: iguals,
        gira: gira,
    };
});
