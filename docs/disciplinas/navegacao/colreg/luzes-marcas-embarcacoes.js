/* =====================================================
   BRIDGE TRAINER PSCPP

   RIPEAM INTERACTIVE TRAINER

   LUZES-MARCAS-EMBARCACOES.JS
   VERSÃO 1.0

   Modelos gráficos simplificados de embarcações.

   Disciplina: navegacao
   Aula: colreg

   Representações esquemáticas.
   Dimensões gráficas sem escala normativa.
===================================================== */

(function () {

    "use strict";


    // =================================================
    // 01 — MODELOS GRÁFICOS
    //
    // Coordenadas:
    // X = longitudinal
    // Y = transversal
    // Z = vertical
    //
    // X positivo = proa
    // X negativo = popa
    //
    // Blocos:
    // [xMin, xMax, yMin, yMax, zMin, zMax]
    // =================================================

    const MODELOS = {

        // =============================================
        // NAVIO MERCANTE
        // =============================================

        mercante: {

            nome: "Navio mercante",

            secoes: [

                [-100, 15],
                [-80, 23],
                [0, 25],
                [65, 21],
                [90, 12],
                [105, 0]

            ],

            alturaCasco: 23,

            blocos: [

                [-82, -28, -19, 19, 23, 45],
                [-75, -35, -17, 17, 45, 58],
                [-66, -48, -8, 8, 58, 72]

            ],

            detalhes: [],

            mastros: [

                [[60, 0, 23], [60, 0, 105]],
                [[-58, 0, 72], [-58, 0, 125]],
                [[0, 0, 23], [0, 0, 120]]

            ]

        },


        // =============================================
        // REBOCADOR
        // =============================================

        rebocador: {

            nome: "Rebocador",

            secoes: [

                [-100, 23],
                [-80, 30],
                [0, 32],
                [65, 28],
                [95, 12],
                [105, 0]

            ],

            alturaCasco: 28,

            blocos: [

                [-35, 45, -22, 22, 28, 53],
                [-25, 35, -20, 20, 53, 75],
                [-50, -35, -8, 8, 28, 66]

            ],

            detalhes: [

                [-85, -60, -15, 15, 28, 38]

            ],

            mastros: [

                [[0, 0, 75], [0, 0, 125]],
                [[60, 0, 28], [60, 0, 105]],
                [[-58, 0, 38], [-58, 0, 125]]

            ]

        },


        // =============================================
        // PESQUEIRO DE ARRASTO
        // =============================================

        pesqueiroArrasto: {

            nome: "Pesqueiro de arrasto",

            secoes: [

                [-100, 20],
                [-75, 27],
                [0, 28],
                [65, 22],
                [95, 10],
                [105, 0]

            ],

            alturaCasco: 23,

            blocos: [

                [15, 65, -19, 19, 23, 48],
                [22, 58, -16, 16, 48, 63]

            ],

            detalhes: [

                [-70, -45, -18, 18, 23, 36]

            ],

            mastros: [

                [[0, 0, 23], [0, 0, 125]],
                [[60, 0, 63], [60, 0, 105]],
                [[-58, 0, 23], [-58, 0, 125]],

                [[-85, -22, 23], [-85, -22, 72]],
                [[-85, 22, 23], [-85, 22, 72]],
                [[-85, -22, 72], [-85, 22, 72]]

            ]

        },


        // =============================================
        // PESQUEIRO SEM ARRASTO
        // =============================================

        pesqueiro: {

            nome: "Pesqueiro",

            secoes: [

                [-100, 17],
                [-75, 23],
                [0, 25],
                [65, 20],
                [95, 10],
                [105, 0]

            ],

            alturaCasco: 23,

            blocos: [

                [-65, -15, -18, 18, 23, 45],
                [-58, -22, -15, 15, 45, 60]

            ],

            detalhes: [

                [10, 45, -15, 15, 23, 32]

            ],

            mastros: [

                [[0, 0, 23], [0, 0, 125]],
                [[-58, 0, 60], [-58, 0, 125]],
                [[60, 0, 23], [60, 0, 105]],

                [[15, 0, 23], [65, 0, 70]]

            ]

        },


        // =============================================
        // LANCHA DE PRATICAGEM
        // =============================================

        praticagem: {

            nome: "Lancha de praticagem",

            secoes: [

                [-100, 16],
                [-70, 22],
                [0, 24],
                [60, 19],
                [90, 9],
                [105, 0]

            ],

            alturaCasco: 20,

            blocos: [

                [-45, 30, -18, 18, 20, 40],
                [-35, 20, -16, 16, 40, 52]

            ],

            detalhes: [],

            mastros: [

                [[0, 0, 52], [0, 0, 125]],
                [[60, 0, 20], [60, 0, 105]],
                [[-58, 0, 20], [-58, 0, 125]]

            ]

        },


        // =============================================
        // VELEIRO
        // =============================================

        veleiro: {

            nome: "Veleiro",

            secoes: [

                [-100, 8],
                [-70, 18],
                [0, 23],
                [65, 16],
                [95, 5],
                [105, 0]

            ],

            alturaCasco: 18,

            blocos: [

                [-45, 15, -13, 13, 18, 30]

            ],

            detalhes: [],

            mastros: [

                [[0, 0, 18], [0, 0, 125]],
                [[0, 0, 32], [-70, 0, 32]]

            ],

            velas: [

                [

                    [-3, 0, 118],
                    [-3, 0, 35],
                    [-70, 0, 35]

                ],

                [

                    [5, 0, 108],
                    [5, 0, 28],
                    [90, 0, 28]

                ]

            ]

        },


        // =============================================
        // EMBARCAÇÃO DE PEQUENO PORTE
        // =============================================

        pequena: {

            nome: "Embarcação de pequeno porte",

            secoes: [

                [-100, 15],
                [-70, 21],
                [0, 23],
                [65, 18],
                [95, 7],
                [105, 0]

            ],

            alturaCasco: 17,

            blocos: [

                [-35, 20, -13, 13, 17, 35]

            ],

            detalhes: [],

            mastros: [

                [[0, 0, 35], [0, 0, 125]],
                [[60, 0, 17], [60, 0, 105]]

            ]

        },


        // =============================================
        // DRAGA
        // =============================================

        draga: {

            nome: "Draga",

            secoes: [

                [-100, 23],
                [-80, 30],
                [0, 31],
                [70, 27],
                [95, 12],
                [105, 0]

            ],

            alturaCasco: 25,

            blocos: [

                [-85, -40, -22, 22, 25, 55],
                [-78, -48, -18, 18, 55, 70]

            ],

            detalhes: [

                [-15, 35, -16, 16, 25, 40],
                [35, 60, -8, 8, 25, 55]

            ],

            mastros: [

                [[0, 0, 25], [0, 0, 125]],
                [[-58, 0, 70], [-58, 0, 125]],
                [[60, 0, 25], [60, 0, 105]],

                [[35, 0, 55], [105, 0, 8]]

            ]

        },


        // =============================================
        // EMBARCAÇÃO DE APOIO
        // =============================================

        apoio: {

            nome: "Embarcação de apoio",

            secoes: [

                [-100, 22],
                [-80, 28],
                [0, 28],
                [65, 22],
                [95, 10],
                [105, 0]

            ],

            alturaCasco: 23,

            blocos: [

                [10, 70, -20, 20, 23, 50],
                [20, 60, -17, 17, 50, 65]

            ],

            detalhes: [

                [-80, -40, -15, 15, 23, 33]

            ],

            mastros: [

                [[0, 0, 23], [0, 0, 125]],
                [[60, 0, 65], [60, 0, 105]],
                [[-58, 0, 23], [-58, 0, 125]]

            ]

        },


        // =============================================
        // EMBARCAÇÃO DE VARREDURA DE MINAS
        // =============================================

        minas: {

            nome: "Embarcação de varredura de minas",

            secoes: [

                [-100, 15],
                [-75, 22],
                [0, 24],
                [65, 20],
                [95, 9],
                [105, 0]

            ],

            alturaCasco: 23,

            blocos: [

                [-30, 40, -18, 18, 23, 48],
                [-20, 30, -15, 15, 48, 65]

            ],

            detalhes: [

                [-80, -55, -16, 16, 23, 35]

            ],

            mastros: [

                [[0, 0, 65], [0, 0, 125]],
                [[60, 0, 23], [60, 0, 105]],
                [[-58, 0, 23], [-58, 0, 125]],

                [[60, -35, 85], [60, 35, 85]]

            ]

        },


        // =============================================
        // HOVERCRAFT
        // =============================================

        hovercraft: {

            nome: "Embarcação de colchão de ar",

            secoes: [

                [-100, 25],
                [-80, 35],
                [0, 35],
                [75, 30],
                [100, 20]

            ],

            alturaCasco: 18,

            blocos: [

                [-80, 80, -29, 29, 18, 33],
                [0, 65, -20, 20, 33, 52]

            ],

            detalhes: [

                [-85, -60, -28, -5, 33, 65],
                [-85, -60, 5, 28, 33, 65]

            ],

            mastros: [

                [[0, 0, 52], [0, 0, 125]],
                [[60, 0, 33], [60, 0, 105]],
                [[-58, 0, 33], [-58, 0, 125]]

            ]

        },


        // =============================================
        // WIG CRAFT
        // =============================================

        wig: {

            nome: "Wing-in-ground craft",

            secoes: [

                [-100, 5],
                [-70, 12],
                [0, 17],
                [65, 13],
                [95, 5],
                [105, 0]

            ],

            alturaCasco: 20,

            blocos: [

                [20, 75, -12, 12, 20, 37]

            ],

            detalhes: [

                [-20, 30, -65, 65, 20, 25],
                [-95, -65, -25, 25, 40, 45],
                [-90, -75, -4, 4, 20, 65]

            ],

            mastros: [

                [[0, 0, 25], [0, 0, 125]],
                [[60, 0, 37], [60, 0, 105]],
                [[-58, 0, 20], [-58, 0, 125]]

            ]

        },


        // =============================================
        // BARCAÇA / EMBARCAÇÃO REBOCADA
        // =============================================

        barcaca: {

            nome: "Barcaça",

            secoes: [

                [-100, 25],
                [-85, 30],
                [0, 30],
                [85, 30],
                [100, 25]

            ],

            alturaCasco: 20,

            blocos: [],

            detalhes: [

                [-65, 65, -23, 23, 20, 32]

            ],

            mastros: [

                [[0, 0, 32], [0, 0, 120]],
                [[60, 0, 32], [60, 0, 105]],
                [[-58, 0, 32], [-58, 0, 125]]

            ]

        }

    };


    // =================================================
    // 02 — ASSOCIAÇÃO COM OS IDs EXISTENTES
    //
    // Não modifica o banco normativo.
    // =================================================

    const ASSOCIACOES = {

        "propulsao-mecanica": "mercante",

        "propulsao-menor-12": "pequena",

        "propulsao-menor-7": "pequena",

        "colchao-ar": "hovercraft",

        "wig-craft": "wig",

        "rebocador-popa": "rebocador",

        "empurra-contrabordo": "rebocador",

        "unidade-composta": "mercante",

        "embarcacao-rebocada": "barcaca",

        "embarcacao-empurrada": "barcaca",

        "rebocada-contrabordo": "barcaca",

        "vela": "veleiro",

        "vela-lanterna-combinada": "veleiro",

        "vela-motor": "veleiro",

        "pesca-arrasto": "pesqueiroArrasto",

        "pesca-sem-arrasto": "pesqueiro",

        "sem-governo": "mercante",

        "manobra-restrita": "apoio",

        "reboque-manobra-restrita": "rebocador",

        "dragagem": "draga",

        "mergulho": "apoio",

        "varredura-minas": "minas",

        "restrita-calado": "mercante",

        "praticagem": "praticagem",

        "fundeada": "mercante",

        "encalhada": "mercante"

    };


    // =================================================
    // 03 — SELEÇÃO DO MODELO
    // =================================================

    function obterModelo(id, comprimento) {

        let chave = ASSOCIACOES[id] || "mercante";

        if (

            chave === "mercante" &&

            Number(comprimento) > 0 &&

            Number(comprimento) < 12

        ) {

            chave = "pequena";

        }

        return MODELOS[chave];

    }


    // =================================================
    // 04 — GEOMETRIA DO CASCO
    // =================================================

    function obterCasco(modelo) {

        const faces = [];

        const secoes = modelo.secoes;

        const altura = modelo.alturaCasco;


        for (

            let i = 0;

            i < secoes.length - 1;

            i++

        ) {

            const [xa, ba] = secoes[i];

            const [xb, bb] = secoes[i + 1];


            for (const lado of [-1, 1]) {

                faces.push([

                    [xa, lado * ba, altura],

                    [xb, lado * bb, altura],

                    [xb, lado * bb * 0.8, 0],

                    [xa, lado * ba * 0.8, 0]

                ]);

            }


            // Superfície do convés.

            faces.push([

                [xa, -ba, altura],

                [xb, -bb, altura],

                [xb, bb, altura],

                [xa, ba, altura]

            ]);

        }


        // Fechamento das extremidades.

        for (const secao of [

            secoes[0],

            secoes[secoes.length - 1]

        ]) {

            const [x, boca] = secao;

            faces.push([

                [x, -boca, altura],

                [x, boca, altura],

                [x, boca * 0.8, 0],

                [x, -boca * 0.8, 0]

            ]);

        }

        return faces;

    }


    // =================================================
    // 05 — GEOMETRIA DOS BLOCOS
    // =================================================

    function criarBloco(bloco) {

        const [

            x1, x2,

            y1, y2,

            z1, z2

        ] = bloco;


        return [

            [

                [x1, y1, z1],
                [x2, y1, z1],
                [x2, y1, z2],
                [x1, y1, z2]

            ],

            [

                [x1, y2, z1],
                [x2, y2, z1],
                [x2, y2, z2],
                [x1, y2, z2]

            ],

            [

                [x1, y1, z1],
                [x1, y2, z1],
                [x1, y2, z2],
                [x1, y1, z2]

            ],

            [

                [x2, y1, z1],
                [x2, y2, z1],
                [x2, y2, z2],
                [x2, y1, z2]

            ],

            [

                [x1, y1, z2],
                [x2, y1, z2],
                [x2, y2, z2],
                [x1, y2, z2]

            ]

        ];

    }


    // =================================================
    // 06 — SUPERESTRUTURA
    // =================================================

    function obterSuperestrutura(modelo) {

        return [

            ...modelo.blocos.flatMap(criarBloco),

            ...modelo.detalhes.flatMap(criarBloco),

            ...(modelo.velas || [])

        ];

    }


    // =================================================
    // 07 — MASTROS
    // =================================================

    function obterMastros(modelo) {

        return modelo.mastros || [];

    }


    // =================================================
    // 08 — INTERFACE PÚBLICA
    // =================================================

    window.COLREG_LUZES_EMBARCACOES = Object.freeze({

        versao: "1.0",

        obterModelo,

        obterCasco,

        obterSuperestrutura,

        obterMastros

    });

})();
