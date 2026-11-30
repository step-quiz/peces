/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/motor/algebra.js
 * ROL: Les fitxes d'àlgebra (lot 3): x² (x × x), x (x × 1) i 1 (1 × 1).
 *   A1 · Multiplicar (AM1–AM3): omplir el marc (a·x + b) × (c·x + d) i escriure el
 *        resultat desenvolupat. Factoritzar (AF1–AF3): amb les fitxes justes, fer un
 *        rectangle i escriure'l com a producte.
 *   A3 · Quadrats (AC1–AC3): fer un quadrat; a AC2 i AC3 cal afegir les unitats que
 *        falten (completar el quadrat).
 *   x no és cap nombre: es dibuixa amb X0 i es pot canviar per una altra de XS
 *   (cap no és una fracció senzilla: amb x = 3, tres unitats farien una x). La posició de cada
 *   fitxa s'escriu com a m·x + n (m, n enters): logica() la troba i amb() torna a
 *   posar les fitxes amb una altra x. Una forma només compta si és bona amb la
 *   x d'ara i amb una altra (X_PROVA): així una casualitat numèrica no passa.
 *   expressio(text): llegeix una expressió en x (nombres, x, + − · * ^ ², parèntesis,
 *   producte implícit) sense eval; igual(a, b) la compara en uns quants valors.
 * ARQUITECTURA: Pur, sense DOM. Script clàssic amb exportació dual
 *      (window.Algebra o module.exports).
 * DEPENDÈNCIES: Peces (js/motor/peces.js), Tangram (envolupant convexa)
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var node = typeof module === 'object' && module.exports;
    var P = node ? require('./peces.js') : arrel.Peces;
    var TG = node ? require('./tangram.js') : arrel.Tangram;
    var api = fabrica(P, TG);
    if (node) module.exports = api;
    else arrel.Algebra = api;
})(typeof self !== 'undefined' ? self : this, function (P, TG) {
    'use strict';

    var X0 = 2.618; // la x amb què es dibuixa al principi (no és cap fracció senzilla)
    var X_PROVA = 3.414; // l'altra x amb què es comprova
    var MAGATZEM = 13;
    var X_MAX = 4.5; // la x més gran que es pot triar
    // Les x que es poden triar: cap no és una fracció senzilla, perquè m·x + n no sigui ambigu
    var XS = [1.618, 2.236, 2.618, 3.236, 3.732, 4.236];
    var CLASSE = { x2: 'x2', x: 'xx', 1: 'u' };
    var NOM = { x2: 'fitxa x²', x: 'fitxa x', 1: 'fitxa 1' };

    // fitxes: [quantes x², quantes x, quantes 1]; marc: [a, b, c, d] = (a·x + b)(c·x + d)
    var LLISTA = [
        { id: 'AM1', grup: 'A1', tipus: 'multiplica', marc: [1, 1, 1, 2], fitxes: [1, 4, 3], resposta: 'x^2+3x+2' },
        { id: 'AM2', grup: 'A1', tipus: 'multiplica', marc: [1, 2, 1, 3], fitxes: [1, 6, 7], resposta: 'x^2+5x+6' },
        { id: 'AM3', grup: 'A1', tipus: 'multiplica', marc: [2, 1, 1, 3], fitxes: [2, 8, 4], resposta: '2x^2+7x+3' },
        { id: 'AF1', grup: 'A1', tipus: 'factoritza', fitxes: [1, 4, 3], resposta: '(x+1)(x+3)' },
        { id: 'AF2', grup: 'A1', tipus: 'factoritza', fitxes: [1, 5, 6], resposta: '(x+2)(x+3)' },
        { id: 'AF3', grup: 'A1', tipus: 'factoritza', fitxes: [1, 6, 8], resposta: '(x+2)(x+4)' },
        { id: 'AC1', grup: 'A3', tipus: 'quadrat', fitxes: [1, 2, 1], resposta: '(x+1)^2' },
        { id: 'AC2', grup: 'A3', tipus: 'completa', fitxes: [1, 4, 6], usa: [1, 4], resposta: '(x+2)^2' },
        { id: 'AC3', grup: 'A3', tipus: 'completa', fitxes: [1, 6, 12], usa: [1, 6], resposta: '(x+3)^2' },
    ];
    function troba(id) {
        for (var i = 0; i < LLISTA.length; i++) if (LLISTA[i].id === id) return LLISTA[i];
        return null;
    }
    function delGrup(g) {
        return LLISTA.filter(function (r) {
            return r.grup === g;
        });
    }
    function obert(id, fets) {
        var r = troba(id);
        if (!r) return false;
        var g = delGrup(r.grup),
            i = g.indexOf(r);
        return i === 0 || fets.indexOf(g[i - 1].id) >= 0;
    }

    function fitxa(tipus, x, op) {
        op = op || {};
        return P.peca(P.FORMES.fitxa(tipus, x), {
            id: op.id,
            x: op.x || 0,
            y: op.y || 0,
            gir: op.gir || 0,
            classe: CLASSE[tipus],
            nom: NOM[tipus],
        });
    }
    function tipusDe(p) {
        for (var t in CLASSE) if (CLASSE[t] === p.classe) return t;
        return null;
    }
    /** El tipus d'una fitxa pel seu id (x2-0, x-3, 1-5). */
    function tipusId(id) {
        return String(id).split('-')[0];
    }
    function posa(p, x0, y0) {
        var b = P.caixa(P.vertexs(p));
        P.mou(p, x0 - b.x0, y0 - b.y0);
        return p;
    }

    /** El marc d'un repte de multiplicar, amb x: rectangle de (a·x + b) per (c·x + d), amb la cantonada a (1, 1). */
    function marc(r, x) {
        var m = r.marc;
        var w = m[0] * x + m[1],
            h = m[2] * x + m[3];
        return [
            [1, 1],
            [1 + w, 1],
            [1 + w, 1 + h],
            [1, 1 + h],
        ];
    }

    /** La zona de muntatge i la caixa, segons la x més gran que es pot triar (5). */
    function mides(r) {
        var xMax = X_MAX;
        var a = 0,
            b = 0;
        if (r.marc) {
            a = r.marc[0] * xMax + r.marc[1] + 2;
            b = r.marc[2] * xMax + r.marc[3] + 2;
        } else {
            a = b = 2 * xMax + 6;
        }
        var zona = { x0: 0, y0: 0, x1: Math.ceil(Math.max(a, 12)), y1: Math.ceil(Math.max(b, 2 * xMax + 6)) };
        return { zona: zona, caixa: { x0: 0, y0: 0, x1: zona.x1 + MAGATZEM, y1: zona.y1 } };
    }

    /** Les fitxes del repte al magatzem (files: x², x, 1), amb la x donada. Posicions m·x + n (n múltiple de 0,5). */
    function magatzem(r, x) {
        var m = mides(r);
        var x0 = m.zona.x1 + 0.5;
        var out = [];
        var y = m.caixa.y1 - 0.5;
        for (var i = 0; i < r.fitxes[0]; i++)
            out.push(posa(fitxa('x2', x, { id: 'x2-' + i }), x0 + i * (x + 0.5), y - x));
        y -= x + 1;
        // les x, verticals, de costat
        for (var j = 0; j < r.fitxes[1]; j++)
            out.push(posa(fitxa('x', x, { id: 'x-' + j, gir: 90 }), x0 + 1.5 * j, y - x));
        y -= x + 1;
        for (var k = 0; k < r.fitxes[2]; k++)
            out.push(posa(fitxa('1', x, { id: '1-' + k }), x0 + 1.5 * (k % 8), y - 1 - 1.5 * Math.floor(k / 8)));
        return out;
    }

    function prepara(r, x) {
        x = x || X0;
        var m = mides(r);
        return {
            caixa: m.caixa,
            zona: m.zona,
            objectiu: r.marc ? marc(r, x) : null,
            ancoratges: r.marc ? marc(r, x) : [],
            peces: magatzem(r, x),
        };
    }

    // ── Coordenades m·x + n ───────────────────────────────────────────────
    function descompon(c, x) {
        for (var m = -2; m <= 12; m++) {
            var n = c - m * x;
            var r = Math.round(n * 2) / 2; // n pot ser enter o mig enter (magatzem)
            if (Math.abs(n - r) < 1e-6) return [m, r];
        }
        return null;
    }
    /** La posició lògica de cada fitxa: { id, tipus, gir, bx: [m, n], by: [m, n] } (o null si alguna no hi encaixa). */
    function logica(peces, x) {
        var out = [];
        for (var i = 0; i < peces.length; i++) {
            var p = peces[i];
            var b = P.caixa(P.vertexs(p));
            var bx = descompon(b.x0, x),
                by = descompon(b.y0, x);
            if (!bx || !by) return null;
            out.push({ id: p.id, tipus: tipusDe(p) || tipusId(p.id), gir: p.gir, mirall: p.mirall, bx: bx, by: by });
        }
        return out;
    }
    /** Les mateixes fitxes, al mateix lloc lògic, amb una altra x. */
    function amb(log, x) {
        return log.map(function (l) {
            var p = fitxa(l.tipus, x, { id: l.id, gir: l.gir });
            p.mirall = !!l.mirall;
            return posa(p, l.bx[0] * x + l.bx[1], l.by[0] * x + l.by[1]);
        });
    }

    // ── Formes ────────────────────────────────────────────────────────────
    /** Si les fitxes fan un rectangle (o un quadrat, si quadrat) sense forats ni solapaments. */
    function rectangle(peces, quadrat) {
        if (!peces.length || P.solapades(peces).length) return false;
        var punts = [],
            area = 0;
        peces.forEach(function (p) {
            var v = P.vertexs(p);
            area += P.area(v);
            punts = punts.concat(v);
        });
        var h = TG.envolupant(punts);
        if (h.length !== 4) return false;
        var c = [0, 1, 2, 3].map(function (k) {
            var a = h[k],
                b = h[(k + 1) % 4];
            return [b[0] - a[0], b[1] - a[1]];
        });
        for (var k = 0; k < 4; k++) {
            var u = c[k],
                w = c[(k + 1) % 4];
            if (Math.abs(u[0] * w[0] + u[1] * w[1]) > 1e-5) return false;
        }
        if (quadrat && Math.abs(Math.hypot(c[0][0], c[0][1]) - Math.hypot(c[1][0], c[1][1])) > 1e-5) return false;
        return Math.abs(P.area(h) - area) < 1e-4;
    }

    function aLaZona(peces, zona) {
        return peces.filter(function (p) {
            var c = P.centre(P.vertexs(p));
            return c[0] > zona.x0 && c[0] < zona.x1 && c[1] > zona.y0 && c[1] < zona.y1;
        });
    }
    function compta(peces) {
        var n = { x2: 0, x: 0, 1: 0 };
        peces.forEach(function (p) {
            var t = tipusDe(p) || tipusId(p.id);
            if (n[t] !== undefined) n[t]++;
        });
        return n;
    }

    /**
     * Si la forma del repte és feta: amb la x d'ara i amb X_PROVA (a les mateixes posicions lògiques).
     * Retorna true o false.
     */
    function forma(r, peces, x, zona) {
        var dins = aLaZona(peces, zona);
        var log = logica(dins, x);
        if (!log) return false;
        var provaX = Math.abs(x - X_PROVA) < 0.2 ? X0 : X_PROVA;
        return [x, provaX].every(function (xv) {
            var ps = amb(log, xv);
            var n = compta(ps);
            if (r.tipus === 'multiplica') return P.compara(ps, [marc(r, xv)]).exacte;
            if (r.tipus === 'factoritza')
                return n.x2 === r.fitxes[0] && n.x === r.fitxes[1] && n[1] === r.fitxes[2] && rectangle(ps, false);
            if (r.tipus === 'quadrat')
                return n.x2 === r.fitxes[0] && n.x === r.fitxes[1] && n[1] === r.fitxes[2] && rectangle(ps, true);
            if (r.tipus === 'completa') return n.x2 === r.usa[0] && n.x === r.usa[1] && rectangle(ps, true);
            return false;
        });
    }

    // ── Expressions ───────────────────────────────────────────────────────
    /** Llegeix una expressió en x. Retorna una funció x → valor, o null si no l'entén. */
    function expressio(text) {
        var t = String(text || '')
            .toLowerCase()
            .replace(/\s+/g, '')
            .replace(/²/g, '^2')
            .replace(/[·×]/g, '*')
            .replace(/,/g, '.')
            .replace(/[−–]/g, '-');
        if (!t || t.length > 60 || /[^0-9x+\-*^().]/.test(t)) return null;
        var i = 0;
        function mira() {
            return t[i];
        }
        function nombre() {
            var m = /^\d+(\.\d+)?/.exec(t.slice(i));
            if (!m) return null;
            i += m[0].length;
            var v = Number(m[0]);
            return function () {
                return v;
            };
        }
        function primari() {
            var c = mira();
            if (c === '(') {
                i++;
                var e = suma();
                if (!e || mira() !== ')') return null;
                i++;
                return e;
            }
            if (c === 'x') {
                i++;
                return function (x) {
                    return x;
                };
            }
            return nombre();
        }
        function potencia() {
            var b = primari();
            if (!b) return null;
            if (mira() === '^') {
                i++;
                var m = /^\d/.exec(t.slice(i));
                if (!m) return null;
                i++;
                var n = Number(m[0]);
                return function (x) {
                    return Math.pow(b(x), n);
                };
            }
            return b;
        }
        function producte() {
            var a = potencia();
            if (!a) return null;
            for (;;) {
                var c = mira();
                if (c === '*') i++;
                else if (!(c === '(' || c === 'x' || (c >= '0' && c <= '9'))) break;
                var b = potencia();
                if (!b) return null;
                a = (function (f, g) {
                    return function (x) {
                        return f(x) * g(x);
                    };
                })(a, b);
            }
            return a;
        }
        function suma() {
            var signe = 1;
            if (mira() === '+' || mira() === '-') {
                signe = mira() === '-' ? -1 : 1;
                i++;
            }
            var a0 = producte();
            if (!a0) return null;
            var a = (function (f, s) {
                return function (x) {
                    return s * f(x);
                };
            })(a0, signe);
            while (mira() === '+' || mira() === '-') {
                var s = mira() === '-' ? -1 : 1;
                i++;
                var b = producte();
                if (!b) return null;
                a = (function (f, g, k) {
                    return function (x) {
                        return f(x) + k * g(x);
                    };
                })(a, b, s);
            }
            return a;
        }
        var e = suma();
        return e && i === t.length ? e : null;
    }
    function igual(f, g) {
        return [-2, 0.5, 2, 3, 7].every(function (x) {
            return Math.abs(f(x) - g(x)) < 1e-9;
        });
    }
    /**
     * Comprova la resposta escrita: 'bona', 'nopot' (no s'entén), 'forma' (és igual però no té la forma
     * que demana: desenvolupada a M, producte a F i C) o 'no'.
     */
    function respon(r, text) {
        var f = expressio(text);
        if (!f) return 'nopot';
        if (!igual(f, expressio(r.resposta))) return 'no';
        var producte = /\(/.test(text);
        if (r.tipus === 'multiplica' ? producte : !producte) return 'forma';
        return 'bona';
    }

    return {
        X0: X0,
        X_PROVA: X_PROVA,
        X_MAX: X_MAX,
        XS: XS,
        LLISTA: LLISTA,
        troba: troba,
        delGrup: delGrup,
        obert: obert,
        fitxa: fitxa,
        marc: marc,
        prepara: prepara,
        logica: logica,
        amb: amb,
        rectangle: rectangle,
        aLaZona: aLaZona,
        compta: compta,
        forma: forma,
        expressio: expressio,
        igual: igual,
        respon: respon,
    };
});
