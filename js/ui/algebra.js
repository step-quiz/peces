/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/ui/algebra.js
 * ROL: El controlador de algebra.html (lot 3): els reptes de fitxes d'àlgebra
 *      (A1 multiplicar i factoritzar, A3 quadrats), el taulell, el control de
 *      la llargada de x (les fitxes es tornen a dibuixar al mateix lloc lògic,
 *      m·x + n; les que no hi són, tornen al magatzem), la resposta escrita i
 *      el veredicte. Desa la posició lògica de les fitxes de cada repte
 *      (peces:v1:algebra), la x triada (peces:v1:x) i el darrer repte
 *      (peces:v1:actualalgebra); els reptes fets, a peces:v1:fets.
 * ARQUITECTURA: Script clàssic. Fa servir Peces, PecesSVG, Tangram, Algebra,
 *      Textos i Comu.
 * DEPENDÈNCIES: js/motor/peces.js, js/ui/peces-svg.js, js/motor/tangram.js,
 *      js/motor/algebra.js, js/ui/textos.js, js/ui/comu.js
 * ============================================================================
 */
(function () {
    'use strict';
    var P = window.Peces,
        A = window.Algebra,
        T = window.Textos,
        C = window.Comu;
    var TA = T.algebra;
    var $ = function (id) {
        return document.getElementById(id);
    };
    var S = {
        fets: C.fets(function (id) {
            return !!A.troba(id);
        }),
        repte: null,
        prep: null,
        taulell: null,
        x: A.X0,
        resposta: {},
        estat: '',
    };
    var x0 = C.llegeix(C.CLAU.x);
    if (typeof x0 === 'number' && A.XS.indexOf(x0) >= 0) S.x = x0;

    function pintaReptes() {
        var nav = $('reptes');
        nav.textContent = '';
        ['A1', 'A3'].forEach(function (g) {
            var fila = document.createElement('div');
            fila.className = 'grup';
            var h = document.createElement('span');
            h.className = 'grup-nom';
            h.textContent = TA.grups[g];
            fila.appendChild(h);
            A.delGrup(g).forEach(function (r, i) {
                var b = document.createElement('button');
                b.type = 'button';
                var fet = S.fets.indexOf(r.id) >= 0;
                b.className = 'repte' + (r === S.repte ? ' actual' : '') + (fet ? ' fet' : '');
                b.disabled = !A.obert(r.id, S.fets);
                b.textContent = i + 1 + (fet ? ' ✓' : '');
                b.title = TA[r.id].nom;
                b.setAttribute('aria-label', TA.grups[g] + ' ' + (i + 1) + ': ' + TA[r.id].nom + (fet ? ' (fet)' : ''));
                if (r === S.repte) b.setAttribute('aria-current', 'step');
                b.addEventListener('click', function () {
                    carrega(r.id);
                });
                fila.appendChild(b);
            });
            nav.appendChild(fila);
        });
    }

    /** Les peces amb la x donada: les que tenen lloc lògic, allà; les altres, al magatzem. */
    function recolloca(peces, xAbans, xAra) {
        var magatzem = A.prepara(S.repte, xAra).peces;
        return peces.map(function (p) {
            var l = A.logica([p], xAbans);
            if (l) return A.amb(l, xAra)[0];
            for (var i = 0; i < magatzem.length; i++) if (magatzem[i].id === p.id) return magatzem[i];
            return p;
        });
    }

    function desa(peces) {
        var o = C.objecte(C.CLAU.algebra);
        var l = A.logica(peces, S.x);
        if (l) o[S.repte.id] = l;
        C.escriu(C.CLAU.algebra, o);
    }
    function desades(r) {
        var l = C.objecte(C.CLAU.algebra)[r.id];
        var base = A.prepara(r, S.x).peces;
        if (!Array.isArray(l) || l.length !== base.length) return null;
        var ids = base
            .map(function (p) {
                return p.id;
            })
            .sort()
            .join();
        var bo = l.every(function (q) {
            return (
                q &&
                typeof q.id === 'string' &&
                ['x2', 'x', '1'].indexOf(q.tipus) >= 0 &&
                q.id.split('-')[0] === q.tipus &&
                Array.isArray(q.bx) &&
                Array.isArray(q.by) &&
                q.bx.concat(q.by).every(function (n) {
                    return typeof n === 'number' && isFinite(n) && Math.abs(n) < 100;
                }) &&
                typeof q.gir === 'number'
            );
        });
        if (
            !bo ||
            l
                .map(function (q) {
                    return q.id;
                })
                .sort()
                .join() !== ids
        )
            return null;
        return A.amb(l, S.x).map(function (p) {
            return P.limita(p, A.prepara(r, S.x).caixa);
        });
    }

    function fons(g, el) {
        var z = S.prep.zona;
        el(
            'rect',
            {
                'class': 'zona',
                'x': 0.1,
                'y': 0.1,
                'width': z.x1 - 0.2,
                'height': z.y1 - 0.2,
                'vector-effect': 'non-scaling-stroke',
            },
            g
        );
        if (S.prep.objectiu)
            el(
                'polygon',
                {
                    'class': 'silueta',
                    'points': S.prep.objectiu
                        .map(function (q) {
                            return q[0] + ',' + q[1];
                        })
                        .join(' '),
                    'vector-effect': 'non-scaling-stroke',
                },
                g
            );
    }

    function munta(peces) {
        if (S.taulell) S.taulell.destrueix();
        $('taulell').textContent = '';
        S.taulell = window.PecesSVG.munta($('taulell'), {
            caixa: S.prep.caixa,
            xarxa: 1,
            gir: 90,
            mirall: false,
            ancoratges: S.prep.ancoratges,
            peces: peces,
            fons: fons,
            marcaSolapaments: true,
            etiqueta: function (p) {
                return p.nom ? p.nom.charAt(0).toUpperCase() + p.nom.slice(1) : 'Fitxa';
            },
            quanCanvia: function (ps) {
                desa(ps);
                comprova(ps);
            },
        });
    }

    function carrega(id) {
        var r = A.troba(id);
        if (!r || !A.obert(id, S.fets)) r = A.LLISTA[0];
        S.repte = r;
        S.prep = A.prepara(r, S.x);
        S.estat = '';
        if (S.fets.indexOf(r.id) >= 0) S.resposta[r.id] = true;
        munta(desades(r) || S.prep.peces);
        C.escriu(C.CLAU.actualalgebra, r.id);
        $('titol-repte').textContent = TA.grups[r.grup] + ' · ' + TA[r.id].nom;
        $('enunciat').textContent = TA[r.id].enunciat;
        $('pregunta').hidden = true;
        $('pregunta-text').textContent = TA[r.id].pregunta;
        $('resposta').value = '';
        C.avis($('feedback'), '');
        pintaReptes();
        comprova(S.taulell.peces());
    }

    function canviaX(nova) {
        if (nova === S.x) return;
        var ps = recolloca(S.taulell.peces(), S.x, nova);
        S.x = nova;
        C.escriu(C.CLAU.x, nova);
        S.prep = A.prepara(S.repte, S.x);
        munta(ps);
        desa(ps);
        pintaX();
        comprova(ps);
    }
    function pintaX() {
        $('valor-x').textContent = 'x ≈ ' + String(S.x).replace('.', ',');
        $('control-x').value = String(A.XS.indexOf(S.x));
        $('control-x').setAttribute('aria-valuetext', 'x aproximadament ' + String(S.x).replace('.', ','));
    }

    function fet() {
        var r = S.repte;
        S.estat = 'fet';
        if (S.fets.indexOf(r.id) < 0) {
            S.fets.push(r.id);
            C.marcaFet(r.id);
            pintaReptes();
        }
        C.avis($('feedback'), TA[r.id].fet, 'be');
        var g = A.delGrup(r.grup);
        $('seguent').hidden = !g[g.indexOf(r) + 1];
    }
    function noFet() {
        if (S.estat === 'fet') C.avis($('feedback'), '');
        S.estat = '';
        var g = A.delGrup(S.repte.grup);
        var seg = g[g.indexOf(S.repte) + 1];
        $('seguent').hidden = !(seg && A.obert(seg.id, S.fets));
    }
    function comprova(peces) {
        var r = S.repte;
        var bona = A.forma(r, peces, S.x, S.prep.zona);
        $('pregunta').hidden = !bona;
        if (bona && S.resposta[r.id]) fet();
        else noFet();
        $('desfes').disabled = !S.taulell.potDesfer();
        $('refes').disabled = !S.taulell.potRefer();
    }
    function respon() {
        var r = S.repte;
        var e = A.respon(r, $('resposta').value);
        if (e === 'bona') {
            S.resposta[r.id] = true;
            comprova(S.taulell.peces());
        } else if (e === 'forma') C.avis($('feedback'), r.tipus === 'multiplica' ? TA.formaM : TA.formaF, 'info');
        else C.avis($('feedback'), e === 'nopot' ? TA.nopot : TA.no, 'info');
    }

    function inicia() {
        $('ajuda').textContent = TA.ajuda;
        $('llegenda-fitxes').textContent = TA.llegenda;
        $('etiqueta-x').textContent = TA.controlX;
        $('desfes').textContent = T.botons.desfes;
        $('refes').textContent = T.botons.refes;
        $('reinicia').textContent = T.botons.reinicia;
        $('comprova').textContent = T.botons.comprova;
        $('seguent').textContent = T.botons.seguent;
        $('control-x').max = String(A.XS.length - 1);
        $('control-x').addEventListener('input', function (e) {
            canviaX(A.XS[Number(e.target.value)] || A.X0);
        });
        $('desfes').addEventListener('click', function () {
            S.taulell.desfes();
        });
        $('refes').addEventListener('click', function () {
            S.taulell.refes();
        });
        $('reinicia').addEventListener('click', function () {
            S.taulell.posa(A.prepara(S.repte, S.x).peces, { anima: true, causa: 'reinicia' });
        });
        $('form-pregunta').addEventListener('submit', function (e) {
            e.preventDefault();
            respon();
        });
        $('seguent').addEventListener('click', function () {
            var g = A.delGrup(S.repte.grup);
            var seg = g[g.indexOf(S.repte) + 1];
            if (seg) carrega(seg.id);
        });
        pintaX();
        var actual = C.llegeix(C.CLAU.actualalgebra);
        carrega(typeof actual === 'string' ? actual : 'AM1');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia);
    else inicia();
})();
