/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/motor/poliominos.js
 * ROL: Els poliòminos (P1): quadrets units pels costats. Dos poliòminos són
 *      iguals si un és l'altre girat o reflectit (i mogut).
 *   - canonica(cel): la forma canònica (text) d'una llista de caselles [[x,y],…]:
 *     la més petita de les 8 simetries, portada a l'origen.
 *   - connectat(cel): si totes les caselles es toquen pels costats.
 *   - avalua(cel, n, trobats) → 'buit' | 'mida' | 'solt' | 'repetit' | 'nou'
 *   - QUANTS: quants n'hi ha de cada mida (3 → 2, 4 → 5, 5 → 12).
 *   - tots(n): tots els poliòminos lliures de n caselles (per als tests).
 * ARQUITECTURA: Pur, sense DOM. Script clàssic amb exportació dual
 *      (window.Poliominos o module.exports).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Poliominos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var QUANTS = { 3: 2, 4: 5, 5: 12 };
    var PASSOS = [
        { id: 'P3', n: 3 },
        { id: 'P4', n: 4 },
        { id: 'P5', n: 5 },
    ];

    var SIMETRIES = [
        function (x, y) {
            return [x, y];
        },
        function (x, y) {
            return [-y, x];
        },
        function (x, y) {
            return [-x, -y];
        },
        function (x, y) {
            return [y, -x];
        },
        function (x, y) {
            return [-x, y];
        },
        function (x, y) {
            return [y, x];
        },
        function (x, y) {
            return [x, -y];
        },
        function (x, y) {
            return [-y, -x];
        },
    ];

    /** Les caselles portades a l'origen i ordenades. */
    function normalitza(cel) {
        var mx = Infinity,
            my = Infinity;
        cel.forEach(function (c) {
            if (c[0] < mx) mx = c[0];
            if (c[1] < my) my = c[1];
        });
        return cel
            .map(function (c) {
                return [c[0] - mx, c[1] - my];
            })
            .sort(function (a, b) {
                return a[1] - b[1] || a[0] - b[0];
            });
    }
    function text(cel) {
        return cel
            .map(function (c) {
                return c[0] + ',' + c[1];
            })
            .join(';');
    }
    function canonica(cel) {
        var millor = null;
        SIMETRIES.forEach(function (f) {
            var t = text(
                normalitza(
                    cel.map(function (c) {
                        return f(c[0], c[1]);
                    })
                )
            );
            if (millor === null || t < millor) millor = t;
        });
        return millor;
    }
    /** Del text canònic a caselles. */
    function caselles(t) {
        if (!t) return [];
        return t.split(';').map(function (s) {
            return s.split(',').map(Number);
        });
    }

    function connectat(cel) {
        if (!cel.length) return false;
        var hi = {};
        cel.forEach(function (c) {
            hi[c[0] + ',' + c[1]] = true;
        });
        var vist = {},
            pila = [cel[0]];
        vist[cel[0][0] + ',' + cel[0][1]] = true;
        var n = 1;
        while (pila.length) {
            var c = pila.pop();
            [
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1],
            ].forEach(function (d) {
                var k = c[0] + d[0] + ',' + (c[1] + d[1]);
                if (hi[k] && !vist[k]) {
                    vist[k] = true;
                    n++;
                    pila.push([c[0] + d[0], c[1] + d[1]]);
                }
            });
        }
        return n === cel.length;
    }

    /** Què passa amb les caselles marcades, si s'han de posar a la col·lecció de n. */
    function avalua(cel, n, trobats) {
        if (!cel.length) return { estat: 'buit' };
        if (cel.length !== n) return { estat: 'mida' };
        if (!connectat(cel)) return { estat: 'solt' };
        var c = canonica(cel);
        if ((trobats || []).indexOf(c) >= 0) return { estat: 'repetit', canonica: c };
        return { estat: 'nou', canonica: c };
    }

    /** Tots els poliòminos lliures de n caselles (creixent d'una casella cada vegada). */
    function tots(n) {
        var nivell = { '0,0': [[0, 0]] };
        for (var k = 1; k < n; k++) {
            var seg = {};
            Object.keys(nivell).forEach(function (key) {
                var cel = nivell[key];
                var hi = {};
                cel.forEach(function (c) {
                    hi[c[0] + ',' + c[1]] = true;
                });
                cel.forEach(function (c) {
                    [
                        [1, 0],
                        [-1, 0],
                        [0, 1],
                        [0, -1],
                    ].forEach(function (d) {
                        var x = c[0] + d[0],
                            y = c[1] + d[1];
                        if (hi[x + ',' + y]) return;
                        var nou = cel.concat([[x, y]]);
                        var t = canonica(nou);
                        if (!seg[t]) seg[t] = caselles(t);
                    });
                });
            });
            nivell = seg;
        }
        return Object.keys(nivell).sort();
    }

    /** Si una col·lecció desada és vàlida per a la mida n: textos canònics diferents, de n caselles, connectats. */
    function valida(llista, n) {
        if (!Array.isArray(llista)) return [];
        var out = [];
        llista.forEach(function (t) {
            if (typeof t !== 'string' || t.length > 200 || out.indexOf(t) >= 0) return;
            var c = caselles(t);
            if (
                c.length === n &&
                c.every(function (q) {
                    return q.length === 2 && q.every(Number.isInteger);
                }) &&
                connectat(c) &&
                canonica(c) === t
            )
                out.push(t);
        });
        return out.slice(0, QUANTS[n] || 0);
    }

    return {
        QUANTS: QUANTS,
        PASSOS: PASSOS,
        canonica: canonica,
        caselles: caselles,
        normalitza: normalitza,
        connectat: connectat,
        avalua: avalua,
        tots: tots,
        valida: valida,
    };
});
