/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/ui/taula.js
 * ROL: El controlador de taula.html: una taula lliure, sense reptes ni
 *      veredicte (decisió G2), per jugar i per projectar a classe. Afegir un
 *      tangram, els 12 pentòminos, les regletes de l'1 al 10 o fitxes d'àlgebra, girar, reflectir, duplicar i treure la peça
 *      triada, desfer i refer, buidar la taula, baixar-la en un fitxer i obrir-la.
 *   Es desa sola a peces:v1:taula (format de Peces.serialitza).
 * ARQUITECTURA: Script clàssic. Fa servir Peces, PecesSVG, Poliominos, Tangram
 *      (només les classes de color), Regletes, Algebra, Textos i Comu.
 * DEPENDÈNCIES: js/motor/peces.js, js/ui/peces-svg.js, js/motor/poliominos.js,
 *      js/motor/tangram.js, js/motor/regletes.js, js/motor/algebra.js, js/ui/textos.js, js/ui/comu.js
 * ============================================================================
 */
(function () {
    'use strict';
    var P = window.Peces,
        PL = window.Poliominos,
        TG = window.Tangram,
        T = window.Textos,
        C = window.Comu;
    var $ = function (id) {
        return document.getElementById(id);
    };
    var CAIXA = { x0: 0, y0: 0, x1: 24, y1: 14 };
    var MAX_PECES = 120;
    var COLORS = ['', 'b', 'c', 'd', 'e'];
    var taulell = null,
        darrera = null,
        buidaSegur = false;

    function idNou(peces) {
        var n = 0;
        peces.forEach(function (p) {
            var m = /^t(\d+)$/.exec(p.id);
            if (m) n = Math.max(n, Number(m[1]));
        });
        return 't' + (n + 1);
    }

    /** Posa la peça al primer lloc lliure (de dalt a baix, d'esquerra a dreta). Retorna false si no hi cap. */
    function colloca(p, peces) {
        var b = P.caixa(P.vertexs(p));
        P.mou(p, Math.round(b.x0) - b.x0, Math.round(b.y0) - b.y0);
        b = P.caixa(P.vertexs(p));
        for (var y = Math.floor(CAIXA.y1 - (b.y1 - b.y0)); y >= CAIXA.y0; y--)
            for (var x = CAIXA.x0; x + (b.x1 - b.x0) <= CAIXA.x1; x++) {
                var q = P.copia(p);
                P.mou(q, x - b.x0, y - b.y0);
                if (
                    !peces.some(function (r) {
                        return P.solapen(q, r);
                    })
                ) {
                    P.mou(p, x - b.x0, y - b.y0);
                    return true;
                }
            }
        return false;
    }

    function afegeix(noves) {
        var peces = taulell.peces();
        for (var i = 0; i < noves.length; i++) {
            if (peces.length >= MAX_PECES) {
                C.avis($('feedback'), T.taula.ple, 'info');
                break;
            }
            var p = noves[i];
            p.id = idNou(peces);
            if (!colloca(p, peces)) {
                C.avis($('feedback'), T.taula.ple, 'info');
                break;
            }
            peces.push(p);
        }
        taulell.posa(peces, { causa: 'afegeix' });
    }

    function tangram() {
        return P.tangram().map(function (t, i) {
            return P.peca(t.forma, { nom: t.nom, classe: TG.CLASSES[i] });
        });
    }
    function pentominos() {
        return PL.tots(5).map(function (t, i) {
            return P.peca(P.FORMES.poliomino(PL.caselles(t)), { nom: 'pentòmino', classe: COLORS[i % COLORS.length] });
        });
    }

    function triada() {
        var peces = taulell.peces();
        for (var i = 0; i < peces.length; i++) if (peces[i].id === darrera) return peces[i];
        C.avis($('feedback'), T.taula.triaPeca, 'info');
        return null;
    }

    function desa(peces) {
        C.escriu(C.CLAU.taula, P.serialitza(peces));
        $('desfes').disabled = !taulell.potDesfer();
        $('refes').disabled = !taulell.potRefer();
    }

    function desades() {
        var t = C.llegeix(C.CLAU.taula);
        if (typeof t !== 'string') return [];
        var l = P.llegeix(t);
        return l.error ? [] : l.peces.slice(0, MAX_PECES);
    }

    function baixa() {
        var text = P.serialitza(taulell.peces());
        var blob = new Blob([text], { type: 'application/json' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'taula-de-peces.json';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
            URL.revokeObjectURL(a.href);
            a.remove();
        }, 1000);
    }

    function obre(fitxer) {
        if (!fitxer || fitxer.size > 500000) return C.avis($('feedback'), T.taula.noEsTaula, 'error');
        var lector = new FileReader();
        lector.onload = function () {
            var l = P.llegeix(String(lector.result));
            if (l.error || !l.peces.length) return C.avis($('feedback'), T.taula.noEsTaula, 'error');
            taulell.posa(
                l.peces.slice(0, MAX_PECES).map(function (p) {
                    return P.limita(p, CAIXA);
                }),
                { causa: 'obre' }
            );
            C.avis($('feedback'), T.taula.obert, 'be');
        };
        lector.readAsText(fitxer);
    }

    function inicia() {
        $('ajuda').textContent = T.taula.ajuda + ' ' + T.ajuda;
        taulell = window.PecesSVG.munta($('taulell'), {
            caixa: CAIXA,
            xarxa: 1,
            gir: 45,
            mirall: true,
            peces: desades(),
            marcaSolapaments: false,
            etiqueta: function (p) {
                return p.nom ? p.nom.charAt(0).toUpperCase() + p.nom.slice(1) : 'Peça';
            },
            quanCanvia: function (peces) {
                buidaSegur = false;
                $('buida').classList.remove('segur');
                desa(peces);
            },
        });
        // La primera vegada (res desat), la taula s'obre amb un tangram
        if (C.llegeix(C.CLAU.taula) === null) afegeix(tangram());
        desa(taulell.peces());
        $('taulell').addEventListener('focusin', function (e) {
            var id = e.target.getAttribute && e.target.getAttribute('data-id');
            if (id) darrera = id;
        });
        $('afegeix-tangram').addEventListener('click', function () {
            afegeix(tangram());
        });
        $('afegeix-pentominos').addEventListener('click', function () {
            afegeix(pentominos());
        });
        $('afegeix-regletes').addEventListener('click', function () {
            var rs = [];
            for (var n = 10; n >= 1; n--) rs.push(window.Regletes.regleta(n));
            afegeix(rs);
        });
        $('afegeix-fitxes').addEventListener('click', function () {
            var A = window.Algebra;
            afegeix([
                A.fitxa('x2', A.X0),
                A.fitxa('x', A.X0),
                A.fitxa('x', A.X0),
                A.fitxa('1', A.X0),
                A.fitxa('1', A.X0),
                A.fitxa('1', A.X0),
            ]);
        });
        $('gira').addEventListener('click', function () {
            var p = triada();
            if (p) taulell.gira(p.id);
        });
        $('reflecteix').addEventListener('click', function () {
            var p = triada();
            if (p) taulell.reflecteix(p.id);
        });
        $('duplica').addEventListener('click', function () {
            var p = triada();
            if (p) afegeix([P.copia(p)]);
        });
        $('treu').addEventListener('click', function () {
            var p = triada();
            if (!p) return;
            taulell.posa(
                taulell.peces().filter(function (q) {
                    return q.id !== p.id;
                }),
                { causa: 'treu' }
            );
            darrera = null;
        });
        $('desfes').addEventListener('click', function () {
            taulell.desfes();
        });
        $('refes').addEventListener('click', function () {
            taulell.refes();
        });
        $('buida').addEventListener('click', function () {
            if (!buidaSegur) {
                buidaSegur = true;
                $('buida').classList.add('segur');
                C.avis($('feedback'), T.taula.buida, 'info');
                return;
            }
            taulell.posa([], { causa: 'buida' });
            C.avis($('feedback'), '');
        });
        $('baixa').addEventListener('click', baixa);
        $('obre').addEventListener('change', function (e) {
            obre(e.target.files && e.target.files[0]);
            e.target.value = '';
        });
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia);
    else inicia();
})();
