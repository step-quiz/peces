/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/ui/poliominos.js
 * ROL: El controlador de poliominos.html: una quadrícula on l'alumne marca
 *      quadrets, el botó per afegir la forma a la col·lecció i la galeria amb
 *      una casella buida per a cada forma que falta (sense números: decisió G4).
 *   Tres passos (triòminos, tetròminos, pentòminos); cada col·lecció completa
 *   obre la següent. Desa a peces:v1:poliominos { '3': [...], '4': [...], '5': [...] }.
 * ARQUITECTURA: Script clàssic. Fa servir Peces (per dibuixar el contorn),
 *      Poliominos, Textos i Comu.
 * DEPENDÈNCIES: js/motor/peces.js, js/motor/poliominos.js, js/ui/textos.js, js/ui/comu.js
 * ============================================================================
 */
(function () {
    'use strict';
    var P = window.Peces,
        PL = window.Poliominos,
        T = window.Textos,
        C = window.Comu;
    var $ = function (id) {
        return document.getElementById(id);
    };
    var MIDA = 6;
    var NS = null;

    var S = { pas: null, marcades: {}, focus: [0, MIDA - 1], col: {}, ressalta: null };

    function carregaCol() {
        var o = C.objecte(C.CLAU.poliominos);
        PL.PASSOS.forEach(function (p) {
            S.col[p.n] = PL.valida(o[p.n], p.n);
        });
    }
    function desaCol() {
        var o = {};
        PL.PASSOS.forEach(function (p) {
            o[p.n] = S.col[p.n];
        });
        C.escriu(C.CLAU.poliominos, o);
    }
    function complet(p) {
        return S.col[p.n].length === PL.QUANTS[p.n];
    }
    function obert(i) {
        return i === 0 || complet(PL.PASSOS[i - 1]);
    }

    function el(nom, attrs, pare) {
        var e = document.createElementNS(NS, nom);
        Object.keys(attrs || {}).forEach(function (k) {
            e.setAttribute(k, attrs[k]);
        });
        if (pare) pare.appendChild(e);
        return e;
    }

    // ── Passos ─────────────────────────────────────────────────────────────
    function pintaPassos() {
        var nav = $('reptes');
        nav.textContent = '';
        var fila = document.createElement('div');
        fila.className = 'grup';
        PL.PASSOS.forEach(function (p, i) {
            var b = document.createElement('button');
            b.type = 'button';
            var fet = complet(p);
            b.className = 'repte ample' + (p === S.pas ? ' actual' : '') + (fet ? ' fet' : '');
            b.disabled = !obert(i);
            b.textContent = T.poliominos[p.id].nom + (fet ? ' ✓' : '');
            if (p === S.pas) b.setAttribute('aria-current', 'step');
            b.addEventListener('click', function () {
                tria(p);
            });
            fila.appendChild(b);
        });
        nav.appendChild(fila);
    }

    function tria(p) {
        S.pas = p;
        S.marcades = {};
        S.ressalta = null;
        $('titol-repte').textContent = T.poliominos[p.id].nom;
        $('enunciat').textContent = T.poliominos[p.id].enunciat;
        C.avis($('feedback'), complet(p) ? T.poliominos[p.id].fet : '', complet(p) ? 'be' : 'info');
        pintaPassos();
        pintaQuadricula();
        pintaGaleria();
        actualitzaSeguent();
    }

    // ── Quadrícula ─────────────────────────────────────────────────────────
    function clau(x, y) {
        return x + ',' + y;
    }
    function marcades() {
        return Object.keys(S.marcades).map(function (k) {
            return k.split(',').map(Number);
        });
    }
    function pintaQuadricula() {
        var svg = $('quadricula');
        NS = svg.namespaceURI;
        svg.textContent = '';
        svg.setAttribute('viewBox', '-0.1 -0.1 ' + (MIDA + 0.2) + ' ' + (MIDA + 0.2));
        for (var y = 0; y < MIDA; y++)
            for (var x = 0; x < MIDA; x++) {
                var on = !!S.marcades[clau(x, y)];
                var g = el(
                    'rect',
                    {
                        'x': x + 0.04,
                        'y': MIDA - 1 - y + 0.04,
                        'width': 0.92,
                        'height': 0.92,
                        'rx': 0.08,
                        'class': 'casella' + (on ? ' on' : ''),
                        'role': 'checkbox',
                        'aria-checked': String(on),
                        'aria-label': 'Fila ' + (MIDA - y) + ', columna ' + (x + 1),
                        'tabindex': x === S.focus[0] && y === S.focus[1] ? '0' : '-1',
                        'data-x': x,
                        'data-y': y,
                    },
                    svg
                );
                g.addEventListener('click', commuta);
            }
    }
    function commuta(e) {
        var x = Number(e.currentTarget.getAttribute('data-x')),
            y = Number(e.currentTarget.getAttribute('data-y'));
        var k = clau(x, y);
        if (S.marcades[k]) delete S.marcades[k];
        else S.marcades[k] = true;
        S.focus = [x, y];
        S.ressalta = null;
        pintaQuadricula();
        enfoca();
        pintaGaleria();
    }
    function enfoca() {
        var c = $('quadricula').querySelector('[data-x="' + S.focus[0] + '"][data-y="' + S.focus[1] + '"]');
        if (c) c.focus();
    }
    function tecla(e) {
        var d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
        if (d) {
            e.preventDefault();
            S.focus = [
                Math.max(0, Math.min(MIDA - 1, S.focus[0] + d[0])),
                Math.max(0, Math.min(MIDA - 1, S.focus[1] + d[1])),
            ];
            pintaQuadricula();
            enfoca();
        } else if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            var c = $('quadricula').querySelector('[data-x="' + S.focus[0] + '"][data-y="' + S.focus[1] + '"]');
            if (c) c.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        }
    }

    // ── Galeria ────────────────────────────────────────────────────────────
    function dibuixa(svg, t) {
        var cel = PL.caselles(t);
        var pol = P.FORMES.poliomino(cel);
        var b = P.caixa(pol);
        var m = Math.max(b.x1 - b.x0, b.y1 - b.y0);
        svg.setAttribute('viewBox', [b.x0 - 0.3, -b.y1 - 0.3, m + 0.6, m + 0.6].join(' '));
        var g = el('g', { transform: 'scale(1,-1)' }, svg);
        cel.forEach(function (c) {
            el(
                'rect',
                {
                    'x': c[0],
                    'y': c[1],
                    'width': 1,
                    'height': 1,
                    'class': 'ratlla',
                    'vector-effect': 'non-scaling-stroke',
                },
                g
            );
        });
        el(
            'polygon',
            {
                'points': pol
                    .map(function (q) {
                        return q[0] + ',' + q[1];
                    })
                    .join(' '),
                'class': 'contorn',
                'vector-effect': 'non-scaling-stroke',
            },
            g
        );
    }
    function pintaGaleria() {
        var gal = $('galeria');
        gal.textContent = '';
        var p = S.pas,
            trobats = S.col[p.n];
        for (var i = 0; i < PL.QUANTS[p.n]; i++) {
            var li = document.createElement('li');
            li.className =
                'forat' +
                (i < trobats.length ? ' ple' : '') +
                (trobats[i] && trobats[i] === S.ressalta ? ' ressalt' : '');
            if (i < trobats.length) {
                var svg = document.createElementNS($('quadricula').namespaceURI, 'svg');
                NS = svg.namespaceURI;
                svg.setAttribute('role', 'img');
                svg.setAttribute('aria-label', 'Forma trobada');
                dibuixa(svg, trobats[i]);
                li.appendChild(svg);
            } else li.setAttribute('aria-label', 'Encara no trobada');
            gal.appendChild(li);
        }
        $('afegeix').disabled = complet(p) || !Object.keys(S.marcades).length;
        $('esborra').disabled = !Object.keys(S.marcades).length;
    }

    function afegeix() {
        var p = S.pas;
        var r = PL.avalua(marcades(), p.n, S.col[p.n]);
        var M = T.poliominos;
        if (r.estat === 'buit') return C.avis($('feedback'), M.buit, 'info');
        if (r.estat === 'mida') return C.avis($('feedback'), M.mida(p.n), 'info');
        if (r.estat === 'solt') return C.avis($('feedback'), M.solt, 'info');
        if (r.estat === 'repetit') {
            S.ressalta = r.canonica;
            pintaGaleria();
            return C.avis($('feedback'), M.repetit, 'info');
        }
        S.col[p.n].push(r.canonica);
        desaCol();
        S.marcades = {};
        S.ressalta = r.canonica;
        pintaQuadricula();
        if (complet(p)) {
            C.avis($('feedback'), M[p.id].fet, 'be');
            pintaPassos();
        } else C.avis($('feedback'), M.nou, 'be');
        pintaGaleria();
        actualitzaSeguent();
    }
    function actualitzaSeguent() {
        var i = PL.PASSOS.indexOf(S.pas);
        $('seguent').hidden = !(complet(S.pas) && PL.PASSOS[i + 1]);
    }

    function inicia() {
        carregaCol();
        $('ajuda').textContent = T.poliominos.ajuda;
        $('afegeix').textContent = T.botons.afegeix;
        $('esborra').textContent = T.botons.esborra;
        $('seguent').textContent = T.botons.seguent;
        $('quadricula').addEventListener('keydown', tecla);
        $('afegeix').addEventListener('click', afegeix);
        $('esborra').addEventListener('click', function () {
            S.marcades = {};
            S.ressalta = null;
            pintaQuadricula();
            pintaGaleria();
            C.avis($('feedback'), '');
        });
        $('seguent').addEventListener('click', function () {
            var i = PL.PASSOS.indexOf(S.pas);
            if (PL.PASSOS[i + 1]) tria(PL.PASSOS[i + 1]);
        });
        var primer = PL.PASSOS[0];
        PL.PASSOS.forEach(function (p, i) {
            if (obert(i)) primer = p;
        });
        tria(primer);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia);
    else inicia();
})();
