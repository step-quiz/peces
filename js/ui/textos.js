/**
 * ============================================================================
 * PROJECTE: peces (Step Quiz, vanilla JS)
 * FITXER: js/ui/textos.js
 * ROL: Tots els textos que veu l'alumne (en català, curts: ≤ 40 paraules,
 *      ho comprova tests/repo.test.js). Textos propis: no se'n copia cap de
 *      Mathigon ni de Polypad (decisió D2 de step-quiz-commons/docs/PECES.md).
 *      El veredicte és «Fet!» i una frase, mai punts ni comptes (D3).
 * ARQUITECTURA: Dades pures. Script clàssic amb exportació dual.
 * DEPENDÈNCIES: cap
 * ============================================================================
 */
(function (arrel, fabrica) {
    'use strict';
    var api = fabrica();
    if (typeof module === 'object' && module.exports) module.exports = api;
    else arrel.Textos = api;
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var quina = 'El triangle petit és 1/16 del quadrat gran. Quina part del quadrat gran és aquesta peça?';

    return {
        ajuda: 'Arrossega les peces. Toca una peça per girar-la 45°. Amb el teclat: Tab per triar, fletxes per moure, R per girar, F per reflectir.',

        grups: {
            T1: 'Siluetes',
            T2: 'Fraccions',
            T3: 'Quadrats',
        },

        reptes: {
            S1: {
                nom: 'Quadrat',
                enunciat: 'Torna a fer el quadrat amb les set peces.',
                fet: 'Fet! Les set peces tornen a fer el quadrat d’on surten.',
            },
            S2: {
                nom: 'Triangle',
                enunciat: 'Omple el triangle amb les set peces.',
                fet: 'Fet! És un triangle rectangle isòsceles: els dos costats iguals fan un angle recte.',
            },
            S3: {
                nom: 'Rectangle',
                enunciat: 'Omple el rectangle amb les set peces. Algunes s’han de girar 45°.',
                fet: 'Fet! És un rectangle amb un costat que fa el doble de l’altre.',
            },
            S4: {
                nom: 'Paral·lelogram',
                enunciat: 'Omple el paral·lelogram amb les set peces.',
                fet: 'Fet! Els costats oposats són paral·lels i fan el mateix.',
            },
            S5: {
                nom: 'Trapezi isòsceles',
                enunciat: 'Omple el trapezi amb les set peces. Algunes s’han de girar 45°.',
                fet: 'Fet! Dos costats paral·lels (les bases) i els altres dos iguals: un trapezi isòsceles.',
            },
            S6: {
                nom: 'Trapezi rectangle',
                enunciat: 'Omple el trapezi amb les set peces.',
                fet: 'Fet! Un dels costats que no són bases fa angle recte amb totes dues: un trapezi rectangle.',
            },
            S7: {
                nom: 'Hexàgon',
                enunciat: 'Omple l’hexàgon amb les set peces.',
                fet: 'Fet! Té sis costats i dos eixos de simetria, però no és regular: els costats no fan tots el mateix.',
            },
            S8: {
                nom: 'Barca',
                enunciat: 'Omple la barca amb les set peces.',
                fet: 'Fet! Totes les siluetes tenen la mateixa àrea: la del quadrat del principi.',
            },
            F1: {
                nom: 'El quadrat',
                enunciat: 'Cobreix la peça quadrada amb els dos triangles petits.',
                pregunta: quina,
                fet: 'Fet! El quadrat val dos triangles petits: 2/16 = 1/8 del quadrat gran.',
            },
            F2: {
                nom: 'El paral·lelogram',
                enunciat: 'Cobreix el paral·lelogram amb els dos triangles petits.',
                pregunta: quina,
                fet: 'Fet! El paral·lelogram també val dos triangles petits: 1/8 del quadrat gran.',
            },
            F3: {
                nom: 'El triangle mitjà',
                enunciat: 'Cobreix el triangle mitjà amb els dos triangles petits.',
                pregunta: quina,
                fet: 'Fet! El triangle mitjà fa 1/8, com el quadrat i el paral·lelogram, tot i que les formes són diferents.',
            },
            F4: {
                nom: 'El triangle gran',
                enunciat: 'Cobreix el triangle gran amb el triangle mitjà i els dos triangles petits.',
                pregunta: quina,
                fet: 'Fet! 1/8 + 1/16 + 1/16 = 1/4: el triangle gran és la quarta part del quadrat.',
            },
            F5: {
                nom: 'La meitat',
                enunciat: 'Omple la meitat del quadrat gran amb les cinc peces petites.',
                pregunta: 'Quina part del quadrat gran fan les cinc peces juntes?',
                fet: 'Fet! 1/8 + 1/8 + 1/8 + 1/16 + 1/16 = 1/2: les cinc peces petites fan el mateix que els dos triangles grans.',
            },
            Q1: { nom: '1 peça', fet: 'Fet! La peça quadrada ja és un quadrat.' },
            Q2: { nom: '2 peces', fet: 'Fet! Dos triangles petits fan un quadrat.' },
            Q3: { nom: '3 peces', fet: 'Fet! El triangle mitjà i els dos petits fan un quadrat de costat 2.' },
            Q4: {
                nom: '4 peces',
                fet: 'Fet! Aquest quadrat és la meitat del gran: el costat fa el mateix que la diagonal d’un quadrat de costat 2.',
            },
            Q5: {
                nom: '5 peces',
                fet: 'Fet! Cinc peces diferents fan el mateix quadrat que el de quatre: també és la meitat del gran.',
            },
            Q6: {
                nom: '6 peces',
                fet: 'Fet! No es pot: sis peces sumen 12, 14 o 15 triangles petits, i amb peces del tangram cap quadrat no té aquesta àrea.',
            },
            Q7: { nom: '7 peces', fet: 'Fet! Amb totes set, el quadrat gran del principi.' },
        },

        quadrats: {
            enunciat: function (n) {
                return n === 1
                    ? 'Fes un quadrat amb una sola peça del tangram, a la zona de muntatge.'
                    : 'Fes un quadrat amb ' + n + ' peces del tangram, a la zona de muntatge.';
            },
            sesPot: 'Sí que es pot. Prova-ho una mica més.',
        },

        fraccions: {
            noEs: 'Encara no. Compta quants triangles petits hi caben: el quadrat gran en té 16.',
            noEntenc: 'Escriu una fracció, per exemple 3/8.',
        },

        regletes: {
            ajuda: 'Arrossega les regletes a les files de sobre la barra. Cada fila s’ha d’omplir amb regletes iguals, de punta a punta.',
            llegenda: 'Llargada de cada color:',
            R1: {
                nom: 'La meitat',
                enunciat: 'Omple la fila amb dues regletes iguals que facin el mateix que la barra de 10.',
                fet: 'Fet! Dues regletes de 5 fan la de 10: la de 5 és 1/2 de la de 10.',
            },
            R2: {
                nom: 'Un terç',
                enunciat: 'Omple la fila amb regletes de 3 fins a fer la barra de 9.',
                pregunta: 'La regleta de 3, quina part és de la barra de 9?',
                fet: 'Fet! Tres regletes de 3 fan 9: la de 3 és 1/3 de la de 9.',
            },
            R3: {
                nom: 'Quarts',
                enunciat: 'Omple la fila amb quatre regletes iguals que facin la barra de 8.',
                pregunta: 'Cada una d’aquestes regletes, quina part és de la barra de 8?',
                fet: 'Fet! Quatre regletes de 2 fan 8: cada una és 1/4 de la barra.',
            },
            R4: {
                nom: 'Cinquens i desens',
                enunciat: 'Omple una fila amb regletes de 2 i la de sobre amb regletes d’1, totes dues fins a 10.',
                pregunta:
                    'Mira les dues files: 1/5 de la barra fa el mateix que quants desens? Escriu-ho com a fracció.',
                fet: 'Fet! Una regleta de 2 tapa dues d’1: 1/5 = 2/10. Són fraccions equivalents.',
            },
            R5: {
                nom: 'El mur del 12',
                enunciat:
                    'Fes el mur de la barra de 12: una fila de meitats (6), una de terços (4), una de quarts (3) i una de sisens (2).',
                pregunta: 'Mira el mur: amb sisens, quina fracció fa el mateix que 2/3?',
                fet: 'Fet! Dos terços tapen quatre sisens: 2/3 = 4/6. El mur ensenya les fraccions equivalents.',
            },
            noEs: 'Encara no. Mira al mur quantes regletes de la fila tapen el mateix tros.',
        },

        poliominos: {
            P3: {
                nom: 'Triòminos',
                enunciat:
                    'Fes tots els triòminos diferents: formes de 3 quadrets units pels costats. Si en gires o en reflecteixes un, no en tens un de nou.',
                fet: 'Fet! Només n’hi ha dos: tres quadrets en fila o en angle.',
            },
            P4: {
                nom: 'Tetròminos',
                enunciat: 'Fes tots els tetròminos diferents: formes de 4 quadrets units pels costats.',
                fet: 'Fet! Són cinc. Amb quatre quadrets ja surt una forma sense cap eix de simetria.',
            },
            P5: {
                nom: 'Pentòminos',
                enunciat: 'Fes tots els pentòminos diferents: formes de 5 quadrets units pels costats.',
                fet: 'Fet! Són dotze. Se solen anomenar amb lletres: F, I, L, N, P, T, U, V, W, X, Y i Z.',
            },
            mida: function (n) {
                return 'Ha de tenir ' + n + ' quadrets.';
            },
            solt: 'Els quadrets s’han de tocar per un costat, no només per un vèrtex.',
            repetit: 'Aquest ja el tens (potser girat o reflectit).',
            nou: 'Nou! Ja és a la col·lecció.',
            buit: 'Toca quadrets de la quadrícula per fer una forma.',
            ajuda: 'Toca un quadret per marcar-lo o desmarcar-lo. Amb el teclat: fletxes i Enter.',
        },

        taula: {
            ajuda: 'Una taula per jugar i preparar la classe, sense reptes. Es desa en aquest navegador.',
            buida: 'Torna-hi a clicar per treure-ho tot.',
            obert: 'Taula oberta.',
            noEsTaula: 'Aquest fitxer no és una taula de peces.',
            ple: 'No hi cap res més: treu alguna peça.',
            triaPeca: 'Primer toca una peça.',
        },

        botons: {
            desfes: 'Desfés',
            refes: 'Refés',
            reflecteix: 'Reflecteix',
            gira: 'Gira',
            reinicia: 'Torna a començar',
            noPot: 'No es pot fer',
            comprova: 'Comprova',
            seguent: 'Repte següent',
            afegeix: 'Afegeix a la col·lecció',
            esborra: 'Esborra els quadrets',
        },
    };
});
