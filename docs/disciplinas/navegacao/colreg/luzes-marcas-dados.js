

/* =====================================================
   BRIDGE TRAINER PSCPP

   RIPEAM INTERACTIVE TRAINER

   MÓDULO 02 — LUZES E MARCAS

   LUZES-MARCAS-DADOS.JS
   VERSÃO 1.0

   Banco de dados normativos e geométricos.

   Referência principal:
   COLREG — Consolidated Edition, 2018
   Parte C — Regras 20 a 31.

   Disciplina: navegacao
   Aula: colreg

   Arquivo independente da Biblioteca Normativa.
===================================================== */


(function () {

    "use strict";


    // =================================================
    // 01 — IDENTIFICAÇÃO
    // =================================================

    const METADADOS = {

        versao: "1.0",

        disciplina: "navegacao",

        aula: "colreg",

        modulo: "luzes-marcas",

        referencia:
            "COLREG — Consolidated Edition, 2018",

        conteudoProgramatico: [
            "39.1.3",
            "39.1.6",
            "39.1.7",
            "39.2.1"
        ],

        unidadeDistancia: "milha náutica",

        unidadeComprimento: "metro",

        unidadeAngular: "grau"

    };


    // =================================================
    // 02 — CONVENÇÃO ANGULAR
    //
    // Ângulo do observador em relação à proa
    // da embarcação observada.
    //
    // 000° — Proa
    // 090° — Través de boreste
    // 180° — Popa
    // 270° — Través de bombordo
    //
    // Crescimento angular no sentido horário.
    // =================================================

    const CONVENCAO_ANGULAR = {

        proa: 0,

        boreste: 90,

        popa: 180,

        bombordo: 270,

        limiteBoreste: 112.5,

        limiteBombordo: 247.5,

        circuloCompleto: 360,

        sentido: "horario",

        referencia: "proa-embarcacao-observada"

    };


    // =================================================
    // 03 — CORES DAS LUZES
    //
    // Valores destinados à representação visual.
    // Não constituem especificações fotométricas.
    // =================================================

    const CORES = {

        branca: {

            nomePt: "Branca",

            nomeEn: "White",

            cor: "#FFFFFF",

            brilho: "#E2E8F0"

        },

        vermelha: {

            nomePt: "Vermelha",

            nomeEn: "Red",

            cor: "#FF3030",

            brilho: "#FF6464"

        },

        verde: {

            nomePt: "Verde",

            nomeEn: "Green",

            cor: "#00E676",

            brilho: "#69F0AE"

        },

        amarela: {

            nomePt: "Amarela",

            nomeEn: "Yellow",

            cor: "#FFD600",

            brilho: "#FFEA70"

        }

    };


    // =================================================
    // 04 — TIPOS DE LUZES
    //
    // COLREG — REGRA 21
    //
    // Os intervalos representam setores
    // geométricos nominais.
    //
    // O motor deverá tratar separadamente
    // os limites e tolerâncias do Anexo I.
    // =================================================

    const TIPOS_LUZES = {

        mastro: {

            id: "mastro",

            nomePt: "Luz de mastro",

            nomeEn: "Masthead light",

            cor: "branca",

            abertura: 225,

            setores: [
                [0, 112.5],
                [247.5, 360]
            ],

            circular: false,

            intermitente: false,

            categoriaAlcance: "mastro",

            referencia: "Regra 21(a)"

        },


        boreste: {

            id: "boreste",

            nomePt: "Luz de boreste",

            nomeEn: "Starboard sidelight",

            cor: "verde",

            abertura: 112.5,

            setores: [
                [0, 112.5]
            ],

            circular: false,

            intermitente: false,

            categoriaAlcance: "bordo",

            referencia: "Regra 21(b)"

        },


        bombordo: {

            id: "bombordo",

            nomePt: "Luz de bombordo",

            nomeEn: "Port sidelight",

            cor: "vermelha",

            abertura: 112.5,

            setores: [
                [247.5, 360]
            ],

            circular: false,

            intermitente: false,

            categoriaAlcance: "bordo",

            referencia: "Regra 21(b)"

        },


        alcancado: {

            id: "alcancado",

            nomePt: "Luz de alcançado",

            nomeEn: "Sternlight",

            cor: "branca",

            abertura: 135,

            setores: [
                [112.5, 247.5]
            ],

            circular: false,

            intermitente: false,

            categoriaAlcance: "alcancado",

            referencia: "Regra 21(c)"

        },


        reboque: {

            id: "reboque",

            nomePt: "Luz de reboque",

            nomeEn: "Towing light",

            cor: "amarela",

            abertura: 135,

            setores: [
                [112.5, 247.5]
            ],

            circular: false,

            intermitente: false,

            categoriaAlcance: "reboque",

            referencia: "Regra 21(d)"

        },


        circular_branca: {

            id: "circular_branca",

            nomePt: "Luz circular branca",

            nomeEn: "White all-round light",

            cor: "branca",

            abertura: 360,

            setores: [
                [0, 360]
            ],

            circular: true,

            intermitente: false,

            categoriaAlcance: "circular",

            referencia: "Regra 21(e)"

        },


        circular_vermelha: {

            id: "circular_vermelha",

            nomePt: "Luz circular vermelha",

            nomeEn: "Red all-round light",

            cor: "vermelha",

            abertura: 360,

            setores: [
                [0, 360]
            ],

            circular: true,

            intermitente: false,

            categoriaAlcance: "circular",

            referencia: "Regra 21(e)"

        },


        circular_verde: {

            id: "circular_verde",

            nomePt: "Luz circular verde",

            nomeEn: "Green all-round light",

            cor: "verde",

            abertura: 360,

            setores: [
                [0, 360]
            ],

            circular: true,

            intermitente: false,

            categoriaAlcance: "circular",

            referencia: "Regra 21(e)"

        },


        circular_amarela: {

            id: "circular_amarela",

            nomePt: "Luz circular amarela",

            nomeEn: "Yellow all-round light",

            cor: "amarela",

            abertura: 360,

            setores: [
                [0, 360]
            ],

            circular: true,

            intermitente: false,

            categoriaAlcance: "circular",

            referencia: "Regra 21(e)"

        },


        intermitente_amarela: {

            id: "intermitente_amarela",

            nomePt: "Luz circular intermitente amarela",

            nomeEn: "Yellow all-round flashing light",

            cor: "amarela",

            abertura: 360,

            setores: [
                [0, 360]
            ],

            circular: true,

            intermitente: true,

            frequenciaMinima: 120,

            unidadeFrequencia: "lampejos/min",

            categoriaAlcance: null,

            referencia: "Regras 21(f) e 23(b)"

        },


        intermitente_vermelha: {

            id: "intermitente_vermelha",

            nomePt:
                "Luz circular intermitente vermelha de alta intensidade",

            nomeEn:
                "High intensity red all-round flashing light",

            cor: "vermelha",

            abertura: 360,

            setores: [
                [0, 360]
            ],

            circular: true,

            intermitente: true,

            altaIntensidade: true,

            frequenciaMinima: 120,

            unidadeFrequencia: "lampejos/min",

            categoriaAlcance: null,

            referencia: "Regras 21(f) e 23(c)"

        }

    };


    // =================================================
    // 05 — ALCANCES LUMINOSOS
    //
    // COLREG — REGRA 22
    //
    // Alcances mínimos em milhas náuticas.
    //
    // Não representam garantia de detecção
    // em qualquer condição meteorológica.
    // =================================================

    const ALCANCES = [

        {

            id: "menor-12",

            comprimentoMinimo: 0,

            comprimentoMaximoExclusivo: 12,

            mastro: 2,

            bordo: 1,

            alcancado: 2,

            reboque: 2,

            circular: 2,

            referencia: "Regra 22(c)"

        },

        {

            id: "12-a-20",

            comprimentoMinimo: 12,

            comprimentoMaximoExclusivo: 20,

            mastro: 3,

            bordo: 2,

            alcancado: 2,

            reboque: 2,

            circular: 2,

            referencia: "Regra 22(b)"

        },

        {

            id: "20-a-50",

            comprimentoMinimo: 20,

            comprimentoMaximoExclusivo: 50,

            mastro: 5,

            bordo: 2,

            alcancado: 2,

            reboque: 2,

            circular: 2,

            referencia: "Regra 22(b)"

        },

        {

            id: "50-ou-mais",

            comprimentoMinimo: 50,

            comprimentoMaximoExclusivo: null,

            mastro: 6,

            bordo: 3,

            alcancado: 3,

            reboque: 3,

            circular: 3,

            referencia: "Regra 22(a)"

        }

    ];


    const ALCANCES_ESPECIAIS = {

        objetoParcialmenteSubmersoRebocado: {

            tipoLuz: "circular_branca",

            alcance: 3,

            referencia: "Regra 22(d)"

        }

    };


    // =================================================
    // 06 — MARCAS DIURNAS
    //
    // COLREG — ANEXO I
    //
    // As dimensões técnicas serão incorporadas
    // no banco de especificações do módulo.
    // =================================================

    const MARCAS = {

        esfera: {

            id: "esfera",

            nomePt: "Esfera",

            nomeEn: "Ball",

            geometria: "circulo",

            cor: "#111111"

        },


        cone_vertice_cima: {

            id: "cone_vertice_cima",

            nomePt: "Cone com vértice para cima",

            nomeEn: "Cone apex upwards",

            geometria: "triangulo-cima",

            cor: "#111111"

        },


        cone_vertice_baixo: {

            id: "cone_vertice_baixo",

            nomePt: "Cone com vértice para baixo",

            nomeEn: "Cone apex downwards",

            geometria: "triangulo-baixo",

            cor: "#111111"

        },


        losango: {

            id: "losango",

            nomePt: "Losango",

            nomeEn: "Diamond",

            geometria: "losango",

            cor: "#111111"

        },


        cilindro: {

            id: "cilindro",

            nomePt: "Cilindro",

            nomeEn: "Cylinder",

            geometria: "retangulo",

            cor: "#111111"

        },


        cones_vertices_unidos: {

            id: "cones_vertices_unidos",

            nomePt: "Dois cones unidos pelos vértices",

            nomeEn: "Two cones with apexes together",

            geometria: "ampulheta",

            cor: "#111111"

        },


        bandeira_alfa: {

            id: "bandeira_alfa",

            nomePt: "Bandeira Alfa",

            nomeEn: "International Code flag A",

            geometria: "bandeira-alfa",

            replicaRigida: true,

            alturaMinima: 1,

            visibilidadeCircular: true,

            referencia: "Regra 27(e)(ii)"

        }

    };


    // =================================================
    // 07 — CONDIÇÕES OPERACIONAIS
    // =================================================

    const CONDICOES = {

        underway: {

            nomePt: "Em movimento",

            nomeEn: "Underway",

            fundeada: false,

            amarradaTerra: false,

            encalhada: false,

            referencia: "Regra 3(i)"

        },


        making_way: {

            nomePt: "Com seguimento através da água",

            nomeEn: "Making way through the water",

            underway: true,

            seguimento: true

        },


        underway_no_way: {

            nomePt: "Em movimento, sem seguimento",

            nomeEn: "Underway but not making way",

            underway: true,

            seguimento: false

        },


        at_anchor: {

            nomePt: "Fundeada",

            nomeEn: "At anchor",

            fundeada: true,

            underway: false

        },


        aground: {

            nomePt: "Encalhada",

            nomeEn: "Aground",

            encalhada: true,

            underway: false

        }

    };


    // =================================================
    // 08 — CONDIÇÕES DE OBSERVAÇÃO
    //
    // COLREG — REGRA 20
    // =================================================

    const OBSERVACAO = {

        dia: {

            nomePt: "Diurna",

            nomeEn: "Daylight",

            exibirMarcas: true,

            luzesObrigatorias: false,

            luzesFacultativasQuandoNecessario: true

        },


        noite: {

            nomePt: "Noturna",

            nomeEn: "Night",

            exibirMarcas: false,

            luzesObrigatorias: true

        },


        dia_visibilidade_restrita: {

            nomePt: "Dia com visibilidade restrita",

            nomeEn: "Daylight in restricted visibility",

            exibirMarcas: true,

            luzesObrigatoriasSeInstaladas: true

        },


        noite_visibilidade_restrita: {

            nomePt: "Noite com visibilidade restrita",

            nomeEn: "Night in restricted visibility",

            exibirMarcas: false,

            luzesObrigatorias: true

        }

    };


    // =================================================
    // 09 — FUNÇÕES DE CONSTRUÇÃO DOS REGISTROS
    //
    // As posições são esquemáticas.
    // Não representam dimensões de instalação.
    // =================================================

    function luz(

        tipo,

        posicao,

        ordem = 1,

        obrigatoriedade = "obrigatoria",

        referencia = null

    ) {

        return {

            tipo,

            posicao,

            ordem,

            obrigatoriedade,

            referencia

        };

    }


    function marca(

        tipo,

        posicao,

        ordem = 1,

        obrigatoriedade = "obrigatoria",

        referencia = null

    ) {

        return {

            tipo,

            posicao,

            ordem,

            obrigatoriedade,

            referencia

        };

    }


    // =================================================
    // 10 — CONJUNTOS ELEMENTARES
    //
    // Ordem vertical crescente:
    // 1 = elemento inferior.
    // =================================================

    const CONJUNTOS = {

        bordos: [

            luz("boreste", "boreste"),

            luz("bombordo", "bombordo")

        ],


        bordos_alcancado: [

            luz("boreste", "boreste"),

            luz("bombordo", "bombordo"),

            luz("alcancado", "popa")

        ],


        propulsao_mecanica_basico: [

            luz("mastro", "mastro_vante"),

            luz("boreste", "boreste"),

            luz("bombordo", "bombordo"),

            luz("alcancado", "popa")

        ],


        nuc_luzes: [

            luz("circular_vermelha", "sinais_centrais", 2),

            luz("circular_vermelha", "sinais_centrais", 1)

        ],


        nuc_marcas: [

            marca("esfera", "sinais_centrais", 2),

            marca("esfera", "sinais_centrais", 1)

        ],


        ram_luzes: [

            luz("circular_vermelha", "sinais_centrais", 3),

            luz("circular_branca", "sinais_centrais", 2),

            luz("circular_vermelha", "sinais_centrais", 1)

        ],


        ram_marcas: [

            marca("esfera", "sinais_centrais", 3),

            marca("losango", "sinais_centrais", 2),

            marca("esfera", "sinais_centrais", 1)

        ],


        cbd_luzes: [

            luz(
                "circular_vermelha",
                "sinais_centrais",
                3,
                "facultativa"
            ),

            luz(
                "circular_vermelha",
                "sinais_centrais",
                2,
                "facultativa"
            ),

            luz(
                "circular_vermelha",
                "sinais_centrais",
                1,
                "facultativa"
            )

        ],


        cbd_marcas: [

            marca(
                "cilindro",
                "sinais_centrais",
                1,
                "facultativa"
            )

        ],


        pesca_arrasto_luzes: [

            luz("circular_verde", "sinais_centrais", 2),

            luz("circular_branca", "sinais_centrais", 1)

        ],


        pesca_sem_arrasto_luzes: [

            luz("circular_vermelha", "sinais_centrais", 2),

            luz("circular_branca", "sinais_centrais", 1)

        ],


        pesca_marcas: [

            marca(
                "cones_vertices_unidos",
                "sinais_centrais"
            )

        ],


        praticagem_luzes: [

            luz("circular_branca", "topo_mastro", 2),

            luz("circular_vermelha", "topo_mastro", 1)

        ],


        fundeio_duas_luzes: [

            luz("circular_branca", "proa", 2),

            luz("circular_branca", "popa", 1)

        ],


        fundeio_uma_luz: [

            luz(
                "circular_branca",
                "melhor_visibilidade"
            )

        ],


        fundeio_marcas: [

            marca("esfera", "proa")

        ],


        encalhe_luzes_adicionais: [

            luz("circular_vermelha", "sinais_centrais", 2),

            luz("circular_vermelha", "sinais_centrais", 1)

        ],


        encalhe_marcas: [

            marca("esfera", "sinais_centrais", 3),

            marca("esfera", "sinais_centrais", 2),

            marca("esfera", "sinais_centrais", 1)

        ]

    };


    // =================================================
    // 11 — CONFIGURAÇÕES DE EMBARCAÇÕES
    //
    // Banco declarativo.
    //
    // O controlador deverá interpretar as
    // condições, alternativas e exceções.
    //
    // Não exibir simultaneamente alternativas
    // normativas mutuamente excludentes.
    // =================================================

    const EMBARCACOES = [


        // =============================================
        // 11.1 — PROPULSÃO MECÂNICA
        // REGRA 23(a)
        // =============================================

        {

            id: "propulsao-mecanica",

            nomePt: "Embarcação de propulsão mecânica",

            nomeEn: "Power-driven vessel",

            categoria: "propulsao",

            referencia: "Regra 23(a)",

            condicoes: [
                "making_way",
                "underway_no_way"
            ],

            conjuntosBase: [
                "propulsao_mecanica_basico"
            ],

            complementos: [

                {

                    quando: {
                        comprimentoMinimo: 50
                    },

                    luzes: [

                        luz(
                            "mastro",
                            "mastro_re",
                            2,
                            "obrigatoria",
                            "Regra 23(a)(ii)"
                        )

                    ]

                },

                {

                    quando: {
                        comprimentoMaximoExclusivo: 50
                    },

                    luzes: [

                        luz(
                            "mastro",
                            "mastro_re",
                            2,
                            "facultativa",
                            "Regra 23(a)(ii)"
                        )

                    ]

                }

            ],

            marcas: [],

            atencao:

                "A Regra 23 aplica-se à embarcação underway, mesmo quando não apresenta seguimento através da água."

        },


        // =============================================
        // 11.2 — PROPULSÃO MECÂNICA MENOR QUE 12 M
        // REGRA 23(d)(i)
        // =============================================

        {

            id: "propulsao-menor-12",

            nomePt: "Propulsão mecânica menor que 12 m",

            nomeEn: "Power-driven vessel less than 12 m",

            categoria: "propulsao",

            referencia: "Regra 23(d)(i)",

            comprimentoMaximoExclusivo: 12,

            condicoes: [
                "making_way",
                "underway_no_way"
            ],

            alternativaDe: "propulsao-mecanica",

            conjuntosBase: [
                "bordos"
            ],

            luzes: [

                luz(
                    "circular_branca",
                    "mastro"
                )

            ],

            marcas: [],

            atencao:

                "Configuração alternativa às luzes prescritas na Regra 23(a)."

        },


        // =============================================
        // 11.3 — PROPULSÃO MENOR QUE 7 M
        // VELOCIDADE MÁXIMA ATÉ 7 NÓS
        // REGRA 23(d)(ii)
        // =============================================

        {

            id: "propulsao-menor-7",

            nomePt: "Propulsão mecânica menor que 7 m",

            nomeEn: "Power-driven vessel less than 7 m",

            categoria: "propulsao",

            referencia: "Regra 23(d)(ii)",

            comprimentoMaximoExclusivo: 7,

            velocidadeMaximaAdmitida: 7,

            condicoes: [
                "making_way",
                "underway_no_way"
            ],

            alternativaDe: "propulsao-mecanica",

            luzes: [

                luz(
                    "circular_branca",
                    "mastro"
                ),

                luz(
                    "boreste",
                    "boreste",
                    1,
                    "se_praticavel"
                ),

                luz(
                    "bombordo",
                    "bombordo",
                    1,
                    "se_praticavel"
                )

            ],

            marcas: [],

            atencao:

                "A condição de 7 nós refere-se à velocidade máxima da embarcação, não à velocidade instantânea."

        },


        // =============================================
        // 11.4 — EMBARCAÇÃO SOBRE COLCHÃO DE AR
        // REGRA 23(b)
        // =============================================

        {

            id: "colchao-ar",

            nomePt: "Embarcação sobre colchão de ar",

            nomeEn: "Air-cushion vessel",

            categoria: "propulsao",

            referencia: "Regra 23(b)",

            herda: "propulsao-mecanica",

            modoOperacional: "non-displacement",

            luzes: [

                luz(
                    "intermitente_amarela",
                    "topo_mastro"
                )

            ],

            marcas: []

        },


        // =============================================
        // 11.5 — WIG CRAFT
        // REGRA 23(c)
        // =============================================

        {

            id: "wig-craft",

            nomePt: "Embarcação de efeito de superfície",

            nomeEn: "Wing-in-ground craft",

            categoria: "propulsao",

            referencia: "Regra 23(c)",

            herda: "propulsao-mecanica",

            modosOperacionais: [
                "decolagem",
                "pouso",
                "voo_proximo_superficie"
            ],

            luzes: [

                luz(
                    "intermitente_vermelha",
                    "topo_mastro"
                )

            ],

            marcas: [],

            atencao:

                "A luz adicional é exigida somente nas condições operacionais especificadas na Regra 23(c)."

        },


        // =============================================
        // 11.6 — REBOQUE PELA POPA
        // REGRA 24(a) E (d)
        // =============================================

        {

            id: "rebocador-popa",

            nomePt: "Embarcação rebocando pela popa",

            nomeEn: "Power-driven vessel towing astern",

            categoria: "reboque",

            referencia: "Regra 24(a) e (d)",

            condicoes: [
                "making_way",
                "underway_no_way"
            ],

            conjuntosBase: [
                "bordos_alcancado"
            ],

            luzes: [

                luz("mastro", "grupo_reboque", 1),

                luz("mastro", "grupo_reboque", 2),

                luz("reboque", "popa", 2)

            ],

            complementos: [

                {

                    quando: {
                        comprimentoReboqueSuperior: 200
                    },

                    luzes: [

                        luz("mastro", "grupo_reboque", 3)

                    ],

                    marcas: [

                        marca(
                            "losango",
                            "melhor_visibilidade"
                        )

                    ]

                },

                {

                    quando: {
                        comprimentoMinimo: 50
                    },

                    luzes: [

                        luz(
                            "mastro",
                            "mastro_re",
                            1,
                            "obrigatoria",
                            "Regra 24(d)"
                        )

                    ]

                },

                {

                    quando: {
                        comprimentoMaximoExclusivo: 50
                    },

                    luzes: [

                        luz(
                            "mastro",
                            "mastro_re",
                            1,
                            "facultativa",
                            "Regra 24(d)"
                        )

                    ]

                }

            ],

            configuracaoGrupoMastro: "vante",

            atencao:

                "O comprimento do reboque é medido da popa do rebocador até a extremidade de ré do reboque. O terceiro mastro é exigido quando esse comprimento excede 200 m."

        },


        // =============================================
        // 11.7 — EMPURRA OU REBOQUE A CONTRABORDO
        // REGRA 24(c) E (d)
        // =============================================

        {

            id: "empurra-contrabordo",

            nomePt: "Empurra ou reboque a contrabordo",

            nomeEn: "Pushing ahead or towing alongside",

            categoria: "reboque",

            referencia: "Regra 24(c) e (d)",

            condicoes: [
                "making_way",
                "underway_no_way"
            ],

            conjuntosBase: [
                "bordos_alcancado"
            ],

            luzes: [

                luz("mastro", "grupo_reboque", 1),

                luz("mastro", "grupo_reboque", 2)

            ],

            complementos: [

                {

                    quando: {
                        comprimentoMinimo: 50
                    },

                    luzes: [

                        luz(
                            "mastro",
                            "mastro_re",
                            1,
                            "obrigatoria"
                        )

                    ]

                },

                {

                    quando: {
                        comprimentoMaximoExclusivo: 50
                    },

                    luzes: [

                        luz(
                            "mastro",
                            "mastro_re",
                            1,
                            "facultativa"
                        )

                    ]

                }

            ],

            configuracaoGrupoMastro: "vante",

            marcas: [],

            atencao:

                "Esta configuração não se aplica a uma unidade composta rigidamente conectada."

        },


        // =============================================
        // 11.8 — UNIDADE COMPOSTA
        // REGRA 24(b)
        // =============================================

        {

            id: "unidade-composta",

            nomePt: "Unidade composta",

            nomeEn: "Composite unit",

            categoria: "reboque",

            referencia: "Regra 24(b)",

            herda: "propulsao-mecanica",

            conexaoRigida: true,

            atencao:

                "A unidade composta é considerada uma embarcação de propulsão mecânica para aplicação da Regra 23."

        },


        // =============================================
        // 11.9 — EMBARCAÇÃO OU OBJETO REBOCADO
        // REGRA 24(e)
        // =============================================

        {

            id: "embarcacao-rebocada",

            nomePt: "Embarcação ou objeto rebocado",

            nomeEn: "Vessel or object being towed",

            categoria: "reboque",

            referencia: "Regra 24(e)",

            conjuntosBase: [
                "bordos_alcancado"
            ],

            complementos: [

                {

                    quando: {
                        comprimentoReboqueSuperior: 200
                    },

                    marcas: [

                        marca(
                            "losango",
                            "melhor_visibilidade"
                        )

                    ]

                }

            ]

        },


        // =============================================
        // 11.10 — EMBARCAÇÃO EMPURRADA
        // REGRA 24(f)(i)
        // =============================================

        {

            id: "embarcacao-empurrada",

            nomePt: "Embarcação sendo empurrada",

            nomeEn: "Vessel being pushed ahead",

            categoria: "reboque",

            referencia: "Regra 24(f)(i)",

            luzes: [

                luz("boreste", "proa_boreste"),

                luz("bombordo", "proa_bombordo")

            ],

            marcas: [],

            atencao:

                "Não integrante de unidade composta."

        },


        // =============================================
        // 11.11 — EMBARCAÇÃO REBOCADA A CONTRABORDO
        // REGRA 24(f)(ii)
        // =============================================

        {

            id: "rebocada-contrabordo",

            nomePt: "Embarcação rebocada a contrabordo",

            nomeEn: "Vessel being towed alongside",

            categoria: "reboque",

            referencia: "Regra 24(f)(ii)",

            luzes: [

                luz("boreste", "proa_boreste"),

                luz("bombordo", "proa_bombordo"),

                luz("alcancado", "popa")

            ],

            marcas: []

        },


        // =============================================
        // 11.12 — EMBARCAÇÃO A VELA
        // REGRA 25(a)
        // =============================================

        {

            id: "vela",

            nomePt: "Embarcação a vela",

            nomeEn: "Sailing vessel",

            categoria: "vela",

            referencia: "Regra 25(a) e (c)",

            condicoes: [
                "making_way",
                "underway_no_way"
            ],

            conjuntosBase: [
                "bordos_alcancado"
            ],

            luzesFacultativas: [

                luz(
                    "circular_vermelha",
                    "topo_mastro",
                    2,
                    "facultativa"
                ),

                luz(
                    "circular_verde",
                    "topo_mastro",
                    1,
                    "facultativa"
                )

            ],

            marcas: [],

            atencao:

                "O conjunto facultativo vermelho sobre verde não pode ser exibido em conjunto com a lanterna combinada da Regra 25(b)."

        },


        // =============================================
        // 11.13 — VELA MENOR QUE 20 M
        // LANTERNA COMBINADA
        // REGRA 25(b)
        // =============================================

        {

            id: "vela-lanterna-combinada",

            nomePt: "Veleiro com lanterna combinada",

            nomeEn: "Sailing vessel with combined lantern",

            categoria: "vela",

            referencia: "Regra 25(b)",

            comprimentoMaximoExclusivo: 20,

            alternativaDe: "vela",

            condicoes: [
                "making_way",
                "underway_no_way"
            ],

            luzes: [

                luz("boreste", "topo_mastro"),

                luz("bombordo", "topo_mastro"),

                luz("alcancado", "topo_mastro")

            ],

            marcas: [],

            proibirConjuntoVermelhoVerde: true

        },


        // =============================================
        // 11.14 — VELA E PROPULSÃO MECÂNICA
        // REGRA 25(e)
        // =============================================

        {

            id: "vela-motor",

            nomePt: "Embarcação a vela utilizando motor",

            nomeEn: "Sailing vessel also propelled by machinery",

            categoria: "vela",

            referencia: "Regras 3(c), 23 e 25(e)",

            herda: "propulsao-mecanica",

            marcas: [

                marca(
                    "cone_vertice_baixo",
                    "proa"
                )

            ],

            atencao:

                "A embarcação utilizando simultaneamente vela e propulsão mecânica é tratada como embarcação de propulsão mecânica."

        },


        // =============================================
        // 11.15 — PESCA DE ARRASTO
        // REGRA 26(b)
        // =============================================

        {

            id: "pesca-arrasto",

            nomePt: "Embarcação pescando por arrasto",

            nomeEn: "Vessel engaged in trawling",

            categoria: "pesca",

            referencia: "Regra 26(b)",

            condicoes: [
                "making_way",
                "underway_no_way",
                "at_anchor"
            ],

            conjuntosBase: [

                "pesca_arrasto_luzes",

                "pesca_marcas"

            ],

            complementos: [

                {

                    quando: {
                        comprimentoMinimo: 50
                    },

                    luzes: [

                        luz(
                            "mastro",
                            "mastro_re",
                            3
                        )

                    ]

                },

                {

                    quando: {
                        comprimentoMaximoExclusivo: 50
                    },

                    luzes: [

                        luz(
                            "mastro",
                            "mastro_re",
                            3,
                            "facultativa"
                        )

                    ]

                },

                {

                    quando: {
                        condicao: "making_way"
                    },

                    conjuntos: [
                        "bordos_alcancado"
                    ]

                }

            ],

            suprimirSinaisFundeio: true,

            atencao:

                "Verde sobre branco. A luz de mastro deve ficar a ré e acima da luz circular verde."

        },


        // =============================================
        // 11.16 — PESCA DIFERENTE DE ARRASTO
        // REGRA 26(c)
        // =============================================

        {

            id: "pesca-sem-arrasto",

            nomePt: "Embarcação pescando sem arrasto",

            nomeEn: "Vessel engaged in fishing other than trawling",

            categoria: "pesca",

            referencia: "Regra 26(c)",

            condicoes: [
                "making_way",
                "underway_no_way",
                "at_anchor"
            ],

            conjuntosBase: [

                "pesca_sem_arrasto_luzes",

                "pesca_marcas"

            ],

            complementos: [

                {

                    quando: {
                        condicao: "making_way"
                    },

                    conjuntos: [
                        "bordos_alcancado"
                    ]

                },

                {

                    quando: {
                        aparelhoPescaSuperior: 150
                    },

                    luzes: [

                        luz(
                            "circular_branca",
                            "direcao_aparelho_pesca"
                        )

                    ],

                    marcas: [

                        marca(
                            "cone_vertice_cima",
                            "direcao_aparelho_pesca"
                        )

                    ]

                }

            ],

            suprimirSinaisFundeio: true,

            atencao:

                "Vermelho sobre branco. A sinalização adicional indica a direção do aparelho de pesca que se estende horizontalmente por mais de 150 m."

        },


        // =============================================
        // 11.17 — EMBARCAÇÃO SEM GOVERNO
        // REGRA 27(a)
        // =============================================

        {

            id: "sem-governo",

            nomePt: "Embarcação sem governo",

            nomeEn: "Not under command",

            sigla: "NUC",

            categoria: "restricao",

            referencia: "Regra 27(a) e (g)",

            condicoes: [
                "making_way",
                "underway_no_way"
            ],

            conjuntosBase: [

                "nuc_luzes",

                "nuc_marcas"

            ],

            complementos: [

                {

                    quando: {
                        condicao: "making_way"
                    },

                    conjuntos: [
                        "bordos_alcancado"
                    ]

                }

            ],

            dispensaComprimentoMenor: 12,

            atencao:

                "Quando com seguimento, acrescenta luzes de bordo e alcançado. A Regra 27(a) não prescreve luz de mastro."

        },


        // =============================================
        // 11.18 — CAPACIDADE DE MANOBRA RESTRITA
        // REGRA 27(b)
        // =============================================

        {

            id: "manobra-restrita",

            nomePt: "Capacidade de manobra restrita",

            nomeEn: "Restricted in ability to manoeuvre",

            sigla: "RAM",

            categoria: "restricao",

            referencia: "Regra 27(b) e (g)",

            condicoes: [
                "making_way",
                "underway_no_way",
                "at_anchor"
            ],

            conjuntosBase: [

                "ram_luzes",

                "ram_marcas"

            ],

            complementos: [

                {

                    quando: {
                        condicao: "making_way"
                    },

                    incorporar: "propulsao-mecanica"

                },

                {

                    quando: {
                        condicao: "at_anchor"
                    },

                    incorporar: "fundeada"

                }

            ],

            dispensaComprimentoMenor: 12,

            atencao:

                "Vermelho, branco e vermelho. As marcas são esfera, losango e esfera."

        },


        // =============================================
        // 11.19 — REBOQUE COM RESTRIÇÃO SEVERA
        // REGRA 27(c)
        // =============================================

        {

            id: "reboque-manobra-restrita",

            nomePt: "Reboque com capacidade de manobra restrita",

            nomeEn: "Towing operation severely restricting manoeuvrability",

            categoria: "reboque",

            referencia: "Regra 27(c)",

            herda: "rebocador-popa",

            conjuntosBase: [

                "ram_luzes",

                "ram_marcas"

            ],

            dispensaSinaisRAMComprimentoMenor: 12,

            atencao:

                "Os sinais RAM são adicionais aos sinais de reboque da Regra 24(a)."

        },


        // =============================================
        // 11.20 — DRAGAGEM E OPERAÇÕES SUBMARINAS
        // REGRA 27(d)
        // =============================================

        {

            id: "dragagem",

            nomePt: "Dragagem ou operações submarinas",

            nomeEn: "Dredging or underwater operations",

            categoria: "restricao",

            referencia: "Regra 27(d)",

            condicoes: [
                "making_way",
                "underway_no_way",
                "at_anchor"
            ],

            conjuntosBase: [

                "ram_luzes",

                "ram_marcas"

            ],

            complementos: [

                {

                    quando: {
                        condicao: "making_way"
                    },

                    incorporar: "propulsao-mecanica"

                },

                {

                    quando: {
                        existeObstrucao: true
                    },

                    luzes: [

                        luz(
                            "circular_vermelha",
                            "lado_obstruido",
                            2
                        ),

                        luz(
                            "circular_vermelha",
                            "lado_obstruido",
                            1
                        ),

                        luz(
                            "circular_verde",
                            "lado_passagem",
                            2
                        ),

                        luz(
                            "circular_verde",
                            "lado_passagem",
                            1
                        )

                    ],

                    marcas: [

                        marca(
                            "esfera",
                            "lado_obstruido",
                            2
                        ),

                        marca(
                            "esfera",
                            "lado_obstruido",
                            1
                        ),

                        marca(
                            "losango",
                            "lado_passagem",
                            2
                        ),

                        marca(
                            "losango",
                            "lado_passagem",
                            1
                        )

                    ]

                }

            ],

            suprimirSinaisFundeio: true,

            dispensaComprimentoMenor: 12,

            atencao:

                "Duas luzes vermelhas ou duas esferas indicam o lado obstruído. Duas luzes verdes ou dois losangos indicam o lado pelo qual outra embarcação pode passar."

        },


        // =============================================
        // 11.21 — OPERAÇÕES DE MERGULHO
        // REGRA 27(e)
        // =============================================

        {

            id: "mergulho",

            nomePt: "Embarcação em operações de mergulho",

            nomeEn: "Vessel engaged in diving operations",

            categoria: "restricao",

            referencia: "Regra 27(e) e (g)",

            condicoes: [
                "making_way",
                "underway_no_way",
                "at_anchor"
            ],

            requisito:

                "Dimensões tornam impraticável a exibição de todos os sinais da Regra 27(d).",

            conjuntosBase: [
                "ram_luzes"
            ],

            marcas: [

                marca(
                    "bandeira_alfa",
                    "melhor_visibilidade"
                )

            ],

            dispensaComprimentoMenor: null,

            atencao:

                "A réplica rígida da bandeira Alfa deve ter altura mínima de 1 m e visibilidade em todo o horizonte."

        },


        // =============================================
        // 11.22 — VARREDURA DE MINAS
        // REGRA 27(f)
        // =============================================

        {

            id: "varredura-minas",

            nomePt: "Embarcação em varredura de minas",

            nomeEn: "Vessel engaged in mineclearance operations",

            categoria: "restricao",

            referencia: "Regra 27(f)",

            condicoes: [
                "making_way",
                "underway_no_way",
                "at_anchor"
            ],

            luzes: [

                luz(
                    "circular_verde",
                    "topo_mastro_vante"
                ),

                luz(
                    "circular_verde",
                    "extremidade_verga_boreste"
                ),

                luz(
                    "circular_verde",
                    "extremidade_verga_bombordo"
                )

            ],

            marcas: [

                marca(
                    "esfera",
                    "topo_mastro_vante"
                ),

                marca(
                    "esfera",
                    "extremidade_verga_boreste"
                ),

                marca(
                    "esfera",
                    "extremidade_verga_bombordo"
                )

            ],

            complementos: [

                {

                    quando: {
                        condicao: "making_way"
                    },

                    incorporar: "propulsao-mecanica"

                },

                {

                    quando: {
                        condicao: "underway_no_way"
                    },

                    incorporar: "propulsao-mecanica"

                },

                {

                    quando: {
                        condicao: "at_anchor"
                    },

                    incorporar: "fundeada"

                }

            ],

            distanciaPerigoMetros: 1000,

            dispensaComprimentoMenor: 12,

            atencao:

                "As três luzes verdes ou três esferas não formam uma linha vertical. Indicam perigo de aproximação a menos de 1.000 m."

        },


        // =============================================
        // 11.23 — RESTRITA DEVIDO AO CALADO
        // REGRA 28
        // =============================================

        {

            id: "restrita-calado",

            nomePt: "Embarcação restrita devido ao calado",

            nomeEn: "Vessel constrained by her draught",

            sigla: "CBD",

            categoria: "restricao",

            referencia: "Regra 28",

            herda: "propulsao-mecanica",

            conjuntosBase: [

                "cbd_luzes",

                "cbd_marcas"

            ],

            atencao:

                "Os sinais adicionais da Regra 28 são facultativos, não obrigatórios."

        },


        // =============================================
        // 11.24 — EMBARCAÇÃO DE PRATICAGEM
        // REGRA 29
        // =============================================

        {

            id: "praticagem",

            nomePt: "Embarcação em serviço de praticagem",

            nomeEn: "Vessel engaged on pilotage duty",

            categoria: "servico",

            referencia: "Regra 29(a)",

            condicoes: [
                "making_way",
                "underway_no_way",
                "at_anchor"
            ],

            conjuntosBase: [
                "praticagem_luzes"
            ],

            complementos: [

                {

                    quando: {
                        condicao: "making_way"
                    },

                    conjuntos: [
                        "bordos_alcancado"
                    ]

                },

                {

                    quando: {
                        condicao: "underway_no_way"
                    },

                    conjuntos: [
                        "bordos_alcancado"
                    ]

                },

                {

                    quando: {
                        condicao: "at_anchor"
                    },

                    incorporar: "fundeada"

                }

            ],

            atencao:

                "Branco sobre vermelho. Os sinais identificam a embarcação efetivamente em serviço de praticagem."

        },


        // =============================================
        // 11.25 — EMBARCAÇÃO FUNDEADA
        // REGRA 30(a), (b), (c) E (e)
        // =============================================

        {

            id: "fundeada",

            nomePt: "Embarcação fundeada",

            nomeEn: "Vessel at anchor",

            categoria: "fundeio",

            referencia: "Regra 30(a), (b), (c) e (e)",

            condicoes: [
                "at_anchor"
            ],

            conjuntosBase: [
                "fundeio_marcas"
            ],

            complementos: [

                {

                    quando: {
                        comprimentoMinimo: 50
                    },

                    conjuntos: [
                        "fundeio_duas_luzes"
                    ]

                },

                {

                    quando: {
                        comprimentoMaximoExclusivo: 50
                    },

                    alternativasConjuntos: [

                        "fundeio_uma_luz",

                        "fundeio_duas_luzes"

                    ]

                }

            ],

            iluminacaoConves: {

                facultativa: true,

                obrigatoriaComprimentoMinimo: 100,

                referencia: "Regra 30(c)"

            },

            excecao: {

                comprimentoMaximoExclusivo: 7,

                foraAreasNavegacaoNormal: true,

                foraCanalEstreito: true,

                foraViaNavegavel: true,

                foraFundeadouro: true,

                afastadaDessasAreas: true,

                dispensaLuzesMarcasFundeio: true,

                referencia: "Regra 30(e)"

            },

            atencao:

                "A luz circular branca de ré deve ficar em nível inferior ao da luz de vante quando utilizadas duas luzes de fundeio."

        },


        // =============================================
        // 11.26 — EMBARCAÇÃO ENCALHADA
        // REGRA 30(d) E (f)
        // =============================================

        {

            id: "encalhada",

            nomePt: "Embarcação encalhada",

            nomeEn: "Vessel aground",

            categoria: "fundeio",

            referencia: "Regra 30(d) e (f)",

            condicoes: [
                "aground"
            ],

            herda: "fundeada",

            excluirConjuntosHerdados: [
                "fundeio_marcas"
            ],

            excluirExcecaoHerdada: true,

            excluirIluminacaoConvesHerdada: true,

            complementos: [

                {

                    quando: {
                        comprimentoMinimo: 12
                    },

                    conjuntos: [

                        "encalhe_luzes_adicionais",

                        "encalhe_marcas"

                    ]

                },

                {

                    quando: {
                        comprimentoMaximoExclusivo: 12
                    },

                    conjuntosFacultativos: [

                        "encalhe_luzes_adicionais",

                        "encalhe_marcas"

                    ]

                }

            ],

            atencao:

                "As embarcações menores que 12 m são dispensadas dos sinais adicionais da Regra 30(d)(i) e (ii), mas não automaticamente das luzes previstas na Regra 30(a) ou (b)."

        }

    ];


    // =================================================
    // 12 — LIMITES NORMATIVOS IMPORTANTES
    //
    // Operadores explícitos para impedir
    // interpretações incorretas nos limites.
    // =================================================

    const LIMITES = {

        comprimento7: {

            valor: 7,

            unidade: "m",

            operador: "<",

            referencias: [
                "23(d)(ii)",
                "25(d)(i)",
                "30(e)"
            ]

        },


        comprimento12: {

            valor: 12,

            unidade: "m",

            operador: "<",

            referencias: [
                "23(d)(i)",
                "27(g)",
                "30(f)"
            ]

        },


        comprimento20: {

            valor: 20,

            unidade: "m",

            operador: "<",

            referencias: [
                "21(b)",
                "22(b)",
                "25(b)"
            ]

        },


        comprimento50: {

            valor: 50,

            unidade: "m",

            operador: ">=",

            referencias: [
                "22(a)",
                "23(a)(ii)",
                "26(b)(ii)"
            ]

        },


        comprimento100: {

            valor: 100,

            unidade: "m",

            operador: ">=",

            referencia: "30(c)"

        },


        aparelhoPesca150: {

            valor: 150,

            unidade: "m",

            operador: ">",

            referencia: "26(c)(ii)"

        },


        reboque200: {

            valor: 200,

            unidade: "m",

            operador: ">",

            referencia: "24(a)"

        },


        velocidade7: {

            valor: 7,

            unidade: "kn",

            operador: "<=",

            referencia: "23(d)(ii)"

        },


        frequencia120: {

            valor: 120,

            unidade: "lampejos/min",

            operador: ">=",

            referencia: "21(f)"

        }

    };
    // =================================================
    // 12-A — POSICIONAMENTO ALTERNATIVO DAS LUZES
    //
    // COLREG — REGRA 23(d)(iii)
    // =================================================

    const POSICIONAMENTO_ALTERNATIVO = {

        regra23diii: {

            referencia: "Regra 23(d)(iii)",

            comprimentoMaximoExclusivo: 12,

            categoria: "propulsao",

            tiposLuzesAdmitidos: [

                "mastro",

                "circular_branca"

            ],

            exigeImpraticabilidadeEixoCentral: true,

            exigeLanternaCombinadaBordos: true,

            permiteDeslocamentoLuzBranca: true,

            posicoesLanternaCombinada: [

                "eixo_longitudinal",

                "mesma_linha_longitudinal_luz_branca"

            ],

            textoPt:

                "A luz de mastro ou a luz circular branca "
                + "de uma embarcação de propulsão mecânica "
                + "com comprimento inferior a 12 metros "
                + "poderá ser deslocada do eixo longitudinal "
                + "quando sua instalação sobre esse eixo "
                + "não for praticável, desde que as luzes "
                + "de bordos estejam combinadas em uma "
                + "única lanterna, instalada sobre o eixo "
                + "longitudinal ou tão próximo quanto "
                + "praticável da mesma linha longitudinal "
                + "da luz de mastro ou circular branca.",

            textoEn:

                "The masthead light or all-round white "
                + "light on a power-driven vessel of less "
                + "than 12 meters in length may be displaced "
                + "from the fore and aft centreline of "
                + "the vessel if centreline fitting is "
                + "not practicable, provided that the "
                + "sidelights are combined in one lantern "
                + "which shall be carried on the fore and "
                + "aft centreline of the vessel or located "
                + "as nearly as practicable in the same "
                + "fore and aft line as the masthead light "
                + "or the all-round white light."

        }

    };
       // =================================================
    // 12-B — OBJETOS PARCIALMENTE SUBMERSOS
    //
    // COLREG — REGRAS 22(d) E 24(g)
    //
    // Inconspicuous, partly submerged vessels
    // or objects being towed.
    // =================================================

    const OBJETOS_PARCIALMENTE_SUBMERSOS = {

        id: "objeto-parcialmente-submerso",

        nomePt:

            "Embarcação ou objeto pouco visível "
            + "e parcialmente submerso, sendo rebocado",

        nomeEn:

            "Inconspicuous, partly submerged "
            + "vessel or object being towed",

        categoria: "reboque",

        referencia: "Regras 22(d) e 24(g)",

        aplicaSeACombinacoes: true,


        // =============================================
        // VARIÁVEIS DIMENSIONAIS INDEPENDENTES
        // =============================================

        parametros: {

            comprimentoObjeto: {

                unidade: "m",

                minimoExclusivo: 0

            },

            larguraObjeto: {

                unidade: "m",

                minimoExclusivo: 0

            },

            comprimentoReboque: {

                unidade: "m",

                minimoExclusivo: 0

            },

            dracone: {

                tipo: "boolean",

                valorInicial: false

            }

        },


        // =============================================
        // ALCANCE LUMINOSO
        // REGRA 22(d)
        // =============================================

        alcanceLuminoso: {

            tipo: "circular_branca",

            alcance: 3,

            unidade: "milha náutica",

            referencia: "Regra 22(d)"

        },


        // =============================================
        // LUZES NAS EXTREMIDADES LONGITUDINAIS
        // REGRA 24(g)(i)
        // =============================================

        luzesLongitudinais: {

            luzVante: {

                tipo: "circular_branca",

                posicao: "extremidade_vante",

                obrigatoriedade: "obrigatoria",

                dispensaDracone: true,

                referencia: "Regra 24(g)(i)"

            },

            luzRe: {

                tipo: "circular_branca",

                posicao: "extremidade_re",

                obrigatoriedade: "obrigatoria",

                referencia: "Regra 24(g)(i)"

            }

        },


        // =============================================
        // LUZES NAS EXTREMIDADES DA LARGURA
        // REGRA 24(g)(ii)
        // =============================================

        luzesTransversais: {

            quando: {

                larguraMinima: 25

            },

            luzes: [

                luz(

                    "circular_branca",

                    "extremidade_largura_boreste",

                    1,

                    "obrigatoria",

                    "Regra 24(g)(ii)"

                ),

                luz(

                    "circular_branca",

                    "extremidade_largura_bombordo",

                    1,

                    "obrigatoria",

                    "Regra 24(g)(ii)"

                )

            ],

            adicionaisAsLongitudinais: true

        },


        // =============================================
        // LUZES INTERMEDIÁRIAS
        // REGRA 24(g)(iii)
        // =============================================

        luzesIntermediarias: {

            quando: {

                comprimentoObjetoSuperior: 100

            },

            tipo: "circular_branca",

            distanciaMaximaEntreLuzes: 100,

            unidade: "m",

            quantidadeDinamica: true,

            obrigatoriedade: "obrigatoria",

            considerarLuzesExistentes: true,

            referencia: "Regra 24(g)(iii)"

        },


        // =============================================
        // MARCAS DIURNAS
        // REGRA 24(g)(iv)
        // =============================================

        marcas: [

            marca(

                "losango",

                "extremidade_re_ultimo_objeto",

                1,

                "obrigatoria",

                "Regra 24(g)(iv)"

            )

        ],

        complementosMarcas: [

            {

                quando: {

                    comprimentoReboqueSuperior: 200

                },

                marcas: [

                    marca(

                        "losango",

                        "mais_a_vante_praticavel",

                        1,

                        "obrigatoria",

                        "Regra 24(g)(iv)"

                    )

                ]

            }

        ],


        // =============================================
        // EXCEÇÃO RELATIVA A DRACONES
        // =============================================

        excecaoDracone: {

            dispensaLuzExtremidadeVante: true,

            dispensaDemaisLuzes: false,

            dispensaMarcas: false,

            referencia: "Regra 24(g)(i)",

            atencao:

                "A dispensa refere-se à luz "
                + "situada na extremidade de vante, "
                + "não constituindo dispensa geral "
                + "dos demais sinais aplicáveis."

        },


        // =============================================
        // ORIENTAÇÃO OPERACIONAL
        // =============================================

        atencao:

            "Não confundir o comprimento do objeto "
            + "rebocado com o comprimento total "
            + "do reboque. O limite de 100 m "
            + "refere-se ao comprimento do objeto "
            + "ou combinação de objetos, enquanto "
            + "o limite de 200 m determina "
            + "a exigência do losango adicional.",


        termosTecnicos: [

            {

                en: "Inconspicuous",

                pt: "Pouco visível"

            },

            {

                en: "Partly submerged",

                pt: "Parcialmente submerso"

            },

            {

                en: "Breadth",

                pt: "Largura"

            },

            {

                en: "Dracone",

                pt: "Recipiente flexível rebocável"

            },

            {

                en: "Aftermost extremity",

                pt: "Extremidade mais a ré"

            },

            {

                en: "All-round white light",

                pt: "Luz circular branca"

            }

        ]

    };
       // =================================================
    // 12-C — COMPLEMENTAÇÃO DAS OPERAÇÕES DE REBOQUE
    //
    // COLREG — REGRA 24(f), (h) E (i)
    // =================================================

    const COMPLEMENTOS_REBOQUE = {


        // =============================================
        // REGRA 24(f)
        // GRUPOS DE EMBARCAÇÕES
        // =============================================

        grupos: {

            referencia: "Regra 24(f)",

            nomePt:

                "Grupos de embarcações rebocadas "
                + "ou empurradas",

            nomeEn:

                "Vessels towed alongside "
                + "or pushed in a group",

            sinalizarComoUmaEmbarcacao: true,

            quantidadeDinamica: true,

            repetirSinaisPorEmbarcacao: false,

            configuracoes: {


                // =====================================
                // GRUPO EMPURRADO
                // REGRA 24(f)(i)
                // =====================================

                grupoEmpurrado: {

                    id: "grupo-embarcacoes-empurradas",

                    nomePt:

                        "Grupo de embarcações empurradas",

                    nomeEn:

                        "Group of vessels being pushed",

                    categoria: "reboque",

                    referencia: "Regra 24(f)(i)",

                    unidadeComposta: false,

                    luzes: [

                        luz(

                            "boreste",

                            "extremidade_vante_boreste",

                            1,

                            "obrigatoria",

                            "Regra 24(f)(i)"

                        ),

                        luz(

                            "bombordo",

                            "extremidade_vante_bombordo",

                            1,

                            "obrigatoria",

                            "Regra 24(f)(i)"

                        )

                    ],

                    marcas: [],

                    atencao:

                        "O grupo empurrado deve ser "
                        + "iluminado como uma única "
                        + "embarcação, com luzes de "
                        + "bordos na extremidade de vante."

                },


                // =====================================
                // GRUPO REBOCADO A CONTRABORDO
                // REGRA 24(f)(ii)
                // =====================================

                grupoContrabordo: {

                    id: "grupo-rebocado-contrabordo",

                    nomePt:

                        "Grupo de embarcações "
                        + "rebocadas a contrabordo",

                    nomeEn:

                        "Group of vessels "
                        + "being towed alongside",

                    categoria: "reboque",

                    referencia: "Regra 24(f)(ii)",

                    luzes: [

                        luz(

                            "boreste",

                            "extremidade_vante_boreste",

                            1,

                            "obrigatoria",

                            "Regra 24(f)(ii)"

                        ),

                        luz(

                            "bombordo",

                            "extremidade_vante_bombordo",

                            1,

                            "obrigatoria",

                            "Regra 24(f)(ii)"

                        ),

                        luz(

                            "alcancado",

                            "extremidade_re",

                            1,

                            "obrigatoria",

                            "Regra 24(f)(ii)"

                        )

                    ],

                    marcas: [],

                    atencao:

                        "O grupo deve exibir luzes "
                        + "de bordos na extremidade "
                        + "de vante e luz de alcançado."

                }

            },

            atencao:

                "A sinalização do grupo não elimina "
                + "os sinais próprios da embarcação "
                + "responsável pela operação de reboque "
                + "ou empurra."

        },


        // =============================================
        // REGRA 24(h)
        //
        // IMPRATICABILIDADE DE EXIBIÇÃO
        // DOS SINAIS PELO REBOCADO
        // =============================================

        impraticabilidadeRebocado: {

            referencia: "Regra 24(h)",

            nomePt:

                "Impraticabilidade de exibição "
                + "dos sinais pelo rebocado",

            nomeEn:

                "Impracticability of exhibiting "
                + "prescribed towing signals",

            aplicaSeA: [

                "embarcacao-rebocada",

                "objeto-parcialmente-submerso"

            ],

            referenciasSinaisPrescritos: [

                "Regra 24(e)",

                "Regra 24(g)"

            ],

            requisitos: {

                causaSuficiente: true,

                impraticabilidadeExibicao: true

            },

            medidasObrigatorias: {

                tomarTodasMedidasPossiveis: true,

                iluminarRebocado: true,

                indicarPresencaComoMinimo: true

            },

            configuraSinalPadronizado: false,

            permiteDispensaIrrestrita: false,

            exigeAvaliacaoOperacional: true,

            orientacao:

                "Quando, por causa suficiente, "
                + "for impraticável exibir as luzes "
                + "ou marcas prescritas na Regra "
                + "24(e) ou (g), deverão ser tomadas "
                + "todas as medidas possíveis para "
                + "iluminar a embarcação ou objeto "
                + "rebocado ou, pelo menos, indicar "
                + "sua presença.",

            atencao:

                "A Regra 24(h) não estabelece "
                + "uma configuração luminosa "
                + "alternativa única e padronizada."

        },


        // =============================================
        // REGRA 24(i)
        //
        // REBOQUE EVENTUAL DE ASSISTÊNCIA
        // =============================================

        reboqueAssistencia: {

            referencia: "Regra 24(i)",

            nomePt:

                "Reboque eventual de assistência",

            nomeEn:

                "Towing a vessel in distress "
                + "or in need of assistance",

            referenciasSinaisPrescritos: [

                "Regra 24(a)",

                "Regra 24(c)"

            ],

            requisitos: {

                naoHabitualmenteEmpregadaEmReboque:
                    true,

                causaSuficiente:
                    true,

                impraticabilidadeExibicao:
                    true,

                situacoesAdmitidas: [

                    "embarcacao_em_perigo",

                    "embarcacao_necessitando_assistencia"

                ]

            },

            dispensaCondicionada: {

                aplicavel: true,

                referencias: [

                    "Regra 24(a)",

                    "Regra 24(c)"

                ],

                exigeTodosRequisitos: true,

                dispensaGeralDemaisRegras: false

            },

            medidasObrigatorias: {

                tomarTodasMedidasPossiveis: true,

                indicarRelacaoEntreEmbarcacoes: true,

                referencia: "Regra 36",

                medidaParticular:

                    "Iluminação do cabo de reboque"

            },

            configuraSinalPadronizado: false,

            exigeAvaliacaoOperacional: true,

            orientacao:

                "A dispensa aplica-se à embarcação "
                + "não habitualmente empregada em "
                + "operações de reboque quando, "
                + "por causa suficiente, for "
                + "impraticável exibir as luzes "
                + "prescritas na Regra 24(a) ou (c), "
                + "estando empenhada no reboque "
                + "de outra embarcação em perigo "
                + "ou necessitando de assistência.",

            atencao:

                "Devem ser tomadas todas as medidas "
                + "possíveis para indicar a natureza "
                + "da relação entre o rebocador "
                + "e o rebocado, conforme autorizado "
                + "pela Regra 36, particularmente "
                + "pela iluminação do cabo de reboque."

        },


        // =============================================
        // TERMOS TÉCNICOS
        // =============================================

        termosTecnicos: [

            {

                en: "Towed alongside",

                pt: "Rebocado a contrabordo"

            },

            {

                en: "Pushed ahead",

                pt: "Empurrado pela proa"

            },

            {

                en: "Composite unit",

                pt: "Unidade composta"

            },

            {

                en: "Forward end",

                pt: "Extremidade de vante"

            },

            {

                en: "Sufficient cause",

                pt: "Causa suficiente"

            },

            {

                en: "Impracticable",

                pt: "Impraticável"

            },

            {

                en: "Vessel in distress",

                pt: "Embarcação em perigo"

            },

            {

                en: "Towline",

                pt: "Cabo de reboque"

            }

        ]

    };
    // =================================================
    // 12-D — VELEIROS MENORES QUE 7 M
    // E EMBARCAÇÕES A REMO
    //
    // COLREG — REGRA 25(d)(i) E (ii)
    // =================================================

    const COMPLEMENTOS_VELA_REMO = {


        // =============================================
        // SINAL ALTERNATIVO COMUM
        //
        // Não corresponde automaticamente
        // a uma luz circular da Regra 21(e).
        // =============================================

        sinalAlternativo: {

            id: "lanterna-branca-manual",

            nomePt:

                "Lanterna mostrando luz branca",

            nomeEn:

                "Electric torch or lighted lantern "
                + "showing a white light",

            cor: "branca",

            dispositivosAdmitidos: [

                "lanterna_eletrica",

                "lanterna_acesa"

            ],

            manterProntaParaUso: true,

            exibicaoPermanenteObrigatoria: false,

            exibicaoEmTempoSuficiente: true,

            finalidade:

                "Evitar abalroamento",

            aberturaAngularPrescrita: null,

            alcanceMinimoPrescrito: null,

            posicaoFixaPrescrita: null,

            tipoLuzRegra21: null,

            acionamentoManual: true,

            referencia: "Regra 25(d)",

            atencao:

                "A Regra 25(d) não determina "
                + "para essa lanterna um setor "
                + "angular, alcance luminoso ou "
                + "posição fixa de instalação."

        },


        // =============================================
        // REGRA 25(d)(i)
        // VELEIRO MENOR QUE 7 M
        // =============================================

        veleiroMenor7: {

            id: "vela-menor-7",

            nomePt:

                "Embarcação a vela menor que 7 m",

            nomeEn:

                "Sailing vessel of less than "
                + "7 metres in length",

            categoria: "vela",

            referencia: "Regra 25(d)(i)",

            comprimentoMaximoExclusivo: 7,

            condicoes: [

                "making_way",

                "underway_no_way"

            ],

            sinalizacaoConvencional: {

                obrigatoriedade: "se_praticavel",

                configuracoesAdmitidas: [

                    "vela",

                    "vela-lanterna-combinada"

                ],

                referencia: "Regra 25(d)(i)"

            },

            alternativa: {

                quando: {

                    exibicaoLuzesConvencionaisPraticavel:
                        false

                },

                sinal: "lanterna-branca-manual",

                obrigatoriedade: "obrigatoria",

                manterProntaParaUso: true,

                exibirEmTempoSuficiente: true

            },

            marcas: [],

            orientacao:

                "Uma embarcação a vela de "
                + "comprimento inferior a 7 m "
                + "deve, se praticável, exibir "
                + "as luzes prescritas nos "
                + "parágrafos (a) ou (b) "
                + "da Regra 25.",

            atencao:

                "Se não o fizer, deverá manter "
                + "pronta para uso uma lanterna "
                + "elétrica ou lanterna acesa "
                + "mostrando luz branca, que "
                + "deverá ser exibida a tempo "
                + "de evitar abalroamento."

        },


        // =============================================
        // REGRA 25(d)(ii)
        // EMBARCAÇÃO A REMO
        // =============================================

        embarcacaoRemo: {

            id: "embarcacao-remo",

            nomePt: "Embarcação a remo",

            nomeEn: "Vessel under oars",

            categoria: "remo",

            referencia: "Regra 25(d)(ii)",

            comprimentoMinimoPrescrito: null,

            comprimentoMaximoPrescrito: null,

            condicoes: [

                "making_way",

                "underway_no_way"

            ],

            sinalizacaoConvencional: {

                obrigatoriedade: "facultativa",

                configuracoesAdmitidas: [

                    "vela",

                    "vela-lanterna-combinada"

                ],

                respeitarLimitesDasConfiguracoes:
                    true,

                referencia: "Regra 25(d)(ii)"

            },

            alternativa: {

                quando: {

                    exibeLuzesConvencionais: false

                },

                sinal: "lanterna-branca-manual",

                obrigatoriedade: "obrigatoria",

                manterProntaParaUso: true,

                exibirEmTempoSuficiente: true

            },

            marcas: [],

            orientacao:

                "Uma embarcação a remo pode "
                + "exibir as luzes prescritas "
                + "na Regra 25 para embarcações "
                + "a vela.",

            atencao:

                "Caso não exiba essas luzes, "
                + "deverá manter pronta para "
                + "uso uma lanterna elétrica "
                + "ou lanterna acesa mostrando "
                + "luz branca, que deverá ser "
                + "exibida a tempo de evitar "
                + "abalroamento."

        },


        // =============================================
        // LIMITES E DISTINÇÕES NORMATIVAS
        // =============================================

        limites: {

            veleiroMenor7: {

                valor: 7,

                unidade: "m",

                operador: "<",

                referencia: "Regra 25(d)(i)"

            },

            lanternaCombinada: {

                valor: 20,

                unidade: "m",

                operador: "<",

                referencia: "Regra 25(b)"

            },

            embarcacaoRemo: {

                limiteComprimentoEspecifico: null,

                referencia: "Regra 25(d)(ii)"

            }

        },


        // =============================================
        // TERMOS TÉCNICOS
        // =============================================

        termosTecnicos: [

            {

                en: "Vessel under oars",

                pt: "Embarcação a remo"

            },

            {

                en: "If practicable",

                pt: "Se praticável"

            },

            {

                en: "Electric torch",

                pt: "Lanterna elétrica"

            },

            {

                en: "Lighted lantern",

                pt: "Lanterna acesa"

            },

            {

                en: "Ready at hand",

                pt: "Pronta para uso"

            },

            {

                en: "In sufficient time",

                pt: "Em tempo suficiente"

            },

            {

                en: "To prevent collision",

                pt: "Para evitar abalroamento"

            }

        ]

    };

       // =================================================
    // 12-E — EMBARCAÇÕES FORA DA ATIVIDADE ESPECÍFICA
    //
    // COLREG — REGRAS 26(e) E 29(b)
    // =================================================

    const COMPLEMENTOS_ATIVIDADE_OPERACIONAL = {


        // =============================================
        // REGRA 26(e)
        //
        // EMBARCAÇÃO NÃO ENGAJADA NA PESCA
        // =============================================

        pescaForaAtividade: {

            id: "pesca-fora-atividade",

            nomePt:

                "Embarcação pesqueira "
                + "não engajada na pesca",

            nomeEn:

                "Fishing vessel not engaged in fishing",

            categoria: "pesca",

            referencia: "Regra 26(e)",

            engajadaNaPesca: false,

            condicoes: [

                "making_way",

                "underway_no_way",

                "at_anchor",

                "aground"

            ],

            suprimirSinaisEspecificos: true,

            referenciaSinaisSuprimidos:

                "Regra 26",


            // =========================================
            // CONJUNTOS ESPECÍFICOS DA PESCA
            // =========================================

            conjuntosNaoAplicaveis: [

                "pesca_arrasto_luzes",

                "pesca_sem_arrasto_luzes",

                "pesca_marcas"

            ],

            suprimirSinaisAparelhoPesca: true,

            suprimirSinaisAdicionaisAnexoII: true,


            // =========================================
            // RESOLUÇÃO DA CONFIGURAÇÃO APLICÁVEL
            // =========================================

            resolverPor: [

                "tipoPropulsao",

                "comprimento",

                "condicaoOperacional",

                "demaisRegrasAplicaveis"

            ],

            configuracoesExemplificativas: [

                {

                    quando: {

                        tipoPropulsao: "mecanica",

                        condicao: "making_way"

                    },

                    incorporar: "propulsao-mecanica",

                    referencia: "Regra 23"

                },

                {

                    quando: {

                        tipoPropulsao: "mecanica",

                        condicao: "underway_no_way"

                    },

                    incorporar: "propulsao-mecanica",

                    referencia: "Regra 23"

                },

                {

                    quando: {

                        condicao: "at_anchor"

                    },

                    incorporar: "fundeada",

                    referencia: "Regra 30"

                },

                {

                    quando: {

                        condicao: "aground"

                    },

                    incorporar: "encalhada",

                    referencia: "Regra 30"

                }

            ],

            preservarOutrasRegrasAplicaveis: true,

            orientacao:

                "A embarcação, quando não engajada "
                + "na pesca, não deverá exibir as "
                + "luzes ou marcas prescritas na "
                + "Regra 26, mas somente aquelas "
                + "prescritas para uma embarcação "
                + "de seu comprimento.",

            atencao:

                "A classificação habitual da "
                + "embarcação como pesqueira não "
                + "autoriza, por si só, a exibição "
                + "dos sinais específicos de pesca."

        },


        // =============================================
        // REGRA 29(b)
        //
        // EMBARCAÇÃO DE PRATICAGEM FORA DE SERVIÇO
        // =============================================

        praticagemForaServico: {

            id: "praticagem-fora-servico",

            nomePt:

                "Embarcação de praticagem "
                + "fora de serviço",

            nomeEn:

                "Pilot vessel not engaged "
                + "on pilotage duty",

            categoria: "servico",

            referencia: "Regra 29(b)",

            emServicoPraticagem: false,

            condicoes: [

                "making_way",

                "underway_no_way",

                "at_anchor",

                "aground"

            ],

            suprimirSinaisEspecificos: true,

            referenciaSinaisSuprimidos:

                "Regra 29(a)(i)",

            conjuntosNaoAplicaveis: [

                "praticagem_luzes"

            ],


            // =========================================
            // RESOLUÇÃO DA CONFIGURAÇÃO APLICÁVEL
            // =========================================

            resolverPor: [

                "tipoPropulsao",

                "comprimento",

                "condicaoOperacional",

                "demaisRegrasAplicaveis"

            ],

            configuracoesExemplificativas: [

                {

                    quando: {

                        tipoPropulsao: "mecanica",

                        condicao: "making_way"

                    },

                    incorporar: "propulsao-mecanica",

                    referencia: "Regra 23"

                },

                {

                    quando: {

                        tipoPropulsao: "mecanica",

                        condicao: "underway_no_way"

                    },

                    incorporar: "propulsao-mecanica",

                    referencia: "Regra 23"

                },

                {

                    quando: {

                        condicao: "at_anchor"

                    },

                    incorporar: "fundeada",

                    referencia: "Regra 30"

                },

                {

                    quando: {

                        condicao: "aground"

                    },

                    incorporar: "encalhada",

                    referencia: "Regra 30"

                }

            ],

            preservarOutrasRegrasAplicaveis: true,

            orientacao:

                "Uma embarcação de praticagem, "
                + "quando não estiver em serviço "
                + "de praticagem, deverá exibir "
                + "as luzes ou marcas prescritas "
                + "para uma embarcação semelhante "
                + "de seu comprimento.",

            atencao:

                "O conjunto de luzes circulares "
                + "branca sobre vermelha identifica "
                + "a embarcação efetivamente "
                + "em serviço de praticagem."

        },


        // =============================================
        // TERMOS TÉCNICOS
        // =============================================

        termosTecnicos: [

            {

                en: "Engaged in fishing",

                pt: "Engajada na pesca"

            },

            {

                en: "Not engaged in fishing",

                pt: "Não engajada na pesca"

            },

            {

                en: "Pilot vessel",

                pt: "Embarcação de praticagem"

            },

            {

                en: "Engaged on pilotage duty",

                pt: "Em serviço de praticagem"

            },

            {

                en: "Not engaged on pilotage duty",

                pt: "Fora de serviço de praticagem"

            },

            {

                en: "A vessel of her length",

                pt: "Uma embarcação de seu comprimento"

            },

            {

                en: "A similar vessel of her length",

                pt: "Uma embarcação semelhante "
                    + "de seu comprimento"

            }

        ]

    };

       // =================================================
    // 12-F — EXCEÇÕES E ADAPTAÇÕES NORMATIVAS
    //
    // COLREG — REGRAS 27(g), 27(h) E 31
    // =================================================

    const EXCECOES_ADAPTACOES_NORMATIVAS = {


        // =============================================
        // REGRA 27(g)
        //
        // EMBARCAÇÕES MENORES QUE 12 METROS
        // =============================================

        dispensaRegra27: {

            referencia: "Regra 27(g)",

            comprimentoMaximoExclusivo: 12,

            unidade: "m",

            aplicaSeA: [

                "sem-governo",

                "manobra-restrita",

                "reboque-manobra-restrita",

                "dragagem",

                "varredura-minas"

            ],

            excecoes: {

                operacoesMergulho: {

                    id: "mergulho",

                    dispensaAplicavel: false,

                    comprimentoMinimoPrescrito: null,

                    referencia: "Regra 27(g)"

                }

            },


            // =========================================
            // ESCOPO DA DISPENSA
            // =========================================

            escopo: {

                regra: 27,

                abrangeLuzes: true,

                abrangeMarcas: true,

                abrangeDemaisRegras: false,

                eliminaObrigatoriedade: true,

                proibeExibicao: false,

                preservarOutrasRegrasAplicaveis: true

            },


            // =========================================
            // CONDIÇÕES DE APLICAÇÃO
            // =========================================

            requisitos: {

                comprimentoInferiorA12: true,

                engajadaEmOperacoesMergulho: false

            },

            avaliarAtividadeEfetiva: true,

            orientacao:

                "Embarcações de comprimento inferior "
                + "a 12 metros, exceto aquelas "
                + "engajadas em operações de mergulho, "
                + "não são obrigadas a exibir "
                + "as luzes e marcas prescritas "
                + "na Regra 27.",

            atencao:

                "A dispensa está limitada aos sinais "
                + "prescritos na Regra 27. "
                + "Não constitui dispensa geral "
                + "dos demais sinais regulamentares."

        },


        // =============================================
        // REGRA 27(e)
        //
        // CONFIGURAÇÃO ALTERNATIVA PARA MERGULHO
        // =============================================

        operacoesMergulho: {

            referencia: "Regra 27(e)",

            configuracaoExistente: "mergulho",

            dispensaRegra27g: false,

            comprimentoMaximoPrescrito: null,

            requisitoAlternativa: {

                            requisitoAlternativa: {

                dimensoesTornamImpraticavelExibirTodosSinaisRegra27d: true

            },

            },

            referenciaConfiguracaoPrincipal:

                "Regra 27(d)",

            configuracaoAlternativa: {

                conjuntos: [

                    "ram_luzes"

                ],

                marcas: [

                    marca(

                        "bandeira_alfa",

                        "melhor_visibilidade",

                        1,

                        "obrigatoria",

                        "Regra 27(e)(ii)"

                    )

                ],

                bandeiraAlfa: {

                    replicaRigida: true,

                    alturaMinima: 1,

                    unidade: "m",

                    visibilidadeEmTodasDirecoes: true,

                    referencia: "Regra 27(e)(ii)"

                }

            },

            orientacao:

                "Quando as dimensões da embarcação "
                + "engajada em operações de mergulho "
                + "tornarem impraticável a exibição "
                + "de todas as luzes e marcas "
                + "prescritas na Regra 27(d), "
                + "deverá ser utilizada a configuração "
                + "prescrita na Regra 27(e).",

            atencao:

                "A configuração alternativa "
                + "não depende de um limite fixo "
                + "de comprimento de 12 metros, "
                + "mas da impraticabilidade decorrente "
                + "das dimensões da embarcação."

        },


        // =============================================
        // REGRA 27(h)
        //
        // DISTINÇÃO DOS SINAIS DE SOCORRO
        // =============================================

        distincaoSinaisSocorro: {

            referencia: "Regra 27(h)",

            sinaisRegra27SaoSinaisSocorro: false,

            referenciaSinaisSocorro: "Anexo IV",

            orientacao:

                "Os sinais prescritos na Regra 27 "
                + "não são sinais de embarcações "
                + "em perigo e necessitando "
                + "de assistência. Esses sinais "
                + "constam do Anexo IV."

        },


        // =============================================
        // REGRA 31
        //
        // HIDROAVIÕES E WIG CRAFT
        // =============================================

        adaptacaoRegra31: {

            referencia: "Regra 31",

            nomePt:

                "Hidroaviões e embarcações WIG",

            nomeEn:

                "Seaplanes and WIG craft",

            aplicaSeA: [

                "hidroaviao",

                "wig-craft"

            ],

            escopo: {

                parte: "C",

                abrangeLuzes: true,

                abrangeMarcas: true,

                abrangeCaracteristicas: true,

                abrangePosicionamento: true

            },


            // =========================================
            // CONDIÇÃO PARA ADAPTAÇÃO
            // =========================================

            requisitos: {

                exigeImpraticabilidade: true,

                admiteImpraticabilidadeCaracteristicas:
                    true,

                admiteImpraticabilidadePosicionamento:
                    true,

                exigeImpraticabilidadeSimultanea:
                    false

            },


            // =========================================
            // CRITÉRIO NORMATIVO
            // =========================================

            criterioAdaptacao: {

                exibicaoAlternativaObrigatoria: true,

                maximaSemelhancaCaracteristicas: true,

                maximaSemelhancaPosicionamento: true,

                configuraSinalAlternativoUnico: false,

                permiteDispensaGeral: false,

                exigeAvaliacaoIndividual: true

            },


            // =========================================
            // HIDROAVIÃO
            // =========================================

            hidroaviao: {

                id: "hidroaviao",

                nomePt: "Hidroavião",

                nomeEn: "Seaplane",

                categoria: "hidroaviao",

                referencia: "Regra 31",

                configuracaoAlternativaFixa: null,

                exigeAvaliacaoCaracteristicas: true,

                exigeAvaliacaoPosicionamento: true

            },


            // =========================================
            // WIG CRAFT
            // =========================================

            wigCraft: {

                id: "wig-craft",

                nomePt: "Embarcação WIG",

                nomeEn: "Wing-in-ground craft",

                configuracaoExistente: "wig-craft",

                referencia: "Regra 31",

                referenciasComplementares: [

                    "Regra 3(m)",

                    "Regra 23(c)"

                ],

                preservarRegra23c: true,

                configuracaoAlternativaFixa: null,

                exigeAvaliacaoCaracteristicas: true,

                exigeAvaliacaoPosicionamento: true

            },


            // =========================================
            // TEXTO NORMATIVO
            // =========================================

            textoEn:

                "Where it is impracticable for a "
                + "seaplane or a WIG craft to exhibit "
                + "lights and shapes of the "
                + "characteristics or in the positions "
                + "prescribed in the Rules of this "
                + "Part she shall exhibit lights "
                + "and shapes as closely similar "
                + "in characteristics and position "
                + "as is possible.",

            textoPt:

                "Quando for impraticável para um "
                + "hidroavião ou uma embarcação WIG "
                + "exibir luzes e marcas com as "
                + "características ou nas posições "
                + "prescritas nas Regras desta Parte, "
                + "deverá exibir luzes e marcas "
                + "tão semelhantes quanto possível "
                + "em características e posição.",

            atencao:

                "A Regra 31 não estabelece "
                + "uma configuração alternativa "
                + "universal. A adaptação deverá "
                + "considerar as características "
                + "e posições dos sinais prescritos."

        },


        // =============================================
        // TERMOS TÉCNICOS
        // =============================================

        termosTecnicos: [

            {

                en: "Shall not be required",

                pt: "Não será obrigatório"

            },

            {

                en: "Diving operations",

                pt: "Operações de mergulho"

            },

            {

                en: "Rigid replica",

                pt: "Réplica rígida"

            },

            {

                en: "All-round visibility",

                pt: "Visibilidade em todas as direções"

            },

            {

                en: "Seaplane",

                pt: "Hidroavião"

            },

            {

                en: "Wing-in-ground craft",

                pt: "Embarcação WIG"

            },

            {

                en: "As closely similar as is possible",

                pt: "Tão semelhante quanto possível"

            },

            {

                en: "Characteristics and position",

                pt: "Características e posição"

            }

        ]

    };

       // =================================================
    // 12-G — ANEXO I
    //
    // BLOCO 1
    // DEFINIÇÃO, POSICIONAMENTO VERTICAL
    // E ESPAÇAMENTO DAS LUZES
    //
    // COLREG — CONSOLIDATED EDITION 2018
    // ANNEX I — SECTIONS 1 AND 2
    //
    // CONTEÚDO PROGRAMÁTICO PSCPP: 39.1.6
    // =================================================

    const ANEXO_I_POSICIONAMENTO_VERTICAL = {

        referencia:

            "COLREG — Anexo I, seções 1 e 2",

        unidadeDimensional: "m",


        // =============================================
        // SEÇÃO 1 — DEFINIÇÃO
        // =============================================

        definicao: {

            referencia: "Anexo I, seção 1",

            alturaAcimaCasco: {

                nomeEn: "Height above the hull",

                nomePt: "Altura acima do casco",

                referenciaVertical:

                    "conves_continuo_mais_elevado",

                medirVerticalmenteAbaixoDaLuz: true,

                textoEn:

                    "The term 'height above the hull' "
                    + "means height above the uppermost "
                    + "continuous deck. This height "
                    + "shall be measured from the "
                    + "position vertically beneath "
                    + "the location of the light.",

                textoPt:

                    "A expressão altura acima do "
                    + "casco significa a altura "
                    + "acima do convés contínuo "
                    + "mais elevado. Essa altura "
                    + "deverá ser medida a partir "
                    + "da posição verticalmente "
                    + "abaixo da localização da luz."

            },

            referenciasDimensionais: {

                casco:

                    "conves_continuo_mais_elevado",

                borda:

                    "gunwale",

                nivelMar:

                    "sea_level"

            }

        },


        // =============================================
        // SEÇÃO 2(a)(i)
        //
        // LUZ DE MASTRO DE VANTE
        // PROPULSÃO MECÂNICA >= 20 M
        // =============================================

        mastroVante20OuMais: {

            referencia: "Anexo I, seção 2(a)(i)",

            categoria: "propulsao",

            comprimentoMinimo: 20,

            aplicaSeALuzUnica: true,

            aplicaSeALuzVante: true,

            referenciaVertical:

                "conves_continuo_mais_elevado",

            alturaMinimaBase: 6,

            bocaLimiteBase: 6,

            considerarBoca: true,

            limiteSuperiorAlturaMinima: 12,

            alturaMaximaPermitida: null,

            formulaDidatica:

                "Math.min(12, Math.max(6, boca))",

            atencao:

                "O valor de 12 metros limita "
                + "a altura mínima exigida, "
                + "não a altura máxima permitida."

        },


        // =============================================
        // SEÇÃO 2(a)(ii)
        //
        // SEPARAÇÃO VERTICAL DOS MASTROS
        // =============================================

        separacaoMastros: {

            referencia: "Anexo I, seção 2(a)(ii)",

            categoria: "propulsao",

            comprimentoMinimo: 20,

            quantidadeLuzesMastro: 2,

            luzSuperior: "mastro_re",

            luzInferior: "mastro_vante",

            separacaoVerticalMinima: 4.5

        },


        // =============================================
        // SEÇÃO 2(b)
        //
        // SEPARAÇÃO VISUAL DAS LUZES DE MASTRO
        // =============================================

        separacaoVisualMastros: {

            referencia: "Anexo I, seção 2(b)",

            categoria: "propulsao",

            distanciaObservador: 1000,

            referenciaDistancia:

                "roda_proa",

            alturaObservador:

                "nivel_mar",

            considerarTrim: true,

            todasCondicoesNormaisTrim: true,

            luzReVisivelAcimaVante: true,

            luzesVisualmenteSeparadas: true,

            exigeValidacaoGeometrica: true,

            atencao:

                "O atendimento à separação "
                + "vertical dimensional não "
                + "substitui a verificação "
                + "da separação visual exigida "
                + "pela seção 2(b)."

        },


        // =============================================
        // SEÇÃO 2(c)
        //
        // PROPULSÃO MECÂNICA
        // DE 12 A MENOS DE 20 M
        // =============================================

        mastro12A20: {

            referencia: "Anexo I, seção 2(c)",

            categoria: "propulsao",

            comprimentoMinimo: 12,

            comprimentoMaximoExclusivo: 20,

            alturaMinima: 2.5,

            referenciaVertical: "borda"

        },


        // =============================================
        // SEÇÃO 2(d)
        //
        // PROPULSÃO MECÂNICA MENOR QUE 12 M
        // =============================================

        mastroMenor12: {

            referencia: "Anexo I, seção 2(d)",

            categoria: "propulsao",

            comprimentoMaximoExclusivo: 12,

            permiteLuzSuperiorAbaixoDe2_5m: true,

            referenciaVertical: "borda",

            separacaoAcimaBordos: {

                minima: 1,

                configuracoes: [

                    {

                        luzSuperior: "mastro",

                        luzesPresentes: [

                            "boreste",

                            "bombordo",

                            "alcancado"

                        ]

                    },

                    {

                        luzSuperior: "circular_branca",

                        luzesPresentes: [

                            "boreste",

                            "bombordo"

                        ],

                        referencia:

                            "Regra 23(d)(i)"

                    }

                ]

            },

            notaBibliografica:

                "A publicação fornecida menciona "
                + "a Regra 23(c)(i) nesta seção. "
                + "A disposição correspondente "
                + "à luz circular branca encontra-se "
                + "na Regra 23(d)(i) da estrutura "
                + "atual da Regra 23."

        },


        // =============================================
        // SEÇÃO 2(e)
        //
        // LUZES DE MASTRO DE REBOQUE E EMPURRA
        // =============================================

        mastrosReboqueEmpurra: {

            referencia: "Anexo I, seção 2(e)",

            aplicaSeA: [

                "rebocador-popa",

                "empurra-contrabordo",

                "reboque-manobra-restrita"

            ],

            quantidadeLuzesGrupo: [

                2,

                3

            ],

            umaLuzNaPosicaoMastroConvencional: true,

            posicoesAdmitidas: [

                "mastro_vante",

                "mastro_re"

            ],

            grupoNoMastroRe: {

                considerarLuzMaisBaixa: true,

                separacaoMinimaAcimaMastroVante: 4.5

            }

        },


        // =============================================
        // SEÇÃO 2(f)(i)
        //
        // POSICIONAMENTO EM RELAÇÃO
        // ÀS DEMAIS LUZES E OBSTRUÇÕES
        // =============================================

        mastrosLivresObstrucoes: {

            referencia: "Anexo I, seção 2(f)(i)",

            referenciaLuzes: "Regra 23(a)",

            acimaDemaisLuzes: true,

            livresDemaisLuzes: true,

            livresObstrucoes: true,

            admiteExcecao: true,

            referenciaExcecao:

                "Anexo I, seção 2(f)(ii)"

        },


        // =============================================
        // SEÇÃO 2(f)(ii)
        //
        // POSICIONAMENTO ALTERNATIVO RAM E CBD
        // =============================================

        posicionamentoAlternativoRamCbd: {

            referencia: "Anexo I, seção 2(f)(ii)",

            referenciasSinais: [

                "Regra 27(b)(i)",

                "Regra 28"

            ],

            conjuntosAplicaveis: [

                "ram_luzes",

                "cbd_luzes"

            ],

            exigeImpraticabilidadePosicaoInferior:
                true,

            alternativas: [

                {

                    posicao:

                        "acima_mastro_re"

                },

                {

                    posicao:

                        "entre_mastros_vante_re",

                    exigeCumprimentoSecao3c: true,

                    referencia:

                        "Anexo I, seção 3(c)"

                }

            ]

        },


        // =============================================
        // SEÇÃO 2(g)
        //
        // ALTURA DAS LUZES DE BORDOS
        // =============================================

        alturaLuzesBordos: {

            referencia: "Anexo I, seção 2(g)",

            categoria: "propulsao",

            tiposLuzes: [

                "boreste",

                "bombordo"

            ],

            referenciaVertical:

                "conves_continuo_mais_elevado",

            proporcaoMaximaAlturaMastroVante: 0.75,

            alturaMinimaNumerica: null,

            impedirInterferenciaLuzesConves: true,

            formulaDidatica:

                "alturaMastroVante * 0.75"

        },


        // =============================================
        // SEÇÃO 2(h)
        //
        // LANTERNA COMBINADA DE BORDOS
        // =============================================

        lanternaCombinadaBordos: {

            referencia: "Anexo I, seção 2(h)",

            categoria: "propulsao",

            comprimentoMaximoExclusivo: 20,

            separacaoMinimaAbaixoMastro: 1

        },


        // =============================================
        // SEÇÃO 2(i)
        //
        // GRUPOS DE DUAS OU TRÊS LUZES
        // EM LINHA VERTICAL
        // =============================================

        gruposVerticais: {

            referencia: "Anexo I, seção 2(i)",

            quantidadesAplicaveis: [

                2,

                3

            ],

            faixas: [

                {

                    comprimentoMinimo: 20,

                    comprimentoMaximoExclusivo: null,

                    separacaoMinima: 2,

                    alturaMinimaLuzInferior: 4,

                    referenciaVertical:

                        "conves_continuo_mais_elevado",

                    excecaoAlturaMinima:

                        "quando_luz_reboque_exigida",

                    referencia:

                        "Anexo I, seção 2(i)(i)"

                },

                {

                    comprimentoMinimo: 0,

                    comprimentoMaximoExclusivo: 20,

                    separacaoMinima: 1,

                    alturaMinimaLuzInferior: 2,

                    referenciaVertical:

                        "borda",

                    excecaoAlturaMinima:

                        "quando_luz_reboque_exigida",

                    referencia:

                        "Anexo I, seção 2(i)(ii)"

                }

            ],

            tresLuzes: {

                espacamentoIgual: true,

                referencia:

                    "Anexo I, seção 2(i)(iii)"

            },

            atencao:

                "A exceção relativa à luz de "
                + "reboque incide sobre a altura "
                + "mínima da luz inferior, "
                + "não sobre o espaçamento mínimo "
                + "entre as luzes."

        },


        // =============================================
        // SEÇÃO 2(j)
        //
        // LUZES CIRCULARES DE PESCA
        // =============================================

        alturaLuzesPesca: {

            referencia: "Anexo I, seção 2(j)",

            aplicaSeA: [

                "pesca-arrasto",

                "pesca-sem-arrasto"

            ],

            conjuntosAplicaveis: [

                "pesca_arrasto_luzes",

                "pesca_sem_arrasto_luzes"

            ],

            considerarLuzCircularInferior: true,

            referenciaAltura:

                "luzes_bordos",

            multiplicadorMinimoEspacamento: 2,

            formulaDidatica:

                "2 * espacamentoLuzesPesca"

        },


        // =============================================
        // SEÇÃO 2(k)
        //
        // LUZES DE FUNDEIO
        // =============================================

        alturaLuzesFundeio: {

            referencia: "Anexo I, seção 2(k)",

            referenciaSinais: "Regra 30(a)(i)",

            configuracao: "fundeada",

            quandoDuasLuzes: {

                luzSuperior: "fundeio_vante",

                luzInferior: "fundeio_re",

                separacaoVerticalMinima: 4.5

            },

            embarcacoes50OuMais: {

                comprimentoMinimo: 50,

                alturaMinimaLuzVante: 6,

                referenciaVertical:

                    "conves_continuo_mais_elevado"

            }

        },


        // =============================================
        // TERMOS TÉCNICOS
        // =============================================

        termosTecnicos: [

            {

                en: "Height above the hull",

                pt: "Altura acima do casco"

            },

            {

                en: "Uppermost continuous deck",

                pt: "Convés contínuo mais elevado"

            },

            {

                en: "Gunwale",

                pt: "Borda"

            },

            {

                en: "Breadth",

                pt: "Boca"

            },

            {

                en: "Forward masthead light",

                pt: "Luz de mastro de vante"

            },

            {

                en: "After masthead light",

                pt: "Luz de mastro de ré"

            },

            {

                en: "Vertical separation",

                pt: "Separação vertical"

            },

            {

                en: "Trim",

                pt: "Trim ou compasso"

            },

            {

                en: "Stem",

                pt: "Roda de proa"

            },

            {

                en: "Sea level",

                pt: "Nível do mar"

            },

            {

                en: "Deck lights",

                pt: "Luzes de convés"

            },

            {

                en: "Equally spaced",

                pt: "Igualmente espaçadas"

            }

        ]

    };
    // =================================================
    // 13 — COBERTURA NORMATIVA
    //
    // Evita que configurações ainda não
    // implementadas sejam consideradas completas.
    // =================================================

    const COBERTURA = {

        regra20: "base-implementada",

        regra21: "base-implementada",

        regra22: "base-implementada",

        regra23: "parcial",

        regra24: "parcial",

        regra25: "parcial",

        regra26: "parcial",

        regra27: "base-implementada",

        regra28: "base-implementada",

        regra29: "parcial",

        regra30: "base-implementada",

        regra31: "pendente",

        anexo1: "pendente",

        anexo2: "pendente",

        normam202: "pendente"

    };


    // =================================================
    // 14 — PENDÊNCIAS PARA EXPANSÃO
    // =================================================

    const PENDENCIAS = [

        {

            referencia: "Regra 23(d)(iii)",

            assunto:
                "Deslocamento das luzes em embarcações menores que 12 m"

        },

        {

            referencia: "Regra 24(f)",

            assunto:
                "Sinalização de grupos de embarcações como uma unidade"

        },

        {

            referencia: "Regra 24(g)",

            assunto:
                "Objetos e embarcações pouco visíveis parcialmente submersos"

        },

        {

            referencia: "Regra 24(h) e (i)",

            assunto:
                "Impraticabilidade de exibição dos sinais e reboque de assistência"

        },

        {

            referencia: "Regra 25(d)",

            assunto:
                "Embarcações a remo e veleiros menores que 7 m"

        },

        {

            referencia: "Regra 26(d) e Anexo II",

            assunto:
                "Sinais adicionais de pesca em proximidade"

        },

        {

            referencia: "Regra 26(e)",

            assunto:
                "Embarcação pesqueira não engajada na pesca"

        },

        {

            referencia: "Regra 29(b)",

            assunto:
                "Embarcação de praticagem fora de serviço"

        },

        {

            referencia: "Regra 31",

            assunto:
                "Hidroaviões e WIG craft — impraticabilidade"

        },

        {

            referencia: "Anexo I",

            assunto:
                "Dimensões, posicionamento, intensidade e tolerâncias"

        },

        {

            referencia: "NORMAM-202 — Capítulo 11",

            assunto:
                "Configurações especiais para navegação interior"

        }

    ];


    // =================================================
    // 15 — PROTEÇÃO DO BANCO DE DADOS
    //
    // Impede alterações acidentais durante
    // a execução dos simuladores.
    // =================================================

    function congelarProfundamente(objeto) {

        if (

            objeto === null ||

            typeof objeto !== "object" ||

            Object.isFrozen(objeto)

        ) {

            return objeto;

        }


        Object.values(objeto).forEach(

            congelarProfundamente

        );


        return Object.freeze(objeto);

    }


    // =================================================
    // 16 — INTERFACE PÚBLICA
    // =================================================

    window.COLREG_LUZES_DADOS =

        congelarProfundamente({

            metadados: METADADOS,

            convencaoAngular: CONVENCAO_ANGULAR,

            cores: CORES,

            tiposLuzes: TIPOS_LUZES,

            alcances: ALCANCES,

            alcancesEspeciais: ALCANCES_ESPECIAIS,

            marcas: MARCAS,

            condicoes: CONDICOES,

            observacao: OBSERVACAO,

            conjuntos: CONJUNTOS,

            embarcacoes: EMBARCACOES,

                        limites: LIMITES,

            posicionamentoAlternativo:
                POSICIONAMENTO_ALTERNATIVO,

            objetosParcialmenteSubmersos:
                OBJETOS_PARCIALMENTE_SUBMERSOS,

            complementosReboque:
                COMPLEMENTOS_REBOQUE,

            complementosVelaRemo:
                COMPLEMENTOS_VELA_REMO,

            complementosAtividadeOperacional:
                COMPLEMENTOS_ATIVIDADE_OPERACIONAL,

            excecoesAdaptacoesNormativas:
                EXCECOES_ADAPTACOES_NORMATIVAS,

            anexoIPosicionamentoVertical:
                ANEXO_I_POSICIONAMENTO_VERTICAL,

            cobertura: COBERTURA,

            pendencias: PENDENCIAS

        });


    console.info(

        "COLREG — Banco de Luzes e Marcas v1.0 carregado.",

        {

            tiposLuzes:
                Object.keys(TIPOS_LUZES).length,

            marcas:
                Object.keys(MARCAS).length,

            configuracoes:
                EMBARCACOES.length,

            faixasAlcance:
                ALCANCES.length

        }

    );


})();


/* =====================================================
   FIM DO ARQUIVO

   LUZES-MARCAS-DADOS.JS — VERSÃO 1.0

   BRIDGE TRAINER PSCPP

   RIPEAM INTERACTIVE TRAINER
===================================================== */
