/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/ui/regletes.js
 * ROL: El controlador de regletes.html (lot 2, R1): la llista de reptes, el
 *      taulell amb la barra (dibuixada com a fons) i les regletes, la llegenda de colors, la
 *      pregunta de fracció i el veredicte. Desa la posició de les regletes de
 *      cada repte (peces:v1:regletes) i el darrer repte obert
 *      (peces:v1:actualregletes); els reptes fets van amb els del tangram
 *      (peces:v1:fets).
 * ARQUITECTURA: Script clàssic. Fa servir Peces, PecesSVG, Regletes, Tangram
 *      (només per llegir la fracció escrita), Textos i Comu.
 * DEPENDÈNCIES: js/motor/peces.js, js/ui/peces-svg.js, js/motor/regletes.js,
 *      js/motor/tangram.js, js/ui/textos.js, js/ui/comu.js
 * ============================================================================
 */
(function () {
    'use strict';
    var P = window.Peces,
        RG = window.Regletes,
        TG = window.Tangram,
        T = window.Textos,
        C = window.Comu;
    var $ = function (id) {
        return document.getElementById(id);
    };
    var S = {
        fets: C.fets(function (id) {
            return !!RG.troba(id);
        }),
        repte: null,
        prep: null,
        taulell: null,
        resposta: {},
        estat: '',
    };

    function pintaReptes() {
        var nav = $('reptes');
        nav.textContent = '';
        var fila = document.createElement('div');
        fila.className = 'grup';
        RG.LLISTA.forEach(function (r, i) {
            var b = document.createElement('button');
            b.type = 'button';
            var fet = S.fets.indexOf(r.id) >= 0;
            b.className = 'repte' + (r === S.repte ? ' actual' : '') + (fet ? ' fet' : '');
            b.disabled = !RG.obert(r.id, S.fets);
            b.textContent = i + 1 + (fet ? ' ✓' : '');
            b.title = T.regletes[r.id].nom;
            b.setAttribute('aria-label', i + 1 + '. ' + T.regletes[r.id].nom + (fet ? ' (fet)' : ''));
            if (r === S.repte) b.setAttribute('aria-current', 'step');
            b.addEventListener('click', function () {
                carrega(r.id);
            });
            fila.appendChild(b);
        });
        nav.appendChild(fila);
    }

    function pintaLlegenda() {
        var ul = $('llegenda');
        ul.textContent = '';
        for (var n = 1; n <= 10; n++) {
            var li = document.createElement('li');
            var m = document.createElement('span');
            m.className = 'mostra r' + n;
            m.setAttribute('aria-hidden', 'true');
            li.appendChild(m);
            li.appendChild(document.createTextNode(String(n)));
            ul.appendChild(li);
        }
    }

    function pecesDesades(r, prep) {
        var o = C.objecte(C.CLAU.regletes)[r.id];
        if (typeof o !== 'string') return null;
        var l = P.llegeix(o);
        var ids = function (ps) {
            return ps
                .map(function (p) {
                    return p.id;
                })
                .sort()
                .join();
        };
        if (l.error || l.descartades.length || ids(l.peces) !== ids(prep.peces)) return null;
        return l.peces;
    }
    function desa(peces) {
        var o = C.objecte(C.CLAU.regletes);
        o[S.repte.id] = P.serialitza(peces);
        C.escriu(C.CLAU.regletes, o);
    }

    function fons(g, el) {
        // La barra de referència és fons, no una peça: no es pot moure
        el(
            'rect',
            {
                'class': 'barra',
                'x': 0,
                'y': 0,
                'width': S.repte.ref,
                'height': 1,
                'vector-effect': 'non-scaling-stroke',
            },
            g
        );
        S.repte.files.forEach(function (f, k) {
            el(
                'rect',
                {
                    'class': 'fila-buida',
                    'x': 0,
                    'y': k + 1,
                    'width': S.repte.ref,
                    'height': 1,
                    'vector-effect': 'non-scaling-stroke',
                },
                g
            );
        });
    }

    function carrega(id) {
        var r = RG.troba(id);
        if (!r || !RG.obert(id, S.fets)) r = RG.LLISTA[0];
        S.repte = r;
        S.prep = RG.prepara(r);
        S.estat = '';
        if (S.fets.indexOf(r.id) >= 0) S.resposta[r.id] = true;
        if (S.taulell) S.taulell.destrueix();
        $('taulell').textContent = '';
        S.taulell = window.PecesSVG.munta($('taulell'), {
            caixa: S.prep.caixa,
            xarxa: 1,
            gir: 180,
            mirall: false,
            peces: pecesDesades(r, S.prep) || S.prep.peces,
            fons: fons,
            marcaSolapaments: true,
            etiqueta: function (p) {
                return p.nom ? p.nom.charAt(0).toUpperCase() + p.nom.slice(1) : 'Regleta';
            },
            quanCanvia: function (peces) {
                desa(peces);
                comprova(peces);
            },
        });
        C.escriu(C.CLAU.actualregletes, r.id);
        $('titol-repte').textContent = T.regletes[r.id].nom;
        $('enunciat').textContent = T.regletes[r.id].enunciat;
        $('pregunta').hidden = true;
        $('pregunta-text').textContent = T.regletes[r.id].pregunta || '';
        $('resposta').value = '';
        C.avis($('feedback'), '');
        pintaReptes();
        comprova(S.taulell.peces());
    }

    function fet() {
        var r = S.repte;
        S.estat = 'fet';
        if (S.fets.indexOf(r.id) < 0) {
            S.fets.push(r.id);
            C.marcaFet(r.id);
            pintaReptes();
        }
        C.avis($('feedback'), T.regletes[r.id].fet, 'be');
        $('seguent').hidden = !RG.LLISTA[RG.LLISTA.indexOf(r) + 1];
    }
    function noFet() {
        if (S.estat === 'fet') C.avis($('feedback'), '');
        S.estat = '';
        var seg = RG.LLISTA[RG.LLISTA.indexOf(S.repte) + 1];
        $('seguent').hidden = !(seg && RG.obert(seg.id, S.fets));
    }

    function comprova(peces) {
        var r = S.repte;
        var ple = RG.feta(peces, r);
        $('pregunta').hidden = !(ple && r.resposta);
        if (ple && (!r.resposta || S.resposta[r.id])) fet();
        else noFet();
        $('desfes').disabled = !S.taulell.potDesfer();
        $('refes').disabled = !S.taulell.potRefer();
    }

    function respon() {
        var f = TG.fraccio($('resposta').value);
        if (!f) return C.avis($('feedback'), T.fraccions.noEntenc, 'info');
        if (RG.respon(S.repte, f)) {
            S.resposta[S.repte.id] = true;
            comprova(S.taulell.peces());
        } else C.avis($('feedback'), T.regletes.noEs, 'info');
    }

    function inicia() {
        $('ajuda').textContent = T.regletes.ajuda;
        $('titol-llegenda').textContent = T.regletes.llegenda;
        $('desfes').textContent = T.botons.desfes;
        $('refes').textContent = T.botons.refes;
        $('reinicia').textContent = T.botons.reinicia;
        $('comprova').textContent = T.botons.comprova;
        $('seguent').textContent = T.botons.seguent;
        pintaLlegenda();
        $('desfes').addEventListener('click', function () {
            S.taulell.desfes();
        });
        $('refes').addEventListener('click', function () {
            S.taulell.refes();
        });
        $('reinicia').addEventListener('click', function () {
            S.taulell.posa(S.prep.peces, { anima: true, causa: 'reinicia' });
        });
        $('form-pregunta').addEventListener('submit', function (e) {
            e.preventDefault();
            respon();
        });
        $('seguent').addEventListener('click', function () {
            var seg = RG.LLISTA[RG.LLISTA.indexOf(S.repte) + 1];
            if (seg) carrega(seg.id);
        });
        var actual = C.llegeix(C.CLAU.actualregletes);
        carrega(typeof actual === 'string' ? actual : 'R1');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia);
    else inicia();
})();
