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

    return {
        ajuda: 'Arrossega les peces. Toca una peça per girar-la 45°. Amb el teclat: Tab per triar, fletxes per moure, R per girar, F per reflectir.',

        grups: {
            T1: 'Siluetes',
            T2: 'Fraccions',
            T3: 'Quadrats',
            T4: 'Convexos',
        },

        reptes: {
            S1: {
                nom: 'Quadrat',
                enunciat: 'Torna a fer el quadrat amb les set peces.',
                fet: 'Fet! Les set peces tornen a fer el quadrat.',
            },
            S2: {
                nom: 'Triangle',
                enunciat: 'Omple el triangle amb les set peces.',
                fet: 'Fet! Has omplert el triangle. És un triangle rectangle i isòsceles.',
            },
            S3: {
                nom: 'Rectangle',
                enunciat: 'Omple el rectangle amb les set peces. Algunes d’elles s’han de girar 45°.',
                fet: 'Fet! Has omplert el rectangle.',
            },
            S4: {
                nom: 'Paral·lelogram',
                enunciat: 'Omple el paral·lelogram amb les set peces.',
                fet: 'Fet! Els costats oposats són paral·lels i mesuren el mateix, per tant, és un paral·lelogram.',
            },
            S5: {
                nom: 'Trapezi isòsceles',
                enunciat: 'Omple el trapezi amb les set peces. Algunes d’elles s’han de girar 45°.',
                fet: 'Fet! Has omplert un trapezi que és isòsceles.',
            },
            S6: {
                nom: 'Trapezi rectangle',
                enunciat: 'Omple el trapezi amb les set peces.',
                fet: 'Fet! Has omplert un trapezi (és trapezi rectangle).',
            },
            S7: {
                nom: 'Hexàgon',
                enunciat: 'Omple l’hexàgon amb les set peces.',
                fet: 'Fet! Has omplert un hexàgon perquè té sis costats, però fixa’t que els costats no són tots iguals.',
            },
            S8: {
                nom: 'Barca',
                enunciat: 'Omple la barca amb les set peces.',
                fet: 'Fet! Ja tenim la barca. Curiositat: la seva àrea és la mateixa que la del quadrat.',
            },
            F1: {
                nom: 'El quadrat',
                enunciat: 'Cobreix la peça quadrada amb els dos triangles petits.',
                pregunta: 'Quina fracció del quadrat gran has cobert?',
                fet: 'Fet! Has cobert 1/8 part del quadrat gran.',
            },
            F2: {
                nom: 'El paral·lelogram',
                enunciat: 'Cobreix el paral·lelogram amb els dos triangles petits.',
                pregunta: 'Quina fracció del quadrat gran has cobert?',
                fet: 'Fet! Has cobert 1/8 part del quadrat gran, com amb la peça quadrada.',
            },
            F3: {
                nom: 'El triangle mitjà',
                enunciat: 'Cobreix el triangle mitjà amb els dos triangles petits.',
                pregunta: 'Quina fracció del quadrat gran has cobert?',
                fet: 'Fet! Has cobert 1/8 part del quadrat gran. Fixa’t que el triangle mitjà, el quadrat i el paral·lelogram tenen la mateixa àrea.',
            },
            F4: {
                nom: 'El triangle gran',
                enunciat: 'Cobreix el triangle gran amb el triangle mitjà i els dos triangles petits.',
                pregunta: 'Quina fracció del quadrat gran has cobert?',
                fet: 'Fet! Has cobert 1/4 part del quadrat gran, perquè si sumem les àrees: 1/8 + 1/16 + 1/16 = 1/4.',
            },
            F5: {
                nom: 'La meitat',
                enunciat: 'Omple la meitat del quadrat gran amb les cinc peces petites.',
                pregunta: 'Quina fracció del quadrat gran has cobert?',
                fet: 'Fet! Has cobert la meitat del quadrat gran. Curiositat: les cinc peces petites ocupen el mateix que els dos triangles grans.',
            },
            Q1: { nom: '1 peça', fet: 'Fet! Has fet un quadrat amb la peça quadrada: era molt senzill...' },
            Q2: {
                nom: '2 peces',
                fet: 'Fet! Has fet un quadrat amb els dos triangles petits. Són triangles rectangles.',
            },
            Q3: {
                nom: '3 peces',
                fet: 'Fet! Has fet un quadrat de costat 2 amb el triangle mitjà i els dos triangles petits.',
            },
            Q4: {
                nom: '4 peces',
                fet: 'Fet! Has fet un quadrat amb quatre peces. Fixa’t que la seva àrea és la meitat que la del quadrat gran.',
            },
            Q5: {
                nom: '5 peces',
                fet: 'Fet! Has fet un quadrat amb cinc peces.',
            },
            Q6: {
                nom: '6 peces',
                fet: 'Atenció: no es pot fer amb sis peces, perquè mai podrem aconseguir obtenir la mateixa àrea del quadrat, amb sis peces.',
            },
            K1: {
                nom: 'Els 13 convexos',
                enunciat:
                    'Amb les set peces es poden fer exactament 13 polígons convexos diferents. Fes-ne un a la zona de muntatge i afegeix-lo a la col·lecció.',
                fet: 'Fet! Ja tens construïts els 13 polígons convexos. Com a curiositat, l’any 1942 es va demostrar que no n’hi ha cap més possible polígon convex d’aquest tipus.',
            },
            Q7: { nom: '7 peces', fet: 'Fet! Amb les set peces tornes a tenir el quadrat gran.' },
        },

        quadrats: {
            enunciat: function (n) {
                return {
                    1: 'Fes un quadrat amb una sola peça del tangram a la zona de muntatge.',
                    2: 'Fes un quadrat amb 2 peces del tangram a la zona de muntatge.',
                    3: 'Fes un quadrat amb 3 peces del tangram a la zona de muntatge.',
                    4: 'Fes un quadrat amb 4 peces del tangram a la zona de muntatge.',
                    5: 'Fes un quadrat amb 5 peces del tangram a la zona de muntatge.',
                    6: 'Fes un quadrat amb 6 peces del tangram a la zona de muntatge.',
                    7: 'Fes un quadrat amb 7 peces del tangram a la zona de muntatge.',
                }[n];
            },
            sesPot: 'Sí que es pot fer. Prova-ho una mica més.',
        },

        convexos: {
            col: 'Col·lecció',
            no: 'Encara no. Has de fer un polígon convex, amb les set peces i sense que hi hagi forats ni solapaments.',
            repetit: 'Aquest polígon ja l’has construït prèviament (potser està girat o reflectit, però ja hi és).',
            nou: 'Polígon convex nou! L’afegim a la col·lecció.',
        },

        fraccions: {
            noEs: 'Encara no. Compta quants triangles petits caben a la peça. El quadrat gran en té 16.',
            noEntenc: 'Escriu una fracció, per exemple 3/8.',
        },

        algebra: {
            ajuda: 'Arrossega les fitxes i toca una fitxa x per girar-la. La x no és cap nombre concret: canvia-la amb el control i mira si la forma aguanta.',
            grups: { A1: 'Multiplica i factoritza', A3: 'Quadrats' },
            controlX: 'Llargada de x',
            llegenda: 'x² és un quadrat de costat x, x és un rectangle de x per 1, i 1 és un quadradet.',
            nopot: 'No l’entenc. Escriu, per exemple, x^2+5x+6 o (x+2)(x+3).',
            no: 'Encara no. Compta quantes fitxes de cada tipus té el teu rectangle.',
            formaM: 'És el mateix polinomi, però escriu-lo desenvolupat, sense parèntesis.',
            formaF: 'És el mateix polinomi, però escriu-lo com a producte, amb parèntesis.',
            AM1: {
                nom: '(x + 1)(x + 2)',
                enunciat: 'Omple el marc amb fitxes. Els costats mesuren x + 1 i x + 2.',
                pregunta: 'Quin polinomi formen les fitxes? Escriu-lo desenvolupat.',
                fet: 'Fet! Has trobat que (x + 1)(x + 2) = x² + 3x + 2. Fixa’t que cada tros d’un costat es multiplica per cada tros de l’altre.',
            },
            AM2: {
                nom: '(x + 2)(x + 3)',
                enunciat: 'Omple el marc amb fitxes. Els costats mesuren x + 2 i x + 3. Al magatzem en sobren algunes.',
                pregunta: 'Quin polinomi formen les fitxes? Escriu-lo desenvolupat.',
                fet: 'Fet! Has trobat que (x + 2)(x + 3) = x² + 5x + 6. Les x sumen 2x + 3x = 5x, i les unitats fan 2 · 3 = 6.',
            },
            AM3: {
                nom: '(2x + 1)(x + 3)',
                enunciat: 'Omple el marc amb fitxes. Els costats mesuren 2x + 1 i x + 3.',
                pregunta: 'Quin polinomi formen les fitxes? Escriu-lo desenvolupat.',
                fet: 'Fet! Has trobat que (2x + 1)(x + 3) = 2x² + 7x + 3. Hi ha dues x² perquè un costat té dues x.',
            },
            AF1: {
                nom: 'x² + 4x + 3',
                enunciat: 'Fes un rectangle amb totes aquestes fitxes: una x², quatre x i tres 1.',
                pregunta: 'Quant mesuren els costats? Escriu el polinomi com a producte.',
                fet: 'Fet! Has trobat que x² + 4x + 3 = (x + 1)(x + 3). Fixa’t que 1 + 3 = 4 i 1 · 3 = 3.',
            },
            AF2: {
                nom: 'x² + 5x + 6',
                enunciat: 'Fes un rectangle amb totes aquestes fitxes: una x², cinc x i sis 1.',
                pregunta: 'Quant mesuren els costats? Escriu el polinomi com a producte.',
                fet: 'Fet! Has trobat que x² + 5x + 6 = (x + 2)(x + 3). Els nombres 2 i 3 sumen 5 i, multiplicats, fan 6.',
            },
            AF3: {
                nom: 'x² + 6x + 8',
                enunciat: 'Fes un rectangle amb totes aquestes fitxes: una x², sis x i vuit 1.',
                pregunta: 'Quant mesuren els costats? Escriu el polinomi com a producte.',
                fet: 'Fet! Has trobat que x² + 6x + 8 = (x + 2)(x + 4).',
            },
            AC1: {
                nom: '(x + 1)²',
                enunciat: 'Fes un quadrat amb totes aquestes fitxes: una x², dues x i un 1.',
                pregunta: 'Quant mesura el costat? Escriu l’àrea com el quadrat del costat.',
                fet: 'Fet! Has trobat que (x + 1)² = x² + 2x + 1. Fixa’t que no és x² + 1, perquè hi ha dues x.',
            },
            AC2: {
                nom: 'x² + 4x + ?',
                enunciat: 'Fes un quadrat amb la x² i les quatre x. Hi has d’afegir les unitats que calguin.',
                pregunta: 'Quant mesura el costat del quadrat? Escriu l’àrea com el quadrat del costat.',
                fet: 'Fet! Has completat el quadrat, per tant, x² + 4x + 4 = (x + 2)².',
            },
            AC3: {
                nom: 'x² + 6x + ?',
                enunciat: 'Fes un quadrat amb la x² i les sis x. Hi has d’afegir les unitats que calguin.',
                pregunta: 'Quant mesura el costat del quadrat? Escriu l’àrea com el quadrat del costat.',
                fet: 'Fet! Has completat el quadrat, per tant, x² + 6x + 9 = (x + 3)². La meitat de 6 és 3, i a la cantonada hi caben 3² = 9 unitats.',
            },
        },

        regletes: {
            ajuda: 'Arrossega les regletes a les files de sobre la barra. Cada fila s’ha d’omplir de punta a punta amb regletes iguals.',
            llegenda: 'Llargada de cada color:',
            R1: {
                nom: 'La meitat',
                enunciat: 'Omple la fila amb dues regletes iguals. Han de fer el mateix que la barra de 10.',
                fet: 'Fet! Has fet la barra de 10 amb dues regletes de 5.',
            },
            R2: {
                nom: 'Un terç',
                enunciat: 'Omple la fila amb regletes de 3 fins a fer la barra de 9.',
                pregunta: 'Quina fracció de la barra de 9 és la regleta de 3?',
                fet: 'Fet! Has fet la barra de 9 amb tres regletes de 3.',
            },
            R3: {
                nom: 'Quarts',
                enunciat: 'Omple la fila amb quatre regletes iguals que facin la barra de 8.',
                pregunta: 'Quina fracció de la barra de 8 és cada regleta?',
                fet: 'Fet! Has fet la barra de 8 amb quatre regletes de 2.',
            },
            R4: {
                nom: 'Cinquens i desens',
                enunciat:
                    'Omple una fila amb regletes de 2 i la fila de sobre amb regletes d’1. Totes dues han d’arribar fins a 10.',
                pregunta: 'Mira les dues files. Quants desens fan el mateix que 1/5? Escriu-ho com a fracció.',
                fet: 'Fet! Una regleta de 2 tapa dues regletes d’1. Per tant, 1/5 = 2/10. Són fraccions equivalents.',
            },
            R5: {
                nom: 'El mur del 12',
                enunciat:
                    'Fes el mur de la barra de 12 amb una fila de meitats (6), una de terços (4), una de quarts (3) i una de sisens (2).',
                pregunta: 'Mira el mur. Quants sisens fan el mateix que 2/3? Escriu-ho com a fracció.',
                fet: 'Fet! Has fet el mur del 12. Fixa’t que dos terços tapen quatre sisens, per tant, 2/3 = 4/6.',
            },
            noEs: 'Encara no. Mira al mur quantes regletes de la fila tapen el mateix tros.',
        },

        poliominos: {
            P3: {
                nom: 'Triòminos',
                enunciat:
                    'Fes tots els triòminos diferents. Un triòmino són 3 quadrets units pels costats. Si en gires o en reflecteixes un, no en tens un de nou.',
                fet: 'Fet! Ja tens tots els triòminos, perquè només n’hi ha dos.',
            },
            P4: {
                nom: 'Tetròminos',
                enunciat: 'Fes tots els tetròminos diferents. Un tetròmino són 4 quadrets units pels costats.',
                fet: 'Fet! Ja tens els cinc tetròminos.',
            },
            P5: {
                nom: 'Pentòminos',
                enunciat: 'Fes tots els pentòminos diferents. Un pentòmino són 5 quadrets units pels costats.',
                fet: 'Fet! Ja tens els dotze pentòminos. Curiositat: hi ha un acord mundial i cada un s’anomena amb una lletra: {F, I, L, N, P, T, U, V, W, X, Y i Z}.',
            },
            mida: function (n) {
                return 'Ha de tenir ' + n + ' quadrets.';
            },
            solt: 'Els quadrets s’han de tocar per un costat. Si només es toquen per un vèrtex, no val.',
            repetit: 'Aquesta forma ja l’has construïda (potser està girada o reflectida, però ja hi és).',
            nou: 'Nova forma! L’afegim a la col·lecció.',
            buit: 'Toca quadrets de la quadrícula per fer una forma.',
            ajuda: 'Toca un quadret per marcar-lo o desmarcar-lo. Amb el teclat: fletxes i Enter.',
        },

        taula: {
            ajuda: 'Aquesta taula és per jugar i preparar la classe, sense reptes. Es desa en aquest navegador.',
            buida: 'Torna-hi a clicar per treure-ho tot.',
            obert: 'Taula oberta.',
            noEsTaula: 'Aquest fitxer no és una taula de peces.',
            ple: 'No hi cap res més. Treu alguna peça.',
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
