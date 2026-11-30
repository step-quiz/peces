/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/ui/comu.js
 * ROL: El que comparteixen les pàgines: desar i llegir de localStorage (sempre
 *      amb try/catch i validant el que es llegeix) i el bloc de missatges.
 *   Claus: peces:v1:fets (reptes fets), peces:v1:tangram (posició de les peces
 *   de cada repte), peces:v1:poliominos (col·leccions), peces:v1:taula (taula
 *   lliure), peces:v1:gest (la mà que ensenya el gest, una vegada) i
 *   peces:v1:actual (el darrer repte del tangram obert), peces:v1:regletes (posició
 *   de les regletes de cada repte), peces:v1:actualregletes (el darrer repte de regletes),
 *   peces:v1:algebra (posició lògica de les fitxes de cada repte), peces:v1:x (la x
 *   triada), peces:v1:actualalgebra (el darrer repte de fitxes) i peces:v1:convexos
 *   (els polígons convexos del tangram trobats, índexs 0–12).
 * ARQUITECTURA: Script clàssic (window.Comu).
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel) {
    'use strict';
    var CLAU = {
        fets: 'peces:v1:fets',
        tangram: 'peces:v1:tangram',
        poliominos: 'peces:v1:poliominos',
        taula: 'peces:v1:taula',
        gest: 'peces:v1:gest',
        actual: 'peces:v1:actual',
        regletes: 'peces:v1:regletes',
        actualregletes: 'peces:v1:actualregletes',
        algebra: 'peces:v1:algebra',
        x: 'peces:v1:x',
        actualalgebra: 'peces:v1:actualalgebra',
        convexos: 'peces:v1:convexos',
    };
    function llegeix(clau) {
        try {
            var t = arrel.localStorage.getItem(clau);
            return t === null ? null : JSON.parse(t);
        } catch (e) {
            return null;
        }
    }
    function escriu(clau, valor) {
        try {
            arrel.localStorage.setItem(clau, JSON.stringify(valor));
        } catch (e) {
            /* sense localStorage (navegació privada, ple…): no es desa */
        }
    }
    /** Els reptes fets, només els ids que existeixen (valids: funció id → bool). */
    function fets(valid) {
        var f = llegeix(CLAU.fets);
        if (!Array.isArray(f)) return [];
        return f.filter(function (id, i) {
            return typeof id === 'string' && valid(id) && f.indexOf(id) === i;
        });
    }
    function marcaFet(id) {
        var f = llegeix(CLAU.fets);
        f = Array.isArray(f) ? f : [];
        if (f.indexOf(id) < 0) f.push(id);
        escriu(CLAU.fets, f);
    }
    function objecte(clau) {
        var o = llegeix(clau);
        return o && typeof o === 'object' && !Array.isArray(o) ? o : {};
    }
    function avis(el, text, tipus) {
        el.textContent = text || '';
        el.className = 'feedback' + (text ? ' ' + (tipus || 'info') : '');
    }
    arrel.Comu = {
        CLAU: CLAU,
        llegeix: llegeix,
        escriu: escriu,
        fets: fets,
        marcaFet: marcaFet,
        objecte: objecte,
        avis: avis,
    };
})(typeof self !== 'undefined' ? self : this);
