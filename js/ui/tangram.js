/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/ui/tangram.js
 * ROL: El controlador de tangram.html: els tres grups de reptes (siluetes,
 *      fraccions, quadrats, convexos), el taulell de peces, la pregunta de
 *      fracció, el botó «No es pot fer» dels quadrats, la col·lecció dels 13
 *      polígons convexos (peces:v1:convexos) i el veredicte.
 *   La posició de les peces de cada repte es desa (peces:v1:tangram) i es
 *   torna a posar si quadra amb les peces del repte.
 * ARQUITECTURA: Script clàssic. Fa servir Peces, PecesSVG, Gest, Tangram,
 *      Textos i Comu (carregats abans a tangram.html).
 * DEPENDÈNCIES: js/motor/peces.js, js/ui/peces-svg.js, js/ui/gest.js,
 *      js/motor/tangram.js, js/ui/textos.js, js/ui/comu.js
 * ============================================================================
 */
(function () {
    'use strict';
    var P = window.Peces,
        TG = window.Tangram,
        T = window.Textos,
        C = window.Comu;
    var $ = function (id) {
        return document.getElementById(id);
    };

    var S = {
        fets: C.fets(function (id) {
            return !!TG.troba(id);
        }),
        repte: null,
        prep: null,
        taulell: null,
        darrera: null,
        resposta: {},
        estat: '',
    };

    function nomRepte(r) {
        return T.reptes[r.id].nom;
    }

    // ── Llista de reptes ───────────────────────────────────────────────────
    function pintaReptes() {
        var nav = $('reptes');
        nav.textContent = '';
        ['T1', 'T2', 'T3', 'T4'].forEach(function (g) {
            var fila = document.createElement('div');
            fila.className = 'grup';
            var h = document.createElement('span');
            h.className = 'grup-nom';
            h.textContent = T.grups[g];
            fila.appendChild(h);
            TG.delGrup(g).forEach(function (r, i) {
                var b = document.createElement('button');
                b.type = 'button';
                var fet = S.fets.indexOf(r.id) >= 0;
                b.className = 'repte' + (r === S.repte ? ' actual' : '') + (fet ? ' fet' : '');
                b.disabled = !TG.obert(r.id, S.fets);
                b.textContent = i + 1 + (fet ? ' ✓' : '');
                b.title = nomRepte(r);
                b.setAttribute('aria-label', T.grups[g] + ' ' + (i + 1) + ': ' + nomRepte(r) + (fet ? ' (fet)' : ''));
                if (r === S.repte) b.setAttribute('aria-current', 'step');
                b.addEventListener('click', function () {
                    carrega(r.id);
                });
                fila.appendChild(b);
            });
            nav.appendChild(fila);
        });
    }

    // ── Taulell ────────────────────────────────────────────────────────────
    function pecesDesades(r, prep) {
        var o = C.objecte(C.CLAU.tangram)[r.id];
        if (typeof o !== 'string') return null;
        var l = P.llegeix(o);
        if (l.error || l.descartades.length || l.peces.length !== prep.peces.length) return null;
        var ids = prep.peces
            .map(function (p) {
                return p.id;
            })
            .sort()
            .join();
        if (
            l.peces
                .map(function (p) {
                    return p.id;
                })
                .sort()
                .join() !== ids
        )
            return null;
        return l.peces;
    }
    function desaPeces(peces) {
        var o = C.objecte(C.CLAU.tangram);
        o[S.repte.id] = P.serialitza(peces);
        C.escriu(C.CLAU.tangram, o);
    }

    function fons(g, el) {
        var z = S.prep.zona;
        el(
            'rect',
            {
                'class': 'zona',
                'x': z.x0 + 0.1,
                'y': z.y0 + 0.1,
                'width': z.x1 - z.x0 - 0.2,
                'height': z.y1 - z.y0 - 0.2,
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

    function carrega(id) {
        var r = TG.troba(id);
        if (!r || !TG.obert(id, S.fets)) r = TG.LLISTA[0];
        S.repte = r;
        S.prep = TG.prepara(r);
        S.estat = '';
        if (S.taulell) S.taulell.destrueix();
        $('taulell').textContent = '';
        S.taulell = window.PecesSVG.munta($('taulell'), {
            caixa: S.prep.caixa,
            xarxa: S.prep.xarxa,
            gir: 45,
            mirall: true,
            tol: 0.35,
            ancoratges: S.prep.ancoratges,
            peces: pecesDesades(r, S.prep) || S.prep.peces,
            fons: fons,
            marcaSolapaments: true,
            etiqueta: function (p) {
                return p.nom ? p.nom.charAt(0).toUpperCase() + p.nom.slice(1) : 'Peça';
            },
            quanCanvia: function (peces) {
                desaPeces(peces);
                comprova(peces, false);
            },
        });
        C.escriu(C.CLAU.actual, r.id);
        if (S.fets.indexOf(r.id) >= 0) S.resposta[r.id] = true;
        $('titol-repte').textContent = T.grups[r.grup] + ' · ' + nomRepte(r);
        $('enunciat').textContent = r.grup === 'T3' ? T.quadrats.enunciat(r.n) : T.reptes[r.id].enunciat;
        $('no-pot').hidden = r.grup !== 'T3';
        $('col').hidden = r.grup !== 'T4';
        if (r.grup === 'T4') pintaGaleria(-1);
        $('pregunta').hidden = true;
        $('pregunta-text').textContent = T.reptes[r.id].pregunta || '';
        $('resposta').value = '';
        C.avis($('feedback'), '');
        pintaReptes();
        comprova(S.taulell.peces(), true);
        gest();
    }

    function gest() {
        if (!window.Gest || !S.taulell) return;
        var p = S.taulell.peces()[0];
        var z = S.prep.zona;
        window.Gest.mostra($('taulell'), {
            de: P.centre(P.vertexs(p)),
            a: [(z.x0 + z.x1) / 2, (z.y0 + z.y1) / 2],
            pare: S.taulell.grups.sobre,
            radi: 0.4,
            clau: C.CLAU.gest,
        });
    }

    // ── Veredicte ──────────────────────────────────────────────────────────
    function fet() {
        var r = S.repte;
        S.estat = 'fet';
        if (S.fets.indexOf(r.id) < 0) {
            S.fets.push(r.id);
            C.marcaFet(r.id);
            pintaReptes();
        }
        C.avis($('feedback'), T.reptes[r.id].fet, 'be');
        var g = TG.delGrup(r.grup);
        var seg = g[g.indexOf(r) + 1];
        $('seguent').hidden = !seg;
    }
    function noFet() {
        if (S.estat === 'fet') C.avis($('feedback'), '');
        S.estat = '';
        var g = TG.delGrup(S.repte.grup);
        var seg = g[g.indexOf(S.repte) + 1];
        $('seguent').hidden = !(seg && TG.obert(seg.id, S.fets));
    }

    function comprova(peces, inici) {
        var r = S.repte;
        var dins = TG.aLaZona(peces, S.prep.zona);
        if (r.grup === 'T1') {
            if (TG.omple(dins, S.prep.objectiu)) fet();
            else noFet();
        } else if (r.grup === 'T2') {
            var ple = TG.omple(dins, S.prep.objectiu);
            $('pregunta').hidden = !ple;
            if (ple && S.resposta[r.id]) fet();
            else {
                noFet();
                if (ple && !inici && $('feedback').classList.contains('be') === false) $('resposta').focus();
            }
        } else if (r.grup === 'T3') {
            if (r.possible && dins.length === r.n && TG.quadrat(dins)) fet();
            else if (!(S.estat === 'fet' && !r.possible)) noFet();
        } else if (r.grup === 'T4') {
            if (convexos().length === TG.CONVEXOS.length) fet();
            else noFet();
        }
        $('desfes').disabled = !S.taulell.potDesfer();
        $('refes').disabled = !S.taulell.potRefer();
    }

    function respon() {
        var r = S.repte;
        var f = TG.fraccio($('resposta').value);
        if (!f) {
            C.avis($('feedback'), T.fraccions.noEntenc, 'info');
            return;
        }
        if (TG.iguals(f, r.resposta)) {
            S.resposta[r.id] = true;
            comprova(S.taulell.peces(), false);
        } else C.avis($('feedback'), T.fraccions.noEs, 'info');
    }

    // ── T4 · Col·lecció dels convexos ─────────────────────────────────────
    function convexos() {
        var l = C.llegeix(C.CLAU.convexos);
        if (!Array.isArray(l)) return [];
        return l.filter(function (k, i) {
            return Number.isInteger(k) && k >= 0 && k < TG.CONVEXOS.length && l.indexOf(k) === i;
        });
    }
    function pintaGaleria(ressalta) {
        var gal = $('galeria');
        gal.textContent = '';
        var trobats = convexos();
        for (var i = 0; i < TG.CONVEXOS.length; i++) {
            var li = document.createElement('li');
            var k = trobats[i];
            li.className =
                'forat' + (k !== undefined ? ' ple' : '') + (k !== undefined && k === ressalta ? ' ressalt' : '');
            if (k !== undefined) {
                var svg = document.createElementNS($('taulell').namespaceURI, 'svg');
                svg.setAttribute('role', 'img');
                svg.setAttribute('aria-label', 'Polígon trobat');
                var pol = TG.CONVEXOS[k];
                var b = P.caixa(pol);
                var m = Math.max(b.x1 - b.x0, b.y1 - b.y0);
                svg.setAttribute('viewBox', [b.x0 - 0.5, -b.y1 - 0.5, m + 1, m + 1].join(' '));
                var g = document.createElementNS(svg.namespaceURI, 'polygon');
                g.setAttribute(
                    'points',
                    pol
                        .map(function (q) {
                            return q[0] + ',' + -q[1];
                        })
                        .join(' ')
                );
                g.setAttribute('class', 'contorn-ple');
                g.setAttribute('vector-effect', 'non-scaling-stroke');
                svg.appendChild(g);
                li.appendChild(svg);
            } else li.setAttribute('aria-label', 'Encara no trobat');
            gal.appendChild(li);
        }
    }
    function afegeixConvex() {
        var dins = TG.aLaZona(S.taulell.peces(), S.prep.zona);
        var k = TG.convex(dins);
        if (k < 0) return C.avis($('feedback'), T.convexos.no, 'info');
        var l = convexos();
        if (l.indexOf(k) >= 0) {
            pintaGaleria(k);
            return C.avis($('feedback'), T.convexos.repetit, 'info');
        }
        l.push(k);
        C.escriu(C.CLAU.convexos, l);
        pintaGaleria(k);
        if (l.length === TG.CONVEXOS.length) comprova(S.taulell.peces(), false);
        else C.avis($('feedback'), T.convexos.nou, 'be');
    }

    function noEsPot() {
        var r = S.repte;
        if (r.possible) C.avis($('feedback'), T.quadrats.sesPot, 'info');
        else fet();
    }

    function inicia() {
        $('ajuda').textContent = T.ajuda;
        $('desfes').textContent = T.botons.desfes;
        $('refes').textContent = T.botons.refes;
        $('reflecteix').textContent = T.botons.reflecteix;
        $('reinicia').textContent = T.botons.reinicia;
        $('no-pot').textContent = T.botons.noPot;
        $('comprova').textContent = T.botons.comprova;
        $('seguent').textContent = T.botons.seguent;
        $('desfes').addEventListener('click', function () {
            S.taulell.desfes();
        });
        $('refes').addEventListener('click', function () {
            S.taulell.refes();
        });
        $('taulell').addEventListener('focusin', function (e) {
            var id = e.target.getAttribute && e.target.getAttribute('data-id');
            if (id) S.darrera = id;
        });
        $('reflecteix').addEventListener('click', function () {
            if (S.darrera) S.taulell.reflecteix(S.darrera);
        });
        $('reinicia').addEventListener('click', function () {
            S.taulell.posa(S.prep.peces, { anima: true, causa: 'reinicia' });
        });
        $('no-pot').addEventListener('click', noEsPot);
        $('afegeix-convex').textContent = T.botons.afegeix;
        $('titol-col').textContent = T.convexos.col;
        $('afegeix-convex').addEventListener('click', afegeixConvex);
        $('form-pregunta').addEventListener('submit', function (e) {
            e.preventDefault();
            respon();
        });
        $('seguent').addEventListener('click', function () {
            var g = TG.delGrup(S.repte.grup);
            var seg = g[g.indexOf(S.repte) + 1];
            if (seg) carrega(seg.id);
        });
        var actual = C.llegeix(C.CLAU.actual);
        carrega(typeof actual === 'string' ? actual : 'S1');
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', inicia);
    else inicia();
})();
