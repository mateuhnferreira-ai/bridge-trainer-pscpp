/* =====================================================
   BRIDGE TRAINER PSCPP

   RIPEAM INTERACTIVE TRAINER

   MÓDULO 02 — LUZES E MARCAS

   LUZES-MARCAS.JS — VERSÃO 1.0

   Navigation Lights and Shapes Simulator

   Disciplina: navegacao
   Aula: colreg

   Dependências:

   - luzes-marcas-dados.js
   - luzes-marcas.css
   - colreg-navigation.js

   PARTE 1 — INFRAESTRUTURA DO MOTOR
===================================================== */


(function () {

    "use strict";


    // =================================================
    // 01 — CONFIGURAÇÕES PERMANENTES
    // =================================================

    const CONFIG = Object.freeze({

        versao: "1.0",

        disciplina: "navegacao",

        aula: "colreg",

        modulo: "luzes-marcas",

        elementoRaiz: "colreg-luzes-marcas",

        configuracaoInicial: "propulsao-mecanica",

        comprimentoInicial: 100,

        condicaoInicial: "making_way",

        observacaoInicial: "noite",

        anguloInicial: 45,

        toleranciaNumerica: 0.000000001,

        chavePreferencias:
            "bridgeTrainerPSCPP_colreg_luzes_marcas"

    });


    // =================================================
    // 02 — VARIÁVEIS INTERNAS
    // =================================================

    let DADOS = null;

    let raizModulo = null;

    let inicializado = false;

    let resultadoAtual = null;

    let controladorEventos = null;


    const elementos = {};


    const indiceEmbarcacoes = new Map();


    const indiceTiposLuzes = new Map();


    const indiceMarcas = new Map();


    // =================================================
    // 03 — ESTADO INICIAL DO SIMULADOR
    // =================================================

    function criarEstadoInicial() {

        return {

            embarcacao:
                CONFIG.configuracaoInicial,

            comprimento:
                CONFIG.comprimentoInicial,

            condicao:
                CONFIG.condicaoInicial,

            observacao:
                CONFIG.observacaoInicial,

            angulo:
                CONFIG.anguloInicial,

            comprimentoReboque: 150,

            aparelhoPesca: 100,

            velocidadeMaxima: null,

            existeObstrucao: false,

            ladoObstruido: "bombordo",

            modoOperacional: null,

            exibirFacultativas: false,

            bordosPraticaveis: true,

            alternativaFundeio: "uma-luz",

            foraAreasNavegacaoNormal: false,

            foraCanalEstreito: false,

            foraViaNavegavel: false,

            foraFundeadouro: false,

            afastadaDessasAreas: false,

            exibirSetores: true,

            exibirSinaisNaoVisiveis: true,

            exibirLuzesDuranteDia: false,

            exibirIluminacaoConves: false,

            idioma: "pt",

            abaAtiva: "simulador"

        };

    }


    let estado = criarEstadoInicial();


    // =================================================
    // 04 — ESTADO DO TREINAMENTO
    // =================================================

    function criarEstadoTreinamento() {

        return {

            ativo: false,

            questaoAtual: null,

            respondida: false,

            total: 0,

            acertos: 0,

            erros: 0,

            sequenciaAtual: 0,

            melhorSequencia: 0,

            historico: []

        };

    }


    let treinamento =
        criarEstadoTreinamento();


    // =================================================
    // 05 — DIAGNÓSTICO INTERNO
    // =================================================

    const diagnostico = {

        erros: [],

        avisos: [],

        bancoCarregado: false,

        bancoValidado: false,

        interfaceLocalizada: false,

        interfaceInicializada: false

    };


    function registrarErro(mensagem) {

        diagnostico.erros.push(mensagem);

        console.error(

            "[COLREG — Luzes e Marcas]",

            mensagem

        );

    }


    function registrarAviso(mensagem) {

        if (

            !diagnostico.avisos.includes(
                mensagem
            )

        ) {

            diagnostico.avisos.push(
                mensagem
            );

        }


        console.warn(

            "[COLREG — Luzes e Marcas]",

            mensagem

        );

    }


    // =================================================
    // 06 — FUNÇÕES UTILITÁRIAS
    // =================================================

    function possuiPropriedade(objeto, chave) {

        return (

            objeto !== null &&

            typeof objeto === "object" &&

            Object.prototype.hasOwnProperty.call(

                objeto,

                chave

            )

        );

    }


    function numeroValido(valor) {

        if (

            typeof valor !== "number" &&

            typeof valor !== "string"

        ) {

            return false;

        }


        if (

            typeof valor === "string" &&

            valor.trim() === ""

        ) {

            return false;

        }


        return Number.isFinite(

            Number(valor)

        );

    }


    function converterNumero(

        valor,

        alternativa = null

    ) {

        if (!numeroValido(valor)) {

            return alternativa;

        }


        return Number(valor);

    }


    function limitarNumero(

        valor,

        minimo,

        maximo

    ) {

        return Math.min(

            maximo,

            Math.max(

                minimo,

                valor

            )

        );

    }


    function copiarDados(objeto) {

        if (objeto === undefined) {

            return undefined;

        }


        return JSON.parse(

            JSON.stringify(objeto)

        );

    }


    function normalizarTexto(texto) {

        return String(texto ?? "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .toLowerCase()

            .trim();

    }


    function escaparHTML(texto) {

        return String(texto ?? "")

            .replace(/&/g, "&amp;")

            .replace(/</g, "&lt;")

            .replace(/>/g, "&gt;")

            .replace(/"/g, "&quot;")

            .replace(/'/g, "&#39;");

    }


    function formatarNumero(

        valor,

        casasDecimais = 1

    ) {

        if (!numeroValido(valor)) {

            return "—";

        }


        return Number(valor).toLocaleString(

            estado.idioma === "en"
                ? "en-US"
                : "pt-BR",

            {

                minimumFractionDigits: 0,

                maximumFractionDigits:
                    casasDecimais

            }

        );

    }


    // =================================================
    // 07 — CARREGAMENTO DO BANCO DE DADOS
    // =================================================

    function carregarBancoDados() {

        if (

            !window.COLREG_LUZES_DADOS ||

            typeof window.COLREG_LUZES_DADOS
                !== "object"

        ) {

            registrarErro(

                "Banco COLREG_LUZES_DADOS não localizado. Verifique o carregamento de luzes-marcas-dados.js."

            );

            return false;

        }


        DADOS = window.COLREG_LUZES_DADOS;


        diagnostico.bancoCarregado = true;


        return true;

    }


    // =================================================
    // 08 — VALIDAÇÃO DOS REGISTROS DE SINAIS
    // =================================================

    function validarRegistroSinal(

        sinal,

        origem

    ) {

        if (

            !sinal ||

            typeof sinal !== "object"

        ) {

            registrarErro(

                "Registro de sinal inválido: " +
                origem

            );

            return false;

        }


        const tipoLuz = possuiPropriedade(

            DADOS.tiposLuzes,

            sinal.tipo

        );


        const tipoMarca = possuiPropriedade(

            DADOS.marcas,

            sinal.tipo

        );


        if (!tipoLuz && !tipoMarca) {

            registrarErro(

                "Tipo de sinal desconhecido: " +

                sinal.tipo +

                " — " +

                origem

            );

            return false;

        }


        if (

            typeof sinal.posicao !== "string" ||

            sinal.posicao.trim() === ""

        ) {

            registrarErro(

                "Posição de sinal inválida: " +

                origem

            );

            return false;

        }


        if (

            !Number.isInteger(sinal.ordem) ||

            sinal.ordem < 1

        ) {

            registrarErro(

                "Ordem vertical inválida: " +

                origem

            );

            return false;

        }


        const obrigatoriedades = [

            "obrigatoria",

            "facultativa",

            "se_praticavel"

        ];


        if (

            !obrigatoriedades.includes(

                sinal.obrigatoriedade

            )

        ) {

            registrarErro(

                "Obrigatoriedade desconhecida: " +

                origem

            );

            return false;

        }


        return true;

    }


    // =================================================
    // 09 — VALIDAÇÃO DOS SETORES ANGULARES
    // =================================================

    function validarSetores(tipoLuz) {

        if (

            !Array.isArray(tipoLuz.setores) ||

            tipoLuz.setores.length === 0

        ) {

            return false;

        }


        let aberturaTotal = 0;

        let fimAnterior = -1;


        const setoresOrdenados =

            [...tipoLuz.setores].sort(

                (a, b) => a[0] - b[0]

            );


        for (

            const setor of setoresOrdenados

        ) {

            if (

                !Array.isArray(setor) ||

                setor.length !== 2

            ) {

                return false;

            }


            const [inicio, fim] = setor;


            if (

                !Number.isFinite(inicio) ||

                !Number.isFinite(fim) ||

                inicio < 0 ||

                fim > 360 ||

                inicio >= fim ||

                inicio < fimAnterior

            ) {

                return false;

            }


            aberturaTotal += fim - inicio;

            fimAnterior = fim;

        }


        if (

            !Number.isFinite(tipoLuz.abertura)

        ) {

            return false;

        }


        if (

            tipoLuz.circular &&

            tipoLuz.abertura !== 360

        ) {

            return false;

        }


        return (

            Math.abs(

                aberturaTotal -

                tipoLuz.abertura

            ) <= CONFIG.toleranciaNumerica

        );

    }


    // =================================================
    // 10 — VALIDAÇÃO DO BANCO DE DADOS
    // =================================================

    function validarBancoDados() {

        if (!DADOS) {

            return false;

        }


        const errosIniciais =
            diagnostico.erros.length;


        const camposObrigatorios = [

            "metadados",

            "convencaoAngular",

            "cores",

            "tiposLuzes",

            "alcances",

            "alcancesEspeciais",

            "marcas",

            "condicoes",

            "observacao",

            "conjuntos",

            "embarcacoes",

            "limites",

            "cobertura",

            "pendencias"

        ];


        for (

            const campo of camposObrigatorios

        ) {

            if (

                !possuiPropriedade(DADOS, campo)

            ) {

                registrarErro(

                    "Campo obrigatório ausente: " +

                    campo

                );

            }

        }


        if (

            diagnostico.erros.length >

            errosIniciais

        ) {

            return false;

        }


        if (

            !Array.isArray(DADOS.embarcacoes) ||

            !Array.isArray(DADOS.alcances) ||

            !Array.isArray(DADOS.pendencias)

        ) {

            registrarErro(

                "Estrutura de listas do banco inválida."

            );

            return false;

        }


        const camposObjeto = [

            "metadados",

            "convencaoAngular",

            "cores",

            "tiposLuzes",

            "alcancesEspeciais",

            "marcas",

            "condicoes",

            "observacao",

            "conjuntos",

            "limites",

            "cobertura"

        ];


        for (const campo of camposObjeto) {

            if (

                !DADOS[campo] ||

                typeof DADOS[campo] !== "object" ||

                Array.isArray(DADOS[campo])

            ) {

                registrarErro(

                    "Estrutura inválida: " + campo

                );

            }

        }


        if (

            diagnostico.erros.length >

            errosIniciais

        ) {

            return false;

        }


        // ---------------------------------------------
        // 10.1 — Tipos de luzes
        // ---------------------------------------------

        for (

            const [id, tipo] of

            Object.entries(DADOS.tiposLuzes)

        ) {

            if (

                !tipo ||

                tipo.id !== id ||

                !possuiPropriedade(

                    DADOS.cores,

                    tipo.cor

                ) ||

                !validarSetores(tipo)

            ) {

                registrarErro(

                    "Tipo de luz inválido: " + id

                );

            }

        }


        // ---------------------------------------------
        // 10.2 — Marcas diurnas
        // ---------------------------------------------

        for (

            const [id, marca] of

            Object.entries(DADOS.marcas)

        ) {

            if (

                !marca ||

                marca.id !== id ||

                !marca.geometria

            ) {

                registrarErro(

                    "Marca diurna inválida: " + id

                );

            }

        }


        // ---------------------------------------------
        // 10.3 — Conjuntos de sinais
        // ---------------------------------------------

        for (

            const [id, conjunto] of

            Object.entries(DADOS.conjuntos)

        ) {

            if (!Array.isArray(conjunto)) {

                registrarErro(

                    "Conjunto inválido: " + id

                );

                continue;

            }


            conjunto.forEach(

                sinal => validarRegistroSinal(

                    sinal,

                    id

                )

            );

        }


        // ---------------------------------------------
        // 10.4 — Identificadores das embarcações
        // ---------------------------------------------

        const ids = new Set();


        for (

            const embarcacao of DADOS.embarcacoes

        ) {

            if (

                !embarcacao ||

                typeof embarcacao.id !== "string" ||

                !embarcacao.id.trim()

            ) {

                registrarErro(

                    "Embarcação sem identificador válido."

                );

                continue;

            }


            if (ids.has(embarcacao.id)) {

                registrarErro(

                    "Identificador duplicado: " +

                    embarcacao.id

                );

            }


            ids.add(embarcacao.id);

        }


        // ---------------------------------------------
        // 10.5 — Referências entre configurações
        // ---------------------------------------------

        for (

            const embarcacao of DADOS.embarcacoes

        ) {

            if (!embarcacao?.id) {

                continue;

            }


            if (

                embarcacao.herda &&

                !ids.has(embarcacao.herda)

            ) {

                registrarErro(

                    "Herança inexistente: " +

                    embarcacao.id

                );

            }


            if (

                embarcacao.alternativaDe &&

                !ids.has(embarcacao.alternativaDe)

            ) {

                registrarErro(

                    "Configuração alternativa sem referência: " +

                    embarcacao.id

                );

            }


            for (

                const conjunto of

                embarcacao.conjuntosBase || []

            ) {

                if (

                    !possuiPropriedade(

                        DADOS.conjuntos,

                        conjunto

                    )

                ) {

                    registrarErro(

                        "Conjunto-base inexistente: " +

                        conjunto

                    );

                }

            }


            for (

                const campo of [

                    "luzes",

                    "marcas",

                    "luzesFacultativas"

                ]

            ) {

                for (

                    const sinal of

                    embarcacao[campo] || []

                ) {

                    validarRegistroSinal(

                        sinal,

                        embarcacao.id

                    );

                }

            }


            for (

                const condicao of

                embarcacao.condicoes || []

            ) {

                if (

                    !possuiPropriedade(

                        DADOS.condicoes,

                        condicao

                    )

                ) {

                    registrarErro(

                        "Condição operacional desconhecida: " +

                        condicao

                    );

                }

            }


            for (

                const complemento of

                embarcacao.complementos || []

            ) {

                if (

                    complemento.incorporar &&

                    !ids.has(

                        complemento.incorporar

                    )

                ) {

                    registrarErro(

                        "Configuração complementar inexistente: " +

                        embarcacao.id

                    );

                }


                for (

                    const campo of [

                        "conjuntos",

                        "alternativasConjuntos",

                        "conjuntosFacultativos"

                    ]

                ) {

                    for (

                        const conjunto of

                        complemento[campo] || []

                    ) {

                        if (

                            !possuiPropriedade(

                                DADOS.conjuntos,

                                conjunto

                            )

                        ) {

                            registrarErro(

                                "Conjunto complementar inexistente: " +

                                conjunto

                            );

                        }

                    }

                }


                for (

                    const sinal of [

                        ...(complemento.luzes || []),

                        ...(complemento.marcas || [])

                    ]

                ) {

                    validarRegistroSinal(

                        sinal,

                        embarcacao.id

                    );

                }

            }

        }


        // ---------------------------------------------
        // 10.6 — Faixas de alcance luminoso
        // ---------------------------------------------

        const faixas =

            [...DADOS.alcances].sort(

                (a, b) =>

                    a.comprimentoMinimo -

                    b.comprimentoMinimo

            );


        let limiteEsperado = 0;


        for (

            let i = 0;

            i < faixas.length;

            i++

        ) {

            const faixa = faixas[i];


            if (

                faixa.comprimentoMinimo !==

                limiteEsperado

            ) {

                registrarErro(

                    "Descontinuidade nas faixas de alcance."

                );

            }


            if (

                faixa.comprimentoMaximoExclusivo

                    !== null &&

                faixa.comprimentoMaximoExclusivo

                    <= faixa.comprimentoMinimo

            ) {

                registrarErro(

                    "Limites de alcance inválidos."

                );

            }


            if (

                faixa.comprimentoMaximoExclusivo

                    === null &&

                i !== faixas.length - 1

            ) {

                registrarErro(

                    "Faixa ilimitada fora da última posição."

                );

            }


            for (

                const categoria of [

                    "mastro",

                    "bordo",

                    "alcancado",

                    "reboque",

                    "circular"

                ]

            ) {

                if (

                    !Number.isFinite(

                        faixa[categoria]

                    ) ||

                    faixa[categoria] <= 0

                ) {

                    registrarErro(

                        "Alcance luminoso inválido: " +

                        categoria

                    );

                }

            }


            limiteEsperado =

                faixa.comprimentoMaximoExclusivo;

        }


        if (

            faixas.length === 0 ||

            limiteEsperado !== null

        ) {

            registrarErro(

                "Banco de alcances sem cobertura final."

            );

        }


        diagnostico.bancoValidado = (

            diagnostico.erros.length ===

            errosIniciais

        );


        return diagnostico.bancoValidado;

    }


    // =================================================
    // 11 — INDEXAÇÃO DO BANCO
    // =================================================

    function criarIndices() {

        indiceEmbarcacoes.clear();

        indiceTiposLuzes.clear();

        indiceMarcas.clear();


        for (

            const embarcacao of DADOS.embarcacoes

        ) {

            indiceEmbarcacoes.set(

                embarcacao.id,

                embarcacao

            );

        }


        for (

            const [id, tipo] of

            Object.entries(DADOS.tiposLuzes)

        ) {

            indiceTiposLuzes.set(

                id,

                tipo

            );

        }


        for (

            const [id, marca] of

            Object.entries(DADOS.marcas)

        ) {

            indiceMarcas.set(

                id,

                marca

            );

        }

    }


    // =================================================
    // 12 — CONSULTAS AO BANCO
    // =================================================

    function obterEmbarcacao(id) {

        return indiceEmbarcacoes.get(id) || null;

    }


    function obterTipoLuz(id) {

        return indiceTiposLuzes.get(id) || null;

    }


    function obterMarca(id) {

        return indiceMarcas.get(id) || null;

    }


    function obterConjunto(id) {

        if (

            !DADOS ||

            !possuiPropriedade(

                DADOS.conjuntos,

                id

            )

        ) {

            return [];

        }


        return copiarDados(

            DADOS.conjuntos[id]

        );

    }


    function obterNome(registro) {

        if (!registro) {

            return "—";

        }


        if (estado.idioma === "en") {

            return (

                registro.nomeEn ||

                registro.nomePt ||

                registro.id ||

                "—"

            );

        }


        return (

            registro.nomePt ||

            registro.nomeEn ||

            registro.id ||

            "—"

        );

    }


    // =================================================
    // 13 — NORMALIZAÇÃO ANGULAR
    //
    // Convenção:
    //
    // 000° — Proa
    // 090° — Boreste
    // 180° — Popa
    // 270° — Bombordo
    //
    // Intervalo resultante:
    // 0 <= ângulo < 360
    // =================================================

    function normalizarAngulo(angulo) {

        const valor = converterNumero(angulo);


        if (valor === null) {

            return null;

        }


        return (

            (valor % 360 + 360) % 360

        );

    }


    function grausParaRadianos(graus) {

        return graus * Math.PI / 180;

    }


    function radianosParaGraus(radianos) {

        return radianos * 180 / Math.PI;

    }


    function angulosEquivalentes(a, b) {

        const anguloA = normalizarAngulo(a);

        const anguloB = normalizarAngulo(b);


        if (

            anguloA === null ||

            anguloB === null

        ) {

            return false;

        }


        const diferenca = Math.abs(

            anguloA - anguloB

        );


        return (

            Math.min(

                diferenca,

                360 - diferenca

            ) <= CONFIG.toleranciaNumerica

        );

    }


    // =================================================
    // 14 — FORMATAÇÃO DO ÂNGULO
    // =================================================

    function formatarAngulo(angulo) {

        const valor = normalizarAngulo(angulo);


        if (valor === null) {

            return "—";

        }


        const arredondado = normalizarAngulo(

            Math.round(valor * 10) / 10

        );


        const inteiro = Math.floor(

            arredondado

        );


        const decimal = Math.round(

            (arredondado - inteiro) * 10

        );


        const parteInteira = String(inteiro)

            .padStart(3, "0");


        if (decimal === 0) {

            return parteInteira + "°";

        }


        const separador =

            estado.idioma === "en"

                ? "."

                : ",";


        return (

            parteInteira +

            separador +

            decimal +

            "°"

        );

    }


    // =================================================
    // 15 — DESCRIÇÃO DA POSIÇÃO DO OBSERVADOR
    // =================================================

    function descreverAngulo(angulo) {

        const a = normalizarAngulo(angulo);


        if (a === null) {

            return {

                pt: "Ângulo inválido",

                en: "Invalid angle"

            };

        }


        if (angulosEquivalentes(a, 0)) {

            return {

                pt: "Diretamente pela proa",

                en: "Dead ahead"

            };

        }


        if (angulosEquivalentes(a, 90)) {

            return {

                pt: "Través de boreste",

                en: "Starboard beam"

            };

        }


        if (angulosEquivalentes(a, 180)) {

            return {

                pt: "Diretamente pela popa",

                en: "Dead astern"

            };

        }


        if (angulosEquivalentes(a, 270)) {

            return {

                pt: "Través de bombordo",

                en: "Port beam"

            };

        }


        if (a > 0 && a < 90) {

            return {

                pt: "Amura de boreste",

                en: "Starboard bow"

            };

        }


        if (a > 90 && a < 180) {

            return {

                pt: "Alheta de boreste",

                en: "Starboard quarter"

            };

        }


        if (a > 180 && a < 270) {

            return {

                pt: "Alheta de bombordo",

                en: "Port quarter"

            };

        }


        return {

            pt: "Amura de bombordo",

            en: "Port bow"

        };

    }


    // =================================================
    // 16 — VERIFICAÇÃO DE SETORES ANGULARES
    //
    // Modelo geométrico nominal.
    //
    // Os extremos dos setores são incluídos
    // matematicamente.
    //
    // Não representa as curvas reais de
    // intensidade luminosa do Anexo I.
    // =================================================

    function anguloDentroSetor(

        angulo,

        inicio,

        fim

    ) {

        const a = normalizarAngulo(angulo);


        if (

            a === null ||

            !Number.isFinite(inicio) ||

            !Number.isFinite(fim) ||

            inicio < 0 ||

            fim > 360 ||

            inicio >= fim

        ) {

            return false;

        }


        if (

            inicio === 0 &&

            fim === 360

        ) {

            return true;

        }


        const epsilon =

            CONFIG.toleranciaNumerica;


        if (

            a >= inicio - epsilon &&

            a <= fim + epsilon

        ) {

            return true;

        }


        // ---------------------------------------------
        // 000° e 360° são a mesma direção.
        // ---------------------------------------------

        if (

            fim === 360 &&

            angulosEquivalentes(a, 0)

        ) {

            return true;

        }


        return false;

    }


    // =================================================
    // 17 — VISIBILIDADE GEOMÉTRICA DAS LUZES
    // =================================================

    function avaliarVisibilidadeLuz(

        tipoLuz,

        angulo

    ) {

        const tipo =

            typeof tipoLuz === "string"

                ? obterTipoLuz(tipoLuz)

                : tipoLuz;


        const a = normalizarAngulo(angulo);


        if (

            !tipo ||

            a === null ||

            !Array.isArray(tipo.setores)

        ) {

            return {

                valido: false,

                visivel: false,

                limiteSetor: false,

                angulo: a

            };

        }


        const visivel = tipo.setores.some(

            setor => anguloDentroSetor(

                a,

                setor[0],

                setor[1]

            )

        );


        // ---------------------------------------------
        // Identificação de limites reais do setor.
        //
        // Uma luz de mastro cruza 000°.
        // Portanto, 000° não é seu limite físico.
        // ---------------------------------------------

        let limiteSetor = false;


        if (!tipo.circular) {

            const possuiInicioZero =

                tipo.setores.some(

                    setor => setor[0] === 0

                );


            const possuiFim360 =

                tipo.setores.some(

                    setor => setor[1] === 360

                );


            const cruzaProa =

                possuiInicioZero &&

                possuiFim360;


            limiteSetor = tipo.setores.some(

                setor => {

                    return setor.some(

                        limite => {

                            if (

                                cruzaProa &&

                                (

                                    limite === 0 ||

                                    limite === 360

                                )

                            ) {

                                return false;

                            }


                            return angulosEquivalentes(

                                a,

                                limite

                            );

                        }

                    );

                }

            );

        }


        return {

            valido: true,

            visivel,

            limiteSetor,

            angulo: a,

            abertura: tipo.abertura,

            circular: tipo.circular,

            intermitente: tipo.intermitente,

            modelo: "geometrico-nominal"

        };

    }


    function luzGeometricamenteVisivel(

        tipoLuz,

        angulo

    ) {

        return avaliarVisibilidadeLuz(

            tipoLuz,

            angulo

        ).visivel;

    }


    // =================================================
    // 18 — COORDENADAS POLARES PARA SVG
    //
    // Sistema gráfico:
    //
    // X positivo para a direita.
    // Y positivo para baixo.
    //
    // 000° aponta para cima.
    // =================================================

    function coordenadaPolar(

        centroX,

        centroY,

        raio,

        angulo

    ) {

        const a = normalizarAngulo(angulo);


        if (

            a === null ||

            !Number.isFinite(centroX) ||

            !Number.isFinite(centroY) ||

            !Number.isFinite(raio) ||

            raio < 0

        ) {

            return null;

        }


        const radianos =

            grausParaRadianos(a);


        return {

            x:

                centroX +

                raio * Math.sin(radianos),


            y:

                centroY -

                raio * Math.cos(radianos)

        };

    }


    // =================================================
    // 19 — CONSTRUÇÃO DE SETORES SVG
    // =================================================

    function criarCaminhoSetorSVG(

        centroX,

        centroY,

        raio,

        inicio,

        fim

    ) {

        if (

            !Number.isFinite(inicio) ||

            !Number.isFinite(fim) ||

            !Number.isFinite(raio) ||

            raio <= 0 ||

            fim <= inicio ||

            fim - inicio > 360

        ) {

            return "";

        }


        const abertura = fim - inicio;


        const pontoInicial = coordenadaPolar(

            centroX,

            centroY,

            raio,

            inicio

        );


        const pontoFinal = coordenadaPolar(

            centroX,

            centroY,

            raio,

            fim

        );


        if (!pontoInicial || !pontoFinal) {

            return "";

        }


        // ---------------------------------------------
        // Círculo completo.
        //
        // SVG exige dois arcos para representar
        // uma circunferência completa.
        // ---------------------------------------------

        if (abertura === 360) {

            const pontoOposto =

                coordenadaPolar(

                    centroX,

                    centroY,

                    raio,

                    inicio + 180

                );


            return [

                `M ${pontoInicial.x} ${pontoInicial.y}`,

                `A ${raio} ${raio} 0 1 1 ${pontoOposto.x} ${pontoOposto.y}`,

                `A ${raio} ${raio} 0 1 1 ${pontoInicial.x} ${pontoInicial.y}`,

                "Z"

            ].join(" ");

        }


        const arcoMaior =

            abertura > 180 ? 1 : 0;


        return [

            `M ${centroX} ${centroY}`,

            `L ${pontoInicial.x} ${pontoInicial.y}`,

            `A ${raio} ${raio} 0 ${arcoMaior} 1 ${pontoFinal.x} ${pontoFinal.y}`,

            "Z"

        ].join(" ");

    }


    // =================================================
    // 20 — FAIXAS DE ALCANCE LUMINOSO
    //
    // Valores provenientes exclusivamente
    // do banco luzes-marcas-dados.js.
    //
    // COLREG — REGRA 22.
    // =================================================

    function obterFaixaAlcance(comprimento) {

        const L = converterNumero(comprimento);


        if (

            !DADOS ||

            L === null ||

            L <= 0

        ) {

            return null;

        }


        return DADOS.alcances.find(

            faixa => {

                const atendeMinimo =

                    L >= faixa.comprimentoMinimo;


                const atendeMaximo =

                    faixa.comprimentoMaximoExclusivo

                        === null ||

                    L <

                        faixa.comprimentoMaximoExclusivo;


                return (

                    atendeMinimo &&

                    atendeMaximo

                );

            }

        ) || null;

    }


    // =================================================
    // 21 — ALCANCE NOMINAL DE UMA LUZ
    // =================================================

    function obterAlcanceLuz(

        tipoLuz,

        comprimento,

        contexto = {}

    ) {

        const tipo =

            typeof tipoLuz === "string"

                ? obterTipoLuz(tipoLuz)

                : tipoLuz;


        if (!tipo || !DADOS) {

            return null;

        }


        // ---------------------------------------------
        // Regra 22(d).
        //
        // Objetos pouco visíveis parcialmente
        // submersos sendo rebocados.
        // ---------------------------------------------

        if (

            contexto.objetoParcialmenteSubmersoRebocado

                === true

        ) {

            const especial =

                DADOS.alcancesEspeciais

                    .objetoParcialmenteSubmersoRebocado;


            if (

                especial &&

                tipo.id === especial.tipoLuz

            ) {

                return especial.alcance;

            }


            return null;

        }


        if (!tipo.categoriaAlcance) {

            return null;

        }


        const faixa =

            obterFaixaAlcance(comprimento);


        if (!faixa) {

            return null;

        }


        const alcance =

            faixa[tipo.categoriaAlcance];


        return Number.isFinite(alcance)

            ? alcance

            : null;

    }


    // =================================================
    // 22 — CONDIÇÕES DE OBSERVAÇÃO
    // =================================================

    function obterCondicaoObservacao(id) {

        if (

            !DADOS ||

            !possuiPropriedade(

                DADOS.observacao,

                id

            )

        ) {

            return null;

        }


        return DADOS.observacao[id];

    }


    function observacaoDiurna(

        observacao = estado.observacao

    ) {

        return (

            observacao === "dia" ||

            observacao ===

                "dia_visibilidade_restrita"

        );

    }


    function observacaoNoturna(

        observacao = estado.observacao

    ) {

        return (

            observacao === "noite" ||

            observacao ===

                "noite_visibilidade_restrita"

        );

    }


    function visibilidadeRestrita(

        observacao = estado.observacao

    ) {

        return (

            observacao ===

                "dia_visibilidade_restrita" ||

            observacao ===

                "noite_visibilidade_restrita"

        );

    }


    function deveExibirMarcas(

        observacao = estado.observacao

    ) {

        const condicao =

            obterCondicaoObservacao(

                observacao

            );


        return condicao?.exibirMarcas === true;

    }


    function deveExibirLuzes(

        observacao = estado.observacao,

        exibirDuranteDia =

            estado.exibirLuzesDuranteDia

    ) {

        const condicao =

            obterCondicaoObservacao(

                observacao

            );


        if (!condicao) {

            return false;

        }


        if (

            condicao.luzesObrigatorias ||

            condicao.luzesObrigatoriasSeInstaladas

        ) {

            return true;

        }


        return (

            condicao.luzesFacultativasQuandoNecessario

                === true &&

            exibirDuranteDia === true

        );

    }


    // =================================================
    // 23 — NOMENCLATURA OPERACIONAL
    //
    // Rótulos didáticos do simulador.
    //
    // Não alteram o texto normativo armazenado
    // na Biblioteca do RIPEAM.
    //
    // Underway não significa necessariamente
    // movimento ou seguimento através da água.
    // =================================================

    function obterNomeCondicao(id) {

        const nomes = {

            underway: {

                pt: "Em navegação",

                en: "Underway"

            },


            making_way: {

                pt: "Com seguimento através da água",

                en: "Making way through the water"

            },


            underway_no_way: {

                pt: "Em navegação, sem seguimento através da água",

                en: "Underway but not making way"

            },


            at_anchor: {

                pt: "Fundeada",

                en: "At anchor"

            },


            aground: {

                pt: "Encalhada",

                en: "Aground"

            }

        };


        const registro = nomes[id];


        if (!registro) {

            return "—";

        }


        return estado.idioma === "en"

            ? registro.en

            : registro.pt;

    }


    // =================================================
    // 24 — CLASSIFICAÇÃO OPERACIONAL
    // =================================================

    function estaEmNavegacao(condicao) {

        return [

            "underway",

            "making_way",

            "underway_no_way"

        ].includes(condicao);

    }


    function possuiSeguimento(condicao) {

        return condicao === "making_way";

    }


    function estaFundeada(condicao) {

        return condicao === "at_anchor";

    }


    function estaEncalhada(condicao) {

        return condicao === "aground";

    }


    // =================================================
    // 25 — PREFERÊNCIAS LOCAIS
    //
    // Somente preferências de apresentação.
    //
    // Não modifica o sistema global de progresso.
    // =================================================

    function carregarPreferencias() {

        try {

            const registro = localStorage.getItem(

                CONFIG.chavePreferencias

            );


            if (!registro) {

                return;

            }


            const preferencias =

                JSON.parse(registro);


            if (

                ["pt", "en"].includes(

                    preferencias.idioma

                )

            ) {

                estado.idioma =

                    preferencias.idioma;

            }


            if (

                typeof preferencias.exibirSetores

                    === "boolean"

            ) {

                estado.exibirSetores =

                    preferencias.exibirSetores;

            }


            if (

                typeof preferencias

                    .exibirSinaisNaoVisiveis

                    === "boolean"

            ) {

                estado.exibirSinaisNaoVisiveis =

                    preferencias

                        .exibirSinaisNaoVisiveis;

            }

        } catch (erro) {

            registrarAviso(

                "Não foi possível carregar as preferências locais."

            );

        }

    }


    function salvarPreferencias() {

        try {

            localStorage.setItem(

                CONFIG.chavePreferencias,

                JSON.stringify({

                    idioma:

                        estado.idioma,

                    exibirSetores:

                        estado.exibirSetores,

                    exibirSinaisNaoVisiveis:

                        estado.exibirSinaisNaoVisiveis

                })

            );

        } catch (erro) {

            registrarAviso(

                "Não foi possível salvar as preferências locais."

            );

        }

    }


    // =================================================
    // 26 — TESTES INTERNOS DE GEOMETRIA
    //
    // Verificações independentes da interface.
    // Não constituem validação normativa integral.
    // =================================================

    function testarGeometria() {

        const casos = [

            {

                tipo: "mastro",

                angulo: 0,

                esperado: true

            },

            {

                tipo: "mastro",

                angulo: 90,

                esperado: true

            },

            {

                tipo: "mastro",

                angulo: 180,

                esperado: false

            },

            {

                tipo: "mastro",

                angulo: 270,

                esperado: true

            },

            {

                tipo: "boreste",

                angulo: 45,

                esperado: true

            },

            {

                tipo: "boreste",

                angulo: 112.5,

                esperado: true

            },

            {

                tipo: "boreste",

                angulo: 112.6,

                esperado: false

            },

            {

                tipo: "boreste",

                angulo: 270,

                esperado: false

            },

            {

                tipo: "bombordo",

                angulo: 315,

                esperado: true

            },

            {

                tipo: "bombordo",

                angulo: 247.5,

                esperado: true

            },

            {

                tipo: "bombordo",

                angulo: 247.4,

                esperado: false

            },

            {

                tipo: "bombordo",

                angulo: 360,

                esperado: true

            },

            {

                tipo: "alcancado",

                angulo: 180,

                esperado: true

            },

            {

                tipo: "alcancado",

                angulo: 0,

                esperado: false

            },

            {

                tipo: "reboque",

                angulo: 180,

                esperado: true

            },

            {

                tipo: "reboque",

                angulo: 90,

                esperado: false

            },

            {

                tipo: "circular_vermelha",

                angulo: 270,

                esperado: true

            },

            {

                tipo: "circular_branca",

                angulo: -90,

                esperado: true

            }

        ];


        const resultados = casos.map(

            caso => {

                const obtido =

                    luzGeometricamenteVisivel(

                        caso.tipo,

                        caso.angulo

                    );


                return {

                    ...caso,

                    obtido,

                    aprovado:

                        obtido === caso.esperado

                };

            }

        );


        return {

            total: resultados.length,

            aprovados:

                resultados.filter(

                    item => item.aprovado

                ).length,

            reprovados:

                resultados.filter(

                    item => !item.aprovado

                ).length,

            resultados

        };

    }


    // =================================================
    // 27 — TESTES DOS LIMITES DE COMPRIMENTO
    // =================================================

    function testarAlcances() {

        const casos = [

            { comprimento: 11.9, esperado: 2 },

            { comprimento: 12, esperado: 3 },

            { comprimento: 19.9, esperado: 3 },

            { comprimento: 20, esperado: 5 },

            { comprimento: 49.9, esperado: 5 },

            { comprimento: 50, esperado: 6 },

            { comprimento: 100, esperado: 6 }

        ];


        const resultados = casos.map(

            caso => {

                const obtido = obterAlcanceLuz(

                    "mastro",

                    caso.comprimento

                );


                return {

                    ...caso,

                    obtido,

                    aprovado:

                        obtido === caso.esperado

                };

            }

        );


        return {

            total: resultados.length,

            aprovados:

                resultados.filter(

                    item => item.aprovado

                ).length,

            reprovados:

                resultados.filter(

                    item => !item.aprovado

                ).length,

            resultados

        };

    }


    // =================================================
    // FIM DA PARTE 1
    //
    // A próxima parte deverá ser inserida
    // imediatamente após este comentário.
    //
    // PARTE 2 — MOTOR DE INTERPRETAÇÃO
    // DAS CONFIGURAÇÕES NORMATIVAS
    //
    // NÃO ENCERRAR A FUNÇÃO PRINCIPAL.
    // =================================================

     /* =================================================
       PARTE 2 — MOTOR DE INTERPRETAÇÃO NORMATIVA

       BRIDGE TRAINER PSCPP
       RIPEAM INTERACTIVE TRAINER
    ================================================= */


    // =================================================
    // 28 — CONDIÇÕES OPERACIONAIS DISPONÍVEIS
    // =================================================

    function obterCondicoesDisponiveis(id) {

        const visitados = new Set();

        let registro = obterEmbarcacao(id);

        while (registro) {

            if (visitados.has(registro.id)) {

                return [];

            }

            visitados.add(registro.id);

            if (Array.isArray(registro.condicoes)) {

                return [...registro.condicoes];

            }

            registro = registro.herda

                ? obterEmbarcacao(registro.herda)

                : null;

        }

        return [

            "making_way",

            "underway_no_way"

        ];

    }


    // =================================================
    // 29 — NORMALIZAÇÃO DO CENÁRIO
    // =================================================

    function normalizarCenario(cenario = {}) {

        const resultado = {

            ...criarEstadoInicial(),

            ...cenario

        };


        resultado.comprimento = converterNumero(

            resultado.comprimento

        );


        resultado.comprimentoReboque = converterNumero(

            resultado.comprimentoReboque

        );


        resultado.aparelhoPesca = converterNumero(

            resultado.aparelhoPesca

        );


        resultado.velocidadeMaxima = converterNumero(

            resultado.velocidadeMaxima

        );


        resultado.angulo = normalizarAngulo(

            resultado.angulo

        );


        return resultado;

    }


    // =================================================
    // 30 — VALIDAÇÃO OPERACIONAL DO CENÁRIO
    // =================================================

    function validarCenario(cenario) {

        const erros = [];

        const avisos = [];


        const embarcacao = obterEmbarcacao(

            cenario.embarcacao

        );


        if (!embarcacao) {

            erros.push(

                "Configuração de embarcação inexistente."

            );

            return { valido: false, erros, avisos };

        }


        const L = cenario.comprimento;


        if (!Number.isFinite(L) || L <= 0) {

            erros.push(

                "Informe um comprimento superior a zero."

            );

        }


        if (

            Number.isFinite(

                embarcacao.comprimentoMaximoExclusivo

            ) &&

            L >= embarcacao.comprimentoMaximoExclusivo

        ) {

            erros.push(

                "Esta configuração exige comprimento inferior a " +

                embarcacao.comprimentoMaximoExclusivo +

                " m."

            );

        }


        if (

            Number.isFinite(

                embarcacao.velocidadeMaximaAdmitida

            )

        ) {

            if (

                !Number.isFinite(

                    cenario.velocidadeMaxima

                ) ||

                cenario.velocidadeMaxima < 0 ||

                cenario.velocidadeMaxima >

                    embarcacao.velocidadeMaximaAdmitida

            ) {

                erros.push(

                    "A velocidade máxima da embarcação deve ser informada e não pode exceder " +

                    embarcacao.velocidadeMaximaAdmitida +

                    " nós."

                );

            }

        }


        const condicoes = obterCondicoesDisponiveis(

            embarcacao.id

        );


        if (!condicoes.includes(cenario.condicao)) {

            erros.push(

                "Condição operacional incompatível com a configuração selecionada."

            );

        }


        if (

            !obterCondicaoObservacao(

                cenario.observacao

            )

        ) {

            erros.push(

                "Condição de observação inválida."

            );

        }


        if (cenario.angulo === null) {

            erros.push(

                "Ângulo de observação inválido."

            );

        }


        if (

            [

                "rebocador-popa",

                "embarcacao-rebocada",

                "reboque-manobra-restrita"

            ].includes(embarcacao.id) &&

            (

                !Number.isFinite(

                    cenario.comprimentoReboque

                ) ||

                cenario.comprimentoReboque <= 0

            )

        ) {

            erros.push(

                "Informe o comprimento total do reboque."

            );

        }


        if (

            embarcacao.id === "pesca-sem-arrasto" &&

            (

                !Number.isFinite(

                    cenario.aparelhoPesca

                ) ||

                cenario.aparelhoPesca < 0

            )

        ) {

            erros.push(

                "Informe a extensão horizontal do aparelho de pesca."

            );

        }


        if (

            embarcacao.id === "dragagem" &&

            cenario.existeObstrucao &&

            !["boreste", "bombordo"].includes(

                cenario.ladoObstruido

            )

        ) {

            erros.push(

                "Informe o lado da obstrução."

            );

        }


        if (

            embarcacao.modoOperacional &&

            cenario.modoOperacional !==

                embarcacao.modoOperacional

        ) {

            erros.push(

                "Selecione o modo operacional exigido para esta configuração."

            );

        }


        if (

            Array.isArray(

                embarcacao.modosOperacionais

            ) &&

            !embarcacao.modosOperacionais.includes(

                cenario.modoOperacional

            )

        ) {

            erros.push(

                "Selecione uma condição operacional prevista para o WIG craft."

            );

        }


        if (embarcacao.requisito) {

            avisos.push(embarcacao.requisito);

        }


        return {

            valido: erros.length === 0,

            erros,

            avisos

        };

    }


    // =================================================
    // 31 — INTERPRETAÇÃO DAS CONDIÇÕES
    //
    // Os operadores são aplicados exatamente
    // conforme a estrutura do banco.
    // =================================================

    function atendeCondicao(quando, cenario) {

        if (!quando) {

            return true;

        }


        for (

            const [chave, valor] of

            Object.entries(quando)

        ) {

            switch (chave) {

                case "comprimentoMinimo":

                    if (!(cenario.comprimento >= valor)) {

                        return false;

                    }

                    break;


                case "comprimentoMaximoExclusivo":

                    if (!(cenario.comprimento < valor)) {

                        return false;

                    }

                    break;


                case "condicao":

                    if (valor === "underway") {

                        if (

                            !estaEmNavegacao(

                                cenario.condicao

                            )

                        ) {

                            return false;

                        }

                    } else if (

                        cenario.condicao !== valor

                    ) {

                        return false;

                    }

                    break;


                case "comprimentoReboqueSuperior":

                    if (

                        !(cenario.comprimentoReboque > valor)

                    ) {

                        return false;

                    }

                    break;


                case "aparelhoPescaSuperior":

                    if (

                        !(cenario.aparelhoPesca > valor)

                    ) {

                        return false;

                    }

                    break;


                case "existeObstrucao":

                    if (

                        cenario.existeObstrucao !== valor

                    ) {

                        return false;

                    }

                    break;


                default:

                    registrarAviso(

                        "Condição ainda não implementada: " +

                        chave

                    );

                    return false;

            }

        }


        return true;

    }


    // =================================================
    // 32 — ESTRUTURA DO RESULTADO
    // =================================================

    function criarResultadoCenario(cenario) {

        return {

            valido: true,

            cenario: copiarDados(cenario),

            embarcacao: null,

            luzes: [],

            marcas: [],

            luzesExibidas: [],

            marcasExibidas: [],

            luzesVisiveis: [],

            luzesNaoVisiveis: [],

            referencias: [],

            dispensas: [],

            observacoes: [],

            erros: [],

            avisos: [],

            iluminacaoConves: null,

            cobertura: "parcial",

            estatisticas: {

                totalLuzes: 0,

                totalMarcas: 0,

                luzesExibidas: 0,

                luzesVisiveis: 0,

                marcasExibidas: 0

            }

        };

    }


    // =================================================
    // 33 — REGISTRO DE REFERÊNCIAS
    // =================================================

    function adicionarReferencia(resultado, referencia) {

        if (

            referencia &&

            !resultado.referencias.includes(referencia)

        ) {

            resultado.referencias.push(referencia);

        }

    }


    function adicionarObservacao(resultado, texto) {

        if (

            texto &&

            !resultado.observacoes.includes(texto)

        ) {

            resultado.observacoes.push(texto);

        }

    }


    // =================================================
    // 34 — NORMALIZAÇÃO DOS SINAIS
    // =================================================

    function prepararSinal(

        sinal,

        origem,

        conjunto = null,

        obrigatoriedade = null,

        grupoFacultativo = null

    ) {

        const tipoLuz = obterTipoLuz(sinal.tipo);

        const marca = obterMarca(sinal.tipo);


        if (!tipoLuz && !marca) {

            return null;

        }


        const registro = tipoLuz || marca;


        return {

            ...copiarDados(sinal),

            natureza: tipoLuz ? "luz" : "marca",

            nomePt: registro.nomePt,

            nomeEn: registro.nomeEn,

            origem,

            conjunto,

            grupoFacultativo,

            obrigatoriedade:

                obrigatoriedade ||

                sinal.obrigatoriedade ||

                "obrigatoria",

            referencia:

                sinal.referencia ||

                obterEmbarcacao(origem)?.referencia ||

                registro.referencia ||

                null,

            dispensada: false,

            selecionada: false,

            exibida: false,

            visivel: false

        };

    }


    // =================================================
    // 35 — ADIÇÃO DE SINAIS
    // =================================================

    function adicionarSinal(

        resultado,

        sinal,

        origem,

        conjunto = null,

        obrigatoriedade = null,

        grupoFacultativo = null

    ) {

        const registro = prepararSinal(

            sinal,

            origem,

            conjunto,

            obrigatoriedade,

            grupoFacultativo

        );


        if (!registro) {

            resultado.erros.push(

                "Sinal não reconhecido: " + sinal.tipo

            );

            return;

        }


        const lista = registro.natureza === "luz"

            ? resultado.luzes

            : resultado.marcas;


        lista.push(registro);


        adicionarReferencia(

            resultado,

            registro.referencia

        );

    }


    function adicionarConjunto(

        resultado,

        idConjunto,

        origem,

        obrigatoriedade = null

    ) {

        const conjunto = obterConjunto(idConjunto);


        if (!conjunto.length) {

            resultado.erros.push(

                "Conjunto de sinais não localizado: " +

                idConjunto

            );

            return;

        }


        for (const sinal of conjunto) {

            adicionarSinal(

                resultado,

                sinal,

                origem,

                idConjunto,

                obrigatoriedade,

                idConjunto

            );

        }

    }


    // =================================================
    // 36 — REMOÇÃO SELETIVA DE CONJUNTOS
    // =================================================

    function removerConjuntos(resultado, conjuntos) {

        resultado.luzes = resultado.luzes.filter(

            sinal => !conjuntos.includes(sinal.conjunto)

        );


        resultado.marcas = resultado.marcas.filter(

            sinal => !conjuntos.includes(sinal.conjunto)

        );

    }


    // =================================================
    // 37 — DISPENSAS NORMATIVAS
    //
    // Uma dispensa não elimina automaticamente
    // sinais prescritos por outras regras.
    // =================================================

    function dispensarSinais(

        resultado,

        criterio,

        referencia,

        descricao

    ) {

        let quantidade = 0;


        for (

            const sinal of [

                ...resultado.luzes,

                ...resultado.marcas

            ]

        ) {

            if (criterio(sinal)) {

                sinal.dispensada = true;

                sinal.referenciaDispensa = referencia;

                quantidade++;

            }

        }


        if (quantidade > 0) {

            resultado.dispensas.push({

                referencia,

                descricao,

                quantidade

            });

        }

    }


    // =================================================
    // 38 — ALTERNATIVAS DE FUNDEIO
    //
    // Regra 30(a) e (b).
    //
    // Uma ou duas luzes abaixo de 50 m.
    // Duas luzes a partir de 50 m.
    // =================================================

    function selecionarAlternativaConjunto(

        alternativas,

        cenario

    ) {

        if (

            alternativas.includes("fundeio_uma_luz") &&

            alternativas.includes("fundeio_duas_luzes")

        ) {

            if (

                cenario.comprimento < 50 &&

                cenario.alternativaFundeio === "uma-luz"

            ) {

                return "fundeio_uma_luz";

            }


            return "fundeio_duas_luzes";

        }


        // Não escolher automaticamente alternativas
        // normativas ainda não interpretadas.

        return null;

    }


    // =================================================
    // 39 — ILUMINAÇÃO DO CONVÉS
    //
    // Regra 30(c).
    //
    // Não constitui uma luz de navegação
    // individual com setor angular próprio.
    // =================================================

    function interpretarIluminacaoConves(

        resultado,

        registro,

        cenario

    ) {

        if (

            !registro.iluminacaoConves ||

            cenario.condicao !== "at_anchor"

        ) {

            return;

        }


        const dados = registro.iluminacaoConves;


        const obrigatoria =

            cenario.comprimento >=

            dados.obrigatoriaComprimentoMinimo;


        resultado.iluminacaoConves = {

            obrigatoria,

            facultativa: !obrigatoria,

            selecionada:

                obrigatoria ||

                cenario.exibirIluminacaoConves === true,

            exibida:

                deveExibirLuzes(

                    cenario.observacao,

                    cenario.exibirLuzesDuranteDia

                ) &&

                (

                    obrigatoria ||

                    cenario.exibirIluminacaoConves === true

                ),

            referencia: dados.referencia

        };


        adicionarReferencia(

            resultado,

            dados.referencia

        );

    }


    // =================================================
    // 40 — EXCEÇÃO DE FUNDEIO
    //
    // Regra 30(e).
    //
    // Todas as condições geográficas precisam
    // ser satisfeitas.
    // =================================================

    function interpretarExcecaoFundeio(

        resultado,

        registro,

        cenario

    ) {

        const excecao = registro.excecao;


        if (

            !excecao ||

            cenario.condicao !== "at_anchor"

        ) {

            return;

        }


        if (

            cenario.comprimento <

                excecao.comprimentoMaximoExclusivo &&

            cenario.foraAreasNavegacaoNormal &&

            cenario.foraCanalEstreito &&

            cenario.foraViaNavegavel &&

            cenario.foraFundeadouro &&

            cenario.afastadaDessasAreas

        ) {

            dispensarSinais(

                resultado,

                sinal =>

                    sinal.origem === registro.id &&

                    [

                        "fundeio_marcas",

                        "fundeio_uma_luz",

                        "fundeio_duas_luzes"

                    ].includes(sinal.conjunto),

                excecao.referencia,

                "Dispensa dos sinais de fundeio para embarcação menor que 7 m nas condições da Regra 30(e)."

            );

        }

    }


    // =================================================
    // 41 — INTERPRETAÇÃO DOS COMPLEMENTOS
    // =================================================

    function interpretarComplemento(

        resultado,

        complemento,

        registro,

        cenario,

        caminho

    ) {

        if (

            !atendeCondicao(

                complemento.quando,

                cenario

            )

        ) {

            return;

        }


        if (complemento.incorporar) {

            interpretarConfiguracao(

                resultado,

                complemento.incorporar,

                cenario,

                caminho

            );

        }


        for (

            const conjunto of

            complemento.conjuntos || []

        ) {

            adicionarConjunto(

                resultado,

                conjunto,

                registro.id

            );

        }


        for (

            const conjunto of

            complemento.conjuntosFacultativos || []

        ) {

            adicionarConjunto(

                resultado,

                conjunto,

                registro.id,

                "facultativa"

            );

        }


        if (

            Array.isArray(

                complemento.alternativasConjuntos

            )

        ) {

            const alternativa =

                selecionarAlternativaConjunto(

                    complemento.alternativasConjuntos,

                    cenario

                );


            if (alternativa) {

                adicionarConjunto(

                    resultado,

                    alternativa,

                    registro.id

                );

            } else {

                resultado.erros.push(

                    "Alternativa normativa ainda não interpretada."

                );

            }

        }


        for (

            const sinal of [

                ...(complemento.luzes || []),

                ...(complemento.marcas || [])

            ]

        ) {

            adicionarSinal(

                resultado,

                sinal,

                registro.id

            );

        }

    }


    // =================================================
    // 42 — MOTOR RECURSIVO DE CONFIGURAÇÕES
    //
    // Interpreta:
    //
    // - herança;
    // - conjuntos-base;
    // - sinais individuais;
    // - complementos;
    // - alternativas;
    // - dispensas.
    // =================================================

    function interpretarConfiguracao(

        resultado,

        id,

        cenario,

        caminho = []

    ) {

        if (caminho.includes(id)) {

            resultado.erros.push(

                "Referência circular entre configurações: " +

                [...caminho, id].join(" → ")

            );

            return;

        }


        const registro = obterEmbarcacao(id);


        if (!registro) {

            resultado.erros.push(

                "Configuração inexistente: " + id

            );

            return;

        }


        const novoCaminho = [...caminho, id];


        // ---------------------------------------------
        // 42.1 — Herança
        // ---------------------------------------------

        if (registro.herda) {

            interpretarConfiguracao(

                resultado,

                registro.herda,

                cenario,

                novoCaminho

            );

        }


        // ---------------------------------------------
        // 42.2 — Exclusões herdadas
        // ---------------------------------------------

        if (

            Array.isArray(

                registro.excluirConjuntosHerdados

            )

        ) {

            removerConjuntos(

                resultado,

                registro.excluirConjuntosHerdados

            );

        }


        if (registro.excluirIluminacaoConvesHerdada) {

            resultado.iluminacaoConves = null;

        }


        // ---------------------------------------------
        // 42.3 — Conjuntos-base
        // ---------------------------------------------

        for (

            const conjunto of

            registro.conjuntosBase || []

        ) {

            adicionarConjunto(

                resultado,

                conjunto,

                registro.id

            );

        }


        // ---------------------------------------------
        // 42.4 — Sinais individuais
        // ---------------------------------------------

        for (

            const sinal of [

                ...(registro.luzes || []),

                ...(registro.marcas || [])

            ]

        ) {

            adicionarSinal(

                resultado,

                sinal,

                registro.id

            );

        }


        // ---------------------------------------------
        // 42.5 — Luzes facultativas
        // ---------------------------------------------

        for (

            const sinal of

            registro.luzesFacultativas || []

        ) {

            adicionarSinal(

                resultado,

                sinal,

                registro.id,

                null,

                "facultativa",

                registro.id + "-luzes-facultativas"

            );

        }


        // ---------------------------------------------
        // 42.6 — Complementos condicionais
        // ---------------------------------------------

        for (

            const complemento of

            registro.complementos || []

        ) {

            interpretarComplemento(

                resultado,

                complemento,

                registro,

                cenario,

                novoCaminho

            );

        }


        // ---------------------------------------------
        // 42.7 — Supressão dos sinais de fundeio
        // ---------------------------------------------

        if (registro.suprimirSinaisFundeio) {

            removerConjuntos(

                resultado,

                [

                    "fundeio_marcas",

                    "fundeio_uma_luz",

                    "fundeio_duas_luzes"

                ]

            );

        }


        // ---------------------------------------------
        // 42.8 — Dispensa da Regra 27(g)
        //
        // Preserva sinais de outras regras.
        // ---------------------------------------------

        if (

            Number.isFinite(

                registro.dispensaComprimentoMenor

            ) &&

            cenario.comprimento <

                registro.dispensaComprimentoMenor

        ) {

            dispensarSinais(

                resultado,

                sinal =>

                    sinal.origem === registro.id &&

                    sinal.conjunto !== "bordos_alcancado",

                "Regra 27(g)",

                "Dispensa dos sinais prescritos pela Regra 27 para embarcações menores que 12 m, exceto as engajadas em operações de mergulho."

            );


            adicionarObservacao(

                resultado,

                "A dispensa não determina, isoladamente, quais outros sinais a embarcação deverá exibir."

            );

        }


        // ---------------------------------------------
        // 42.9 — Reboque com restrição severa
        // ---------------------------------------------

        if (

            Number.isFinite(

                registro.dispensaSinaisRAMComprimentoMenor

            ) &&

            cenario.comprimento <

                registro.dispensaSinaisRAMComprimentoMenor

        ) {

            dispensarSinais(

                resultado,

                sinal =>

                    [

                        "ram_luzes",

                        "ram_marcas"

                    ].includes(sinal.conjunto),

                "Regra 27(g)",

                "Dispensa dos sinais RAM, preservando a sinalização de reboque."

            );

        }


        // ---------------------------------------------
        // 42.10 — Encalhe abaixo de 12 m
        // ---------------------------------------------

        if (

            registro.id === "encalhada" &&

            cenario.comprimento < 12

        ) {

            dispensarSinais(

                resultado,

                sinal =>

                    [

                        "encalhe_luzes_adicionais",

                        "encalhe_marcas"

                    ].includes(sinal.conjunto),

                "Regra 30(f)",

                "Dispensa dos sinais adicionais de encalhe para embarcação menor que 12 m."

            );

        }


        // ---------------------------------------------
        // 42.11 — Iluminação do convés
        // ---------------------------------------------

        interpretarIluminacaoConves(

            resultado,

            registro,

            cenario

        );


        // ---------------------------------------------
        // 42.12 — Exceção de fundeio
        // ---------------------------------------------

        interpretarExcecaoFundeio(

            resultado,

            registro,

            cenario

        );


        adicionarReferencia(

            resultado,

            registro.referencia

        );


        adicionarObservacao(

            resultado,

            registro.atencao

        );

    }


    // =================================================
    // 43 — POSIÇÕES OPERACIONAIS
    // =================================================

    function resolverPosicaoSinal(sinal, cenario) {

        if (sinal.posicao === "lado_obstruido") {

            return cenario.ladoObstruido === "boreste"

                ? "obstrucao_boreste"

                : "obstrucao_bombordo";

        }


        if (sinal.posicao === "lado_passagem") {

            return cenario.ladoObstruido === "boreste"

                ? "passagem_bombordo"

                : "passagem_boreste";

        }


        return sinal.posicao;

    }


    // =================================================
    // 44 — SELEÇÃO DOS SINAIS
    //
    // Sinais facultativos são selecionados
    // conjuntamente nesta primeira versão.
    //
    // Sinais sujeitos à praticabilidade
    // possuem condição independente.
    // =================================================

    function sinalSelecionado(sinal, cenario) {

        if (sinal.dispensada) {

            return cenario.exibirFacultativas === true;

        }


        switch (sinal.obrigatoriedade) {

            case "obrigatoria":

                return true;


            case "facultativa":

                return cenario.exibirFacultativas === true;


            case "se_praticavel":

                return cenario.bordosPraticaveis === true;


            default:

                return false;

        }

    }


    // =================================================
    // 45 — PROCESSAMENTO DAS LUZES
    // =================================================

    function processarLuz(sinal, cenario) {

        const tipo = obterTipoLuz(sinal.tipo);


        const geometria = avaliarVisibilidadeLuz(

            tipo,

            cenario.angulo

        );


        const selecionada = sinalSelecionado(

            sinal,

            cenario

        );


        const exibida =

            selecionada &&

            deveExibirLuzes(

                cenario.observacao,

                cenario.exibirLuzesDuranteDia

            );


        return {

            ...sinal,

            posicaoResolvida:

                resolverPosicaoSinal(sinal, cenario),

            cor: tipo.cor,

            abertura: tipo.abertura,

            setores: copiarDados(tipo.setores),

            circular: tipo.circular,

            intermitente: tipo.intermitente,

            frequenciaMinima:

                tipo.frequenciaMinima || null,

            alcanceMinimo:

                obterAlcanceLuz(

                    tipo,

                    cenario.comprimento

                ),

            selecionada,

            exibida,

            geometricamenteVisivel:

                geometria.visivel,

            visivel:

                exibida && geometria.visivel,

            limiteSetor:

                geometria.limiteSetor

        };

    }


    // =================================================
    // 46 — PROCESSAMENTO DAS MARCAS
    // =================================================

    function processarMarca(sinal, cenario) {

        const marca = obterMarca(sinal.tipo);


        const selecionada = sinalSelecionado(

            sinal,

            cenario

        );


        const exibida =

            selecionada &&

            deveExibirMarcas(cenario.observacao);


        return {

            ...sinal,

            posicaoResolvida:

                resolverPosicaoSinal(sinal, cenario),

            geometria: marca.geometria,

            cor: marca.cor || "#111111",

            selecionada,

            exibida,

            visivel: exibida,

            visibilidadeEsquematica: true

        };

    }


    // =================================================
    // 47 — ELIMINAÇÃO DE DUPLICIDADES
    //
    // Preserva sinais iguais em posições
    // ou níveis verticais diferentes.
    // =================================================

    function eliminarDuplicidades(lista) {

        const mapa = new Map();


        for (const sinal of lista) {

            const chave = [

                sinal.tipo,

                sinal.posicao,

                sinal.ordem

            ].join("|");


            if (!mapa.has(chave)) {

                mapa.set(chave, sinal);

                continue;

            }


            const anterior = mapa.get(chave);


            const prioridade = item => {

                if (item.dispensada) {

                    return 0;

                }

                if (item.obrigatoriedade === "obrigatoria") {

                    return 3;

                }

                if (item.obrigatoriedade === "se_praticavel") {

                    return 2;

                }

                return 1;

            };


            if (

                prioridade(sinal) >

                prioridade(anterior)

            ) {

                mapa.set(chave, sinal);

            }

        }


        return [...mapa.values()];

    }


    // =================================================
    // 48 — ORDENAÇÃO DOS SINAIS
    // =================================================

    function ordenarSinais(lista) {

        return [...lista].sort(

            (a, b) => {

                const posicao = a.posicao.localeCompare(

                    b.posicao

                );


                if (posicao !== 0) {

                    return posicao;

                }


                return b.ordem - a.ordem;

            }

        );

    }


    // =================================================
    // 49 — PROCESSAMENTO COMPLETO DO CENÁRIO
    // =================================================

    function calcularCenario(dadosCenario = estado) {

        const cenario = normalizarCenario(

            dadosCenario

        );


        const resultado = criarResultadoCenario(

            cenario

        );


        const validacao = validarCenario(cenario);


        resultado.erros = [...validacao.erros];

        resultado.avisos = [...validacao.avisos];


        if (!validacao.valido) {

            resultado.valido = false;

            return resultado;

        }


        resultado.embarcacao = copiarDados(

            obterEmbarcacao(cenario.embarcacao)

        );


        interpretarConfiguracao(

            resultado,

            cenario.embarcacao,

            cenario

        );


        if (resultado.erros.length > 0) {

            resultado.valido = false;

            return resultado;

        }


        resultado.luzes = ordenarSinais(

            eliminarDuplicidades(resultado.luzes)

        ).map(

            sinal => processarLuz(sinal, cenario)

        );


        resultado.marcas = ordenarSinais(

            eliminarDuplicidades(resultado.marcas)

        ).map(

            sinal => processarMarca(sinal, cenario)

        );


        resultado.luzesExibidas =

            resultado.luzes.filter(

                sinal => sinal.exibida

            );


        resultado.marcasExibidas =

            resultado.marcas.filter(

                sinal => sinal.exibida

            );


        resultado.luzesVisiveis =

            resultado.luzes.filter(

                sinal => sinal.visivel

            );


        resultado.luzesNaoVisiveis =

            resultado.luzes.filter(

                sinal =>

                    sinal.exibida &&

                    !sinal.visivel

            );


        resultado.estatisticas = {

            totalLuzes:

                resultado.luzes.length,

            totalMarcas:

                resultado.marcas.length,

            luzesExibidas:

                resultado.luzesExibidas.length,

            luzesVisiveis:

                resultado.luzesVisiveis.length,

            marcasExibidas:

                resultado.marcasExibidas.length

        };


        if (

            resultado.luzesVisiveis.some(

                sinal => sinal.limiteSetor

            )

        ) {

            adicionarObservacao(

                resultado,

                "O observador encontra-se em um limite geométrico nominal de setor. As tolerâncias reais de intensidade luminosa do Anexo I ainda não estão modeladas."

            );

        }


        if (

            resultado.luzesExibidas.some(

                sinal => sinal.dispensada

            )

        ) {

            adicionarObservacao(

                resultado,

                "O cenário inclui sinais dispensados de exibição obrigatória."

            );

        }


        adicionarObservacao(

            resultado,

            "Configuração didática baseada no banco atual. A cobertura normativa ainda é parcial."

        );


        return resultado;

    }


    // =================================================
    // 50 — ATUALIZAÇÃO DO ESTADO OPERACIONAL
    // =================================================

    function atualizarEstadoCenario(alteracoes = {}) {

        const anterior = estado.embarcacao;


        estado = normalizarCenario({

            ...estado,

            ...alteracoes

        });


        if (anterior !== estado.embarcacao) {

            const condicoes =

                obterCondicoesDisponiveis(

                    estado.embarcacao

                );


            if (!condicoes.includes(estado.condicao)) {

                estado.condicao =

                    condicoes[0] || "making_way";

            }


            const registro = obterEmbarcacao(

                estado.embarcacao

            );


            if (registro) {

                if (

                    Number.isFinite(

                        registro.comprimentoMaximoExclusivo

                    ) &&

                    estado.comprimento >=

                        registro.comprimentoMaximoExclusivo

                ) {

                    estado.comprimento =

                        registro.comprimentoMaximoExclusivo - 1;

                }


                if (registro.modoOperacional) {

                    estado.modoOperacional =

                        registro.modoOperacional;

                } else if (

                    registro.modosOperacionais?.length

                ) {

                    estado.modoOperacional =

                        registro.modosOperacionais[0];

                } else {

                    estado.modoOperacional = null;

                }

            }

        }


        resultadoAtual = calcularCenario(estado);


        return resultadoAtual;

    }


    // =================================================
    // 51 — TESTES INTERNOS DO MOTOR
    // =================================================

    function testarMotorNormativo() {

        const casos = [

            {

                nome: "Propulsão mecânica com 50 m",

                cenario: {

                    embarcacao: "propulsao-mecanica",

                    comprimento: 50

                },

                verificar: r =>

                    r.luzesExibidas.filter(

                        s => s.tipo === "mastro"

                    ).length === 2

            },

            {

                nome: "Propulsão mecânica abaixo de 50 m",

                cenario: {

                    embarcacao: "propulsao-mecanica",

                    comprimento: 49.9

                },

                verificar: r =>

                    r.luzesExibidas.filter(

                        s => s.tipo === "mastro"

                    ).length === 1

            },

            {

                nome: "Reboque com exatamente 200 m",

                cenario: {

                    embarcacao: "rebocador-popa",

                    comprimento: 30,

                    comprimentoReboque: 200

                },

                verificar: r =>

                    r.luzesExibidas.filter(

                        s => s.posicao === "grupo_reboque"

                    ).length === 2

            },

            {

                nome: "Reboque superior a 200 m",

                cenario: {

                    embarcacao: "rebocador-popa",

                    comprimento: 30,

                    comprimentoReboque: 200.1

                },

                verificar: r =>

                    r.luzesExibidas.filter(

                        s => s.posicao === "grupo_reboque"

                    ).length === 3

            },

            {

                nome: "NUC sem seguimento",

                cenario: {

                    embarcacao: "sem-governo",

                    comprimento: 80,

                    condicao: "underway_no_way"

                },

                verificar: r =>

                    r.luzesExibidas.length === 2

            },

            {

                nome: "NUC com seguimento",

                cenario: {

                    embarcacao: "sem-governo",

                    comprimento: 80,

                    condicao: "making_way"

                },

                verificar: r =>

                    r.luzesExibidas.length === 5 &&

                    !r.luzesExibidas.some(

                        s => s.tipo === "mastro"

                    )

            },

            {

                nome: "RAM fundeada",

                cenario: {

                    embarcacao: "manobra-restrita",

                    comprimento: 80,

                    condicao: "at_anchor"

                },

                verificar: r =>

                    r.luzesExibidas.length === 5

            },

            {

                nome: "Dragagem fundeada sem obstrução",

                cenario: {

                    embarcacao: "dragagem",

                    comprimento: 80,

                    condicao: "at_anchor",

                    existeObstrucao: false

                },

                verificar: r =>

                    r.luzesExibidas.length === 3

            },

            {

                nome: "Dragagem fundeada com obstrução",

                cenario: {

                    embarcacao: "dragagem",

                    comprimento: 80,

                    condicao: "at_anchor",

                    existeObstrucao: true

                },

                verificar: r =>

                    r.luzesExibidas.length === 7

            },

            {

                nome: "Pesca sem arrasto — aparelho de 150 m",

                cenario: {

                    embarcacao: "pesca-sem-arrasto",

                    comprimento: 40,

                    aparelhoPesca: 150,

                    condicao: "underway_no_way"

                },

                verificar: r =>

                    r.luzesExibidas.length === 2

            },

            {

                nome: "Pesca sem arrasto — aparelho superior a 150 m",

                cenario: {

                    embarcacao: "pesca-sem-arrasto",

                    comprimento: 40,

                    aparelhoPesca: 150.1,

                    condicao: "underway_no_way"

                },

                verificar: r =>

                    r.luzesExibidas.length === 3

            },

            {

                nome: "Fundeada com 49,9 m — alternativa de uma luz",

                cenario: {

                    embarcacao: "fundeada",

                    comprimento: 49.9,

                    condicao: "at_anchor",

                    alternativaFundeio: "uma-luz"

                },

                verificar: r =>

                    r.luzesExibidas.length === 1

            },

            {

                nome: "Fundeada com exatamente 50 m",

                cenario: {

                    embarcacao: "fundeada",

                    comprimento: 50,

                    condicao: "at_anchor"

                },

                verificar: r =>

                    r.luzesExibidas.length === 2

            },

            {

                nome: "Fundeada com exatamente 100 m",

                cenario: {

                    embarcacao: "fundeada",

                    comprimento: 100,

                    condicao: "at_anchor"

                },

                verificar: r =>

                    r.iluminacaoConves?.obrigatoria === true

            },

            {

                nome: "Encalhada com 11,9 m",

                cenario: {

                    embarcacao: "encalhada",

                    comprimento: 11.9,

                    condicao: "aground"

                },

                verificar: r =>

                    r.luzesExibidas.length === 1

            },

            {

                nome: "Encalhada com exatamente 12 m",

                cenario: {

                    embarcacao: "encalhada",

                    comprimento: 12,

                    condicao: "aground"

                },

                verificar: r =>

                    r.luzesExibidas.length === 3

            },

            {

                nome: "Praticagem sem seguimento",

                cenario: {

                    embarcacao: "praticagem",

                    comprimento: 20,

                    condicao: "underway_no_way"

                },

                verificar: r =>

                    r.luzesExibidas.length === 5

            },

            {

                nome: "CBD sem sinais facultativos",

                cenario: {

                    embarcacao: "restrita-calado",

                    comprimento: 200,

                    exibirFacultativas: false

                },

                verificar: r =>

                    r.luzesExibidas.length === 5

            },

            {

                nome: "CBD com sinais facultativos",

                cenario: {

                    embarcacao: "restrita-calado",

                    comprimento: 200,

                    exibirFacultativas: true

                },

                verificar: r =>

                    r.luzesExibidas.length === 8

            }

        ];


        const resultados = casos.map(caso => {

            try {

                const resultado = calcularCenario({

                    ...criarEstadoInicial(),

                    ...caso.cenario

                });


                return {

                    nome: caso.nome,

                    aprovado:

                        resultado.valido &&

                        caso.verificar(resultado),

                    erros: resultado.erros

                };

            } catch (erro) {

                return {

                    nome: caso.nome,

                    aprovado: false,

                    erros: [erro.message]

                };

            }

        });


        return {

            total: resultados.length,

            aprovados:

                resultados.filter(

                    item => item.aprovado

                ).length,

            reprovados:

                resultados.filter(

                    item => !item.aprovado

                ).length,

            resultados

        };

    }


    // =================================================
    // FIM DA PARTE 2
    //
    // Inserir a Parte 3 imediatamente abaixo.
    //
    // NÃO ENCERRAR A FUNÇÃO PRINCIPAL.
    // =================================================
    /* =================================================
       PARTE 4 — INTERFACE INTERATIVA

       BRIDGE TRAINER PSCPP
       RIPEAM INTERACTIVE TRAINER

       Navigation Lights and Shapes Simulator

       Interface compatível com luzes-marcas.css
    ================================================= */


    // =================================================
    // 95 — CONSTRUÇÃO DA INTERFACE PRINCIPAL
    // =================================================

    function construirInterface() {

        return `

            <div class="lm-container">


                <!-- CABEÇALHO -->

                <div class="lm-header">

                    <div>

                        <span class="lm-section-label">

                            RIPEAM INTERACTIVE TRAINER

                        </span>

                        <h3>

                            Luzes e Marcas

                        </h3>

                        <p class="lm-header-subtitle">

                            Navigation Lights and Shapes

                        </p>

                    </div>

                    <span class="lm-version">

                        v${CONFIG.versao}

                    </span>

                </div>


                <!-- AVISO DE DESENVOLVIMENTO -->

                <div class="lm-attention">

                    <strong>

                        Versão experimental

                    </strong>

                    <p>

                        Simulador didático em desenvolvimento.

                        Configurações, posições e combinações

                        de sinais ainda sujeitas à validação

                        normativa e funcional.

                    </p>

                </div>


                <!-- NAVEGAÇÃO INTERNA -->

                <div

                    class="lm-tabs"

                    role="tablist"

                    aria-label="Luzes e Marcas"

                >

                    <button

                        type="button"

                        class="lm-tab active"

                        data-lm-tab="simulador"

                        role="tab"

                        aria-selected="true"

                        aria-controls="lm-tab-simulador"

                    >

                        Simulador

                    </button>


                    <button

                        type="button"

                        class="lm-tab"

                        data-lm-tab="alcances"

                        role="tab"

                        aria-selected="false"

                        aria-controls="lm-tab-alcances"

                    >

                        Alcances luminosos

                    </button>


                    <button

                        type="button"

                        class="lm-tab"

                        data-lm-tab="marcas"

                        role="tab"

                        aria-selected="false"

                        aria-controls="lm-tab-marcas"

                    >

                        Marcas diurnas

                    </button>


                    <button

                        type="button"

                        class="lm-tab"

                        data-lm-tab="treinamento"

                        role="tab"

                        aria-selected="false"

                        aria-controls="lm-tab-treinamento"

                    >

                        Treinamento

                    </button>

                </div>


                <!-- SIMULADOR -->

                <div

                    id="lm-tab-simulador"

                    class="lm-tab-panel"

                    role="tabpanel"

                    data-lm-panel="simulador"

                >

                    ${construirPainelSimulador()}

                </div>


                <!-- ALCANCES -->

                <div

                    id="lm-tab-alcances"

                    class="lm-tab-panel"

                    role="tabpanel"

                    data-lm-panel="alcances"

                    hidden

                >

                    ${construirPainelAlcances()}

                </div>


                <!-- MARCAS -->

                <div

                    id="lm-tab-marcas"

                    class="lm-tab-panel"

                    role="tabpanel"

                    data-lm-panel="marcas"

                    hidden

                >

                    <div class="lm-panel">

                        <h3 class="lm-panel-title">

                            Catálogo de marcas diurnas

                        </h3>

                        <div id="lm-catalogo-marcas"></div>

                    </div>

                </div>


                <!-- TREINAMENTO -->

                <div

                    id="lm-tab-treinamento"

                    class="lm-tab-panel"

                    role="tabpanel"

                    data-lm-panel="treinamento"

                    hidden

                >

                    <div

                        id="lm-treinamento"

                        class="lm-training"

                    >

                        <div class="lm-empty-state">

                            <h3>

                                Treinamento de reconhecimento

                            </h3>

                            <p>

                                Módulo reservado para a próxima

                                etapa de desenvolvimento.

                            </p>

                        </div>

                    </div>

                </div>


            </div>

        `;

    }


    // =================================================
    // 96 — PAINEL PRINCIPAL DO SIMULADOR
    // =================================================

    function construirPainelSimulador() {

        return `

            <div class="lm-simulator-layout">


                <!-- CONTROLES OPERACIONAIS -->

                <div class="lm-controls">

                    ${construirPainelControles()}

                </div>


                <!-- VISUALIZAÇÃO -->

                <div class="lm-visualization">

                    ${construirPainelVisualizacao()}

                </div>


            </div>


            <!-- INFORMAÇÕES COMPLEMENTARES -->

            <div class="lm-panel">

                <h3 class="lm-panel-title">

                    Configuração dos sinais

                </h3>

                <h4>Luzes de navegação</h4>

                <div id="lm-lista-luzes"></div>

                <h4>Marcas diurnas</h4>

                <div id="lm-lista-marcas"></div>

            </div>


            <div id="lm-observacoes"></div>

            <div id="lm-referencias"></div>

        `;

    }


    // =================================================
    // 97 — CONTROLES OPERACIONAIS
    // =================================================

    function construirPainelControles() {

        return `

            <h3 class="lm-panel-title">

                Configuração operacional

            </h3>


            <!-- EMBARCAÇÃO -->

            <div class="lm-control-group">

                <label

                    class="lm-control-label"

                    for="lm-embarcacao"

                >

                    Tipo de embarcação

                </label>

                <select

                    id="lm-embarcacao"

                    class="lm-select"

                ></select>

            </div>


            <!-- COMPRIMENTO -->

            <div class="lm-control-group">

                <label

                    class="lm-control-label"

                    for="lm-comprimento"

                >

                    Comprimento da embarcação (m)

                </label>

                <input

                    id="lm-comprimento"

                    class="lm-input"

                    type="number"

                    min="0.1"

                    step="0.1"

                    value="100"

                >

                <small class="lm-control-help">

                    Length overall — LOA

                </small>

            </div>


            <!-- CONDIÇÃO OPERACIONAL -->

            <div class="lm-control-group">

                <label

                    class="lm-control-label"

                    for="lm-condicao"

                >

                    Condição operacional

                </label>

                <select

                    id="lm-condicao"

                    class="lm-select"

                ></select>

            </div>


            <!-- OBSERVAÇÃO -->

            <div class="lm-control-group">

                <span class="lm-control-label">

                    Condição de observação

                </span>

                <div class="lm-mode-selector">

                    <button

                        type="button"

                        class="lm-mode-button"

                        data-lm-observacao="dia"

                        aria-pressed="false"

                    >

                        ☀️ Dia

                    </button>


                    <button

                        type="button"

                        class="lm-mode-button active"

                        data-lm-observacao="noite"

                        aria-pressed="true"

                    >

                        🌙 Noite

                    </button>


                    <button

                        type="button"

                        class="lm-mode-button"

                        data-lm-observacao="dia_visibilidade_restrita"

                        aria-pressed="false"

                    >

                        Dia — vis. restrita

                    </button>


                    <button

                        type="button"

                        class="lm-mode-button"

                        data-lm-observacao="noite_visibilidade_restrita"

                        aria-pressed="false"

                    >

                        Noite — vis. restrita

                    </button>

                </div>

            </div>


            <!-- CONTROLES CONDICIONAIS -->

            <div

                id="lm-controles-condicionais"

                class="lm-conditional-controls"

            ></div>


            <div class="lm-control-divider"></div>


            <!-- PREFERÊNCIAS -->

            <div class="lm-control-group">

                <span class="lm-control-label">

                    Opções de apresentação

                </span>


                <label class="lm-checkbox">

                    <input

                        type="checkbox"

                        id="lm-facultativas"

                    >

                    Incluir sinais facultativos

                </label>


                <label class="lm-checkbox">

                    <input

                        type="checkbox"

                        id="lm-exibir-setores"

                        checked

                    >

                    Exibir diagrama dos setores

                </label>


                <label class="lm-checkbox">

                    <input

                        type="checkbox"

                        id="lm-nao-visiveis"

                        checked

                    >

                    Listar também sinais não visíveis

                </label>


                <label

                    class="lm-checkbox"

                    id="lm-opcao-luzes-dia"

                    hidden

                >

                    <input

                        type="checkbox"

                        id="lm-luzes-dia"

                    >

                    Exibir luzes durante o dia

                </label>

            </div>


            <div class="lm-button-group">

                <button

                    type="button"

                    id="lm-restaurar"

                    class="lm-button-secondary"

                >

                    Restaurar configuração

                </button>

            </div>

        `;

    }


    // =================================================
    // 98 — PAINEL DE VISUALIZAÇÃO
    // =================================================

    function construirPainelVisualizacao() {

        return `

            <div class="lm-instrument">


                <div class="lm-instrument-header">

                    <div>

                        <span class="lm-instrument-label">

                            VISTA DO OBSERVADOR

                        </span>

                        <h3 id="lm-nome-embarcacao">

                            —

                        </h3>

                    </div>


                    <span

                        id="lm-condicao-atual"

                        class="lm-instrument-status"

                    >

                        —

                    </span>

                </div>


                <!-- CENÁRIO SVG -->

                <div

                    id="lm-cena"

                    class="lm-scene"

                    data-mode="noite"

                    data-visibility="normal"

                ></div>


                <p class="lm-scene-caption">

                    Representação esquemática.

                    Dimensões e espaçamentos sem escala.

                </p>


                <!-- CONTROLE ANGULAR -->

                ${construirControleAngular()}


            </div>


            <!-- ERROS DO CENÁRIO -->

            <div

                id="lm-erros"

                hidden

            ></div>


            <!-- INDICADORES -->

            <div id="lm-indicadores"></div>


            <!-- DIAGRAMA ANGULAR -->

            <div

                id="lm-painel-setores"

                class="lm-sector-panel"

            >

                <h3 class="lm-panel-title">

                    Setores de visibilidade

                </h3>

                <p class="lm-control-help">

                    Horizontal sectors of visibility

                </p>


                <div

                    id="lm-diagrama-setores"

                    class="lm-sector-diagram"

                ></div>


                <div

                    id="lm-legenda-setores"

                    class="lm-sector-legend"

                ></div>


                <p class="lm-simulator-note">

                    Setores geométricos nominais.

                    A intensidade luminosa, as ocultações

                    e as tolerâncias do Anexo I ainda

                    não estão modeladas.

                </p>

            </div>

        `;

    }


    // =================================================
    // 99 — CONTROLE ANGULAR
    // =================================================

    function construirControleAngular() {

        return `

            <div class="lm-angle-panel">


                <div class="lm-angle-header">

                    <span>

                        Ângulo relativo do observador

                    </span>

                    <strong

                        id="lm-valor-angulo"

                        class="lm-angle-value"

                    >

                        045°

                    </strong>

                </div>


                <p

                    id="lm-descricao-angulo"

                    class="lm-angle-description"

                ></p>


                <input

                    type="range"

                    id="lm-angulo"

                    min="0"

                    max="360"

                    step="0.5"

                    value="45"

                    aria-label="Ângulo relativo do observador"

                >


                <div class="lm-angle-scale">

                    <span>000°</span>

                    <span>090°</span>

                    <span>180°</span>

                    <span>270°</span>

                    <span>360°</span>

                </div>


                <div class="lm-angle-presets">

                    ${[

                        [0, "Proa"],

                        [45, "Amura BE"],

                        [90, "Través BE"],

                        [112.5, "112,5°"],

                        [135, "Alheta BE"],

                        [180, "Popa"],

                        [225, "Alheta BB"],

                        [247.5, "247,5°"],

                        [270, "Través BB"],

                        [315, "Amura BB"]

                    ].map(([angulo, nome]) => `

                        <button

                            type="button"

                            class="lm-angle-button"

                            data-lm-angulo="${angulo}"

                            aria-pressed="false"

                        >

                            ${nome}

                        </button>

                    `).join("")}

                </div>

            </div>

        `;

    }


    // =================================================
    // 100 — PAINEL DE ALCANCES
    // =================================================

    function construirPainelAlcances() {

        return `

            <div class="lm-panel">

                <h3 class="lm-panel-title">

                    Alcance mínimo das luzes

                </h3>

                <p>

                    Visibility of lights

                </p>

                <div id="lm-tabela-alcances"></div>

                <div class="lm-attention">

                    <strong>

                        Atenção do Prático

                    </strong>

                    <p>

                        O alcance mínimo regulamentar não

                        representa uma distância garantida

                        de detecção em qualquer condição

                        meteorológica.

                    </p>

                </div>

            </div>

        `;

    }


    // =================================================
    // 101 — INDEXAÇÃO DOS ELEMENTOS HTML
    // =================================================

    function localizarElementosInterface() {

        const ids = {

            embarcacao: "lm-embarcacao",

            comprimento: "lm-comprimento",

            condicao: "lm-condicao",

            angulo: "lm-angulo",

            facultativas: "lm-facultativas",

            exibirSetores: "lm-exibir-setores",

            naoVisiveis: "lm-nao-visiveis",

            luzesDia: "lm-luzes-dia",

            opcaoLuzesDia: "lm-opcao-luzes-dia",

            restaurar: "lm-restaurar",

            controlesCondicionais:

                "lm-controles-condicionais",

            cena: "lm-cena",

            erros: "lm-erros",

            indicadores: "lm-indicadores",

            painelSetores: "lm-painel-setores",

            diagramaSetores: "lm-diagrama-setores",

            legendaSetores: "lm-legenda-setores",

            listaLuzes: "lm-lista-luzes",

            listaMarcas: "lm-lista-marcas",

            observacoes: "lm-observacoes",

            referencias: "lm-referencias",

            tabelaAlcances: "lm-tabela-alcances",

            catalogoMarcas: "lm-catalogo-marcas",

            valorAngulo: "lm-valor-angulo",

            descricaoAngulo: "lm-descricao-angulo",

            nomeEmbarcacao: "lm-nome-embarcacao",

            condicaoAtual: "lm-condicao-atual",

            treinamento: "lm-treinamento"

        };


        for (

            const [chave, id] of

            Object.entries(ids)

        ) {

            elementos[chave] =

                raizModulo.querySelector(

                    "#" + id

                );

        }


        return [

            "embarcacao",

            "comprimento",

            "condicao",

            "angulo",

            "cena"

        ].every(

            chave => Boolean(elementos[chave])

        );

    }


    // =================================================
    // 102 — SELETOR DE EMBARCAÇÕES
    // =================================================

    function preencherSeletorEmbarcacoes() {

        if (!elementos.embarcacao) {

            return;

        }


        elementos.embarcacao.innerHTML =

            DADOS.embarcacoes.map(registro => `

                <option

                    value="${escaparHTML(registro.id)}"

                >

                    ${escaparHTML(obterNome(registro))}

                </option>

            `).join("");


        elementos.embarcacao.value =

            estado.embarcacao;

    }


    // =================================================
    // 103 — SELETOR DE CONDIÇÕES OPERACIONAIS
    // =================================================

    function preencherSeletorCondicoes() {

        const condicoes =

            obterCondicoesDisponiveis(

                estado.embarcacao

            );


        elementos.condicao.innerHTML =

            condicoes.map(id => `

                <option value="${escaparHTML(id)}">

                    ${escaparHTML(

                        obterNomeCondicao(id)

                    )}

                </option>

            `).join("");


        if (!condicoes.includes(estado.condicao)) {

            estado.condicao =

                condicoes[0] || "making_way";

        }


        elementos.condicao.value =

            estado.condicao;

    }


    // =================================================
    // 104 — COMPONENTES DOS CONTROLES CONDICIONAIS
    // =================================================

    function criarControleNumerico(

        chave,

        titulo,

        valor,

        minimo = 0,

        unidade = ""

    ) {

        return `

            <div class="lm-control-group">

                <label

                    class="lm-control-label"

                    for="lm-extra-${chave}"

                >

                    ${escaparHTML(titulo)}

                    ${unidade ? `(${unidade})` : ""}

                </label>

                <input

                    id="lm-extra-${chave}"

                    class="lm-input"

                    type="number"

                    min="${minimo}"

                    step="0.1"

                    data-lm-estado="${chave}"

                    value="${escaparHTML(valor ?? "")}"

                >

            </div>

        `;

    }


    function criarControleCheckbox(

        chave,

        titulo,

        marcado

    ) {

        return `

            <label class="lm-checkbox">

                <input

                    type="checkbox"

                    data-lm-estado="${chave}"

                    ${marcado ? "checked" : ""}

                >

                ${escaparHTML(titulo)}

            </label>

        `;

    }


    function criarControleSelect(

        chave,

        titulo,

        opcoes,

        selecionado

    ) {

        return `

            <div class="lm-control-group">

                <label

                    class="lm-control-label"

                    for="lm-extra-${chave}"

                >

                    ${escaparHTML(titulo)}

                </label>


                <select

                    id="lm-extra-${chave}"

                    class="lm-select"

                    data-lm-estado="${chave}"

                >

                    ${opcoes.map(opcao => `

                        <option

                            value="${escaparHTML(opcao.valor)}"

                            ${opcao.valor === selecionado

                                ? "selected"

                                : ""

                            }

                        >

                            ${escaparHTML(opcao.texto)}

                        </option>

                    `).join("")}

                </select>

            </div>

        `;

    }


    // =================================================
    // 105 — CONTROLES DE REBOQUE
    // =================================================

    function construirControlesReboque() {

        if (![

            "rebocador-popa",

            "embarcacao-rebocada",

            "reboque-manobra-restrita"

        ].includes(estado.embarcacao)) {

            return "";

        }


        return criarControleNumerico(

            "comprimentoReboque",

            "Comprimento total do reboque",

            estado.comprimentoReboque,

            0.1,

            "m"

        ) + `

            <p class="lm-control-help">

                Medido da popa da embarcação

                rebocadora até a extremidade

                de ré do reboque.

            </p>

        `;

    }


    // =================================================
    // 106 — CONTROLES DE PESCA
    // =================================================

    function construirControlesPesca() {

        if (

            estado.embarcacao !==

                "pesca-sem-arrasto"

        ) {

            return "";

        }


        return criarControleNumerico(

            "aparelhoPesca",

            "Extensão horizontal do aparelho de pesca",

            estado.aparelhoPesca,

            0,

            "m"

        );

    }


    // =================================================
    // 107 — CONTROLES DE DRAGAGEM
    // =================================================

    function construirControlesDragagem() {

        if (estado.embarcacao !== "dragagem") {

            return "";

        }


        let html = criarControleCheckbox(

            "existeObstrucao",

            "Existe obstrução à passagem",

            estado.existeObstrucao

        );


        if (estado.existeObstrucao) {

            html += criarControleSelect(

                "ladoObstruido",

                "Lado da obstrução",

                [

                    {

                        valor: "bombordo",

                        texto: "Bombordo — Port"

                    },

                    {

                        valor: "boreste",

                        texto: "Boreste — Starboard"

                    }

                ],

                estado.ladoObstruido

            );

        }


        return html;

    }


    // =================================================
    // 108 — CONTROLES DE FUNDEIO E ENCALHE
    // =================================================

    function construirControlesFundeio() {

        const fundeio =

            estado.condicao === "at_anchor";


        const encalhe =

            estado.embarcacao === "encalhada";


        if (!fundeio && !encalhe) {

            return "";

        }


        let html = "";


        if (estado.comprimento < 50) {

            html += criarControleSelect(

                "alternativaFundeio",

                "Configuração das luzes de fundeio",

                [

                    {

                        valor: "uma-luz",

                        texto: "Uma luz circular branca"

                    },

                    {

                        valor: "duas-luzes",

                        texto: "Duas luzes circulares brancas"

                    }

                ],

                estado.alternativaFundeio

            );

        }


        if (

            estado.embarcacao === "fundeada" &&

            estado.comprimento < 100

        ) {

            html += criarControleCheckbox(

                "exibirIluminacaoConves",

                "Incluir iluminação do convés",

                estado.exibirIluminacaoConves

            );

        }


        if (

            estado.embarcacao === "fundeada" &&

            estado.comprimento < 7

        ) {

            html += `

                <div class="lm-control-group">

                    <strong>

                        Condições da Regra 30(e)

                    </strong>

                    ${criarControleCheckbox(

                        "foraAreasNavegacaoNormal",

                        "Fora de áreas de navegação normal",

                        estado.foraAreasNavegacaoNormal

                    )}

                    ${criarControleCheckbox(

                        "foraCanalEstreito",

                        "Fora de canal estreito",

                        estado.foraCanalEstreito

                    )}

                    ${criarControleCheckbox(

                        "foraViaNavegavel",

                        "Fora de via navegável",

                        estado.foraViaNavegavel

                    )}

                    ${criarControleCheckbox(

                        "foraFundeadouro",

                        "Fora de fundeadouro",

                        estado.foraFundeadouro

                    )}

                    ${criarControleCheckbox(

                        "afastadaDessasAreas",

                        "Afastada dessas áreas",

                        estado.afastadaDessasAreas

                    )}

                </div>

            `;

        }


        return html;

    }


    // =================================================
    // 109 — EMBARCAÇÕES MENORES QUE 7 METROS
    // =================================================

    function construirControlesPequenaEmbarcacao() {

        if (

            estado.embarcacao !==

                "propulsao-menor-7"

        ) {

            return "";

        }


        return criarControleNumerico(

            "velocidadeMaxima",

            "Velocidade máxima da embarcação",

            estado.velocidadeMaxima,

            0,

            "nós"

        ) +

        criarControleCheckbox(

            "bordosPraticaveis",

            "É praticável exibir luzes de bordo",

            estado.bordosPraticaveis

        );

    }


    // =================================================
    // 110 — MODOS OPERACIONAIS ESPECIAIS
    // =================================================

    function construirControlesModoOperacional() {

        const registro = obterEmbarcacao(

            estado.embarcacao

        );


        if (!registro) {

            return "";

        }


        if (registro.modoOperacional) {

            return `

                <div class="lm-control-group">

                    <strong>

                        Modo operacional

                    </strong>

                    <p>

                        ${escaparHTML(

                            registro.modoOperacional

                                .replace(/_/g, " ")

                        )}

                    </p>

                </div>

            `;

        }


        if (

            Array.isArray(

                registro.modosOperacionais

            )

        ) {

            return criarControleSelect(

                "modoOperacional",

                "Modo operacional",

                registro.modosOperacionais.map(

                    modo => ({

                        valor: modo,

                        texto: modo.replace(/_/g, " ")

                    })

                ),

                estado.modoOperacional

            );

        }


        return "";

    }


    // =================================================
    // 111 — ATUALIZAÇÃO DOS CONTROLES CONDICIONAIS
    // =================================================

    function atualizarControlesCondicionais() {

        if (!elementos.controlesCondicionais) {

            return;

        }


        const html = [

            construirControlesReboque(),

            construirControlesPesca(),

            construirControlesDragagem(),

            construirControlesFundeio(),

            construirControlesPequenaEmbarcacao(),

            construirControlesModoOperacional()

        ].join("");


        elementos.controlesCondicionais.innerHTML =

            html;


        elementos.controlesCondicionais.hidden =

            html.trim() === "";

    }


    // =================================================
    // 112 — SINCRONIZAÇÃO DOS CONTROLES
    // =================================================

    function sincronizarControles() {

        elementos.embarcacao.value =

            estado.embarcacao;


        elementos.comprimento.value =

            estado.comprimento ?? "";


        elementos.condicao.value =

            estado.condicao;


        elementos.angulo.value =

            estado.angulo ?? 0;


        elementos.facultativas.checked =

            estado.exibirFacultativas;


        elementos.exibirSetores.checked =

            estado.exibirSetores;


        elementos.naoVisiveis.checked =

            estado.exibirSinaisNaoVisiveis;


        elementos.luzesDia.checked =

            estado.exibirLuzesDuranteDia;


        elementos.opcaoLuzesDia.hidden =

            estado.observacao !== "dia";


        // ---------------------------------------------
        // Botões de observação
        // ---------------------------------------------

        raizModulo.querySelectorAll(

            "[data-lm-observacao]"

        ).forEach(botao => {

            const ativo =

                botao.dataset.lmObservacao ===

                estado.observacao;


            botao.classList.toggle(

                "active",

                ativo

            );


            botao.setAttribute(

                "aria-pressed",

                String(ativo)

            );

        });


        // ---------------------------------------------
        // Botões de ângulo
        // ---------------------------------------------

        raizModulo.querySelectorAll(

            "[data-lm-angulo]"

        ).forEach(botao => {

            const ativo = angulosEquivalentes(

                Number(botao.dataset.lmAngulo),

                estado.angulo

            );


            botao.classList.toggle(

                "active",

                ativo

            );


            botao.setAttribute(

                "aria-pressed",

                String(ativo)

            );

        });

    }


    // =================================================
    // 113 — NAVEGAÇÃO ENTRE ABAS
    //
    // Cada aba possui painel independente.
    // Não utiliza rolagem para outros assuntos.
    // =================================================

    function abrirAbaLuzesMarcas(id) {

        const abasPermitidas = [

            "simulador",

            "alcances",

            "marcas",

            "treinamento"

        ];


        if (!abasPermitidas.includes(id)) {

            return false;

        }


        estado.abaAtiva = id;


        raizModulo.querySelectorAll(

            "[data-lm-tab]"

        ).forEach(botao => {

            const ativo =

                botao.dataset.lmTab === id;


            botao.classList.toggle(

                "active",

                ativo

            );


            botao.setAttribute(

                "aria-selected",

                String(ativo)

            );

        });


        raizModulo.querySelectorAll(

            "[data-lm-panel]"

        ).forEach(painel => {

            painel.hidden =

                painel.dataset.lmPanel !== id;

        });


        return true;

    }


    // =================================================
    // 114 — ATUALIZAÇÃO CENTRAL DA INTERFACE
    // =================================================

    function atualizarInterface(

        alteracoes = {},

        opcoes = {}

    ) {

        atualizarEstadoCenario(alteracoes);


        if (opcoes.recarregarCondicoes) {

            preencherSeletorCondicoes();

        }


        if (opcoes.recarregarControles) {

            atualizarControlesCondicionais();

        }


        sincronizarControles();


        atualizarRepresentacaoGrafica(

            resultadoAtual

        );


        if (opcoes.salvar) {

            salvarPreferencias();

        }


        return resultadoAtual;

    }


    // =================================================
    // 115 — RESTAURAÇÃO DO SIMULADOR
    // =================================================

    function restaurarSimulador() {

        estado = criarEstadoInicial();


        preencherSeletorEmbarcacoes();

        preencherSeletorCondicoes();

        atualizarControlesCondicionais();


        atualizarInterface(

            {},

            {

                salvar: true

            }

        );


        abrirAbaLuzesMarcas("simulador");

    }


    // =================================================
    // 116 — EVENTOS DE CLIQUE
    // =================================================

    function tratarCliqueInterface(evento) {

        const botao = evento.target.closest(

            "button"

        );


        if (

            !botao ||

            !raizModulo.contains(botao)

        ) {

            return;

        }


        // Navegação interna.

        if (botao.dataset.lmTab) {

            abrirAbaLuzesMarcas(

                botao.dataset.lmTab

            );

            return;

        }


        // Condição de observação.

        if (botao.dataset.lmObservacao) {

            atualizarInterface({

                observacao:

                    botao.dataset.lmObservacao

            });

            return;

        }


        // Ângulo predefinido.

        if (

            botao.dataset.lmAngulo !== undefined

        ) {

            atualizarInterface({

                angulo:

                    Number(botao.dataset.lmAngulo)

            });

            return;

        }


        // Restaurar configuração.

        if (botao.id === "lm-restaurar") {

            restaurarSimulador();

        }

    }


    // =================================================
    // 117 — EVENTOS DOS SELETORES
    // =================================================

    function tratarAlteracaoInterface(evento) {

        const alvo = evento.target;


        switch (alvo.id) {

            case "lm-embarcacao":

                atualizarInterface(

                    {

                        embarcacao: alvo.value

                    },

                    {

                        recarregarCondicoes: true,

                        recarregarControles: true

                    }

                );

                return;


            case "lm-comprimento":

                atualizarInterface(

                    {

                        comprimento: alvo.value

                    },

                    {

                        recarregarControles: true

                    }

                );

                return;


            case "lm-condicao":

                atualizarInterface(

                    {

                        condicao: alvo.value

                    },

                    {

                        recarregarControles: true

                    }

                );

                return;


            case "lm-facultativas":

                atualizarInterface({

                    exibirFacultativas: alvo.checked

                });

                return;


            case "lm-exibir-setores":

                atualizarInterface(

                    {

                        exibirSetores: alvo.checked

                    },

                    {

                        salvar: true

                    }

                );

                return;


            case "lm-nao-visiveis":

                atualizarInterface(

                    {

                        exibirSinaisNaoVisiveis:

                            alvo.checked

                    },

                    {

                        salvar: true

                    }

                );

                return;


            case "lm-luzes-dia":

                atualizarInterface({

                    exibirLuzesDuranteDia:

                        alvo.checked

                });

                return;

        }


        // ---------------------------------------------
        // Controles condicionais dinâmicos
        // ---------------------------------------------

        const chave = alvo.dataset.lmEstado;


        if (!chave) {

            return;

        }


        const chavesPermitidas = [

            "comprimentoReboque",

            "aparelhoPesca",

            "velocidadeMaxima",

            "existeObstrucao",

            "ladoObstruido",

            "modoOperacional",

            "alternativaFundeio",

            "bordosPraticaveis",

            "exibirIluminacaoConves",

            "foraAreasNavegacaoNormal",

            "foraCanalEstreito",

            "foraViaNavegavel",

            "foraFundeadouro",

            "afastadaDessasAreas"

        ];


        if (!chavesPermitidas.includes(chave)) {

            return;

        }


        const valor = alvo.type === "checkbox"

            ? alvo.checked

            : alvo.value;


        atualizarInterface(

            {

                [chave]: valor

            },

            {

                recarregarControles:

                    chave === "existeObstrucao"

            }

        );

    }


    // =================================================
    // 118 — CONTROLE ANGULAR EM TEMPO REAL
    // =================================================

    function tratarEntradaInterface(evento) {

        if (evento.target.id !== "lm-angulo") {

            return;

        }


        const valor = Number(

            evento.target.value

        );


        atualizarEstadoCenario({

            angulo: valor

        });


        atualizarRepresentacaoGrafica(

            resultadoAtual

        );


        // Mantém o controle na extremidade 360°,

        // embora o motor normalize 360° para 000°.

        elementos.angulo.value = valor;


        raizModulo.querySelectorAll(

            "[data-lm-angulo]"

        ).forEach(botao => {

            const ativo = angulosEquivalentes(

                Number(botao.dataset.lmAngulo),

                estado.angulo

            );


            botao.classList.toggle(

                "active",

                ativo

            );


            botao.setAttribute(

                "aria-pressed",

                String(ativo)

            );

        });

    }


    // =================================================
    // 119 — REGISTRO DOS EVENTOS
    //
    // Delegação de eventos.
    // Compatível com controles gerados dinamicamente.
    // =================================================

    function registrarEventosInterface() {

        if (controladorEventos) {

            controladorEventos.abort();

        }


        controladorEventos = new AbortController();


        const opcoes = {

            signal: controladorEventos.signal

        };


        raizModulo.addEventListener(

            "click",

            tratarCliqueInterface,

            opcoes

        );


        raizModulo.addEventListener(

            "change",

            tratarAlteracaoInterface,

            opcoes

        );


        raizModulo.addEventListener(

            "input",

            tratarEntradaInterface,

            opcoes

        );

    }


    // =================================================
    // 120 — MONTAGEM DA INTERFACE
    // =================================================
       /* =================================================
       PARTE 3 — MOTOR DE REPRESENTAÇÃO GRÁFICA

       BRIDGE TRAINER PSCPP
       RIPEAM INTERACTIVE TRAINER

       Renderização SVG independente.
       Sem imagens ou bibliotecas externas.
    ================================================= */


    // =================================================
    // 52 — CONFIGURAÇÃO GRÁFICA
    //
    // Dimensões exclusivamente didáticas.
    // Não representam medidas do Anexo I.
    // =================================================

    const GRAFICOS = Object.freeze({

        largura: 720,

        altura: 400,

        centroX: 360,

        linhaAgua: 302,

        escalaLongitudinal: 2.6,

        escalaTransversal: 2.1,

        escalaVertical: 1.8,

        raioLuz: 5.5,

        raioMarca: 10,

        centroSetoresX: 200,

        centroSetoresY: 200,

        raioSetores: 145

    });


    // =================================================
    // 53 — SISTEMA DE COORDENADAS DA EMBARCAÇÃO
    //
    // x positivo = vante
    // y positivo = boreste
    // z positivo = acima da linha d'água
    //
    // Sistema esquemático, sem escala física.
    // =================================================

    const POSICOES_GRAFICAS = Object.freeze({

        mastro_vante: {

            x: 60, y: 0, z: 92

        },

        mastro_re: {

            x: -58, y: 0, z: 116

        },

        mastro: {

            x: 0, y: 0, z: 104

        },

        topo_mastro: {

            x: 0, y: 0, z: 115

        },

        topo_mastro_vante: {

            x: 60, y: 0, z: 112

        },

        grupo_reboque: {

            x: 60, y: 0, z: 80

        },

        sinais_centrais: {

            x: 0, y: 0, z: 100

        },

        proa: {

            x: 95, y: 0, z: 48

        },

        popa: {

            x: -98, y: 0, z: 29

        },

        boreste: {

            x: 35, y: 20, z: 35

        },

        bombordo: {

            x: 35, y: -20, z: 35

        },

        proa_boreste: {

            x: 90, y: 20, z: 35

        },

        proa_bombordo: {

            x: 90, y: -20, z: 35

        },

        melhor_visibilidade: {

            x: 0, y: 0, z: 105

        },

        direcao_aparelho_pesca: {

            x: -45, y: 35, z: 65

        },

        obstrucao_boreste: {

            x: 0, y: 42, z: 65

        },

        obstrucao_bombordo: {

            x: 0, y: -42, z: 65

        },

        passagem_boreste: {

            x: 0, y: 42, z: 65

        },

        passagem_bombordo: {

            x: 0, y: -42, z: 65

        },

        extremidade_verga_boreste: {

            x: 60, y: 38, z: 88

        },

        extremidade_verga_bombordo: {

            x: 60, y: -38, z: 88

        }

    });


    // =================================================
    // 54 — CLASSES VISUAIS DAS CORES
    // =================================================

    const CLASSES_CORES = Object.freeze({

        branca: "white",

        vermelha: "red",

        verde: "green",

        amarela: "yellow"

    });


    // =================================================
    // 55 — PROJEÇÃO DA EMBARCAÇÃO
    //
    // Projeção ortográfica horizontal.
    //
    // Não simula perspectiva, distância,
    // ocultação real ou movimento do mar.
    // =================================================

    function projetarPonto(

        x,

        y,

        z,

        angulo

    ) {

        const a = grausParaRadianos(

            normalizarAngulo(angulo) ?? 0

        );


        const longitudinal =

            x * GRAFICOS.escalaLongitudinal;


        const transversal =

            y * GRAFICOS.escalaTransversal;


        return {

            x:

                GRAFICOS.centroX +

                longitudinal * Math.sin(a) -

                transversal * Math.cos(a),


            y:

                GRAFICOS.linhaAgua -

                z * GRAFICOS.escalaVertical,


            profundidade:

                x * Math.cos(a) +

                y * Math.sin(a)

        };

    }


    function formatarCoordenada(valor) {

        return Number(valor.toFixed(2));

    }


    function projetarPoligono(pontos, angulo) {

        return pontos.map(ponto => {

            const p = projetarPonto(

                ponto[0],

                ponto[1],

                ponto[2],

                angulo

            );


            return [

                formatarCoordenada(p.x),

                formatarCoordenada(p.y)

            ].join(",");

        }).join(" ");

    }


    // =================================================
    // 56 — LINHAS E POLÍGONOS SVG
    // =================================================

    function criarLinhaSVG(

        pontoA,

        pontoB,

        angulo,

        classe = "lm-mast"

    ) {

        const a = projetarPonto(

            ...pontoA,

            angulo

        );


        const b = projetarPonto(

            ...pontoB,

            angulo

        );


        return `

            <line

                x1="${formatarCoordenada(a.x)}"

                y1="${formatarCoordenada(a.y)}"

                x2="${formatarCoordenada(b.x)}"

                y2="${formatarCoordenada(b.y)}"

                class="${classe}"

            />

        `;

    }


    function criarPoligonoSVG(

        pontos,

        angulo,

        classe

    ) {

        return `

            <polygon

                points="${projetarPoligono(

                    pontos,

                    angulo

                )}"

                class="${classe}"

            />

        `;

    }


    // =================================================
    // 57 — MODELO GEOMÉTRICO DO CASCO
    // =================================================

    function obterGeometriaCasco() {

        const secoes = [

            { x: -100, boca: 15 },

            { x: -80, boca: 23 },

            { x: 0, boca: 25 },

            { x: 65, boca: 21 },

            { x: 90, boca: 12 },

            { x: 105, boca: 0 }

        ];


        const faces = [];


        for (

            let i = 0;

            i < secoes.length - 1;

            i++

        ) {

            const a = secoes[i];

            const b = secoes[i + 1];


            for (const lado of [-1, 1]) {

                faces.push([

                    [a.x, lado * a.boca, 23],

                    [b.x, lado * b.boca, 23],

                    [b.x, lado * b.boca * 0.8, 0],

                    [a.x, lado * a.boca * 0.8, 0]

                ]);

            }

        }


        // Espelho de popa.

        faces.push([

            [-100, -15, 23],

            [-100, 15, 23],

            [-100, 12, 0],

            [-100, -12, 0]

        ]);


        return faces;

    }


    // =================================================
    // 58 — GEOMETRIA DA SUPERESTRUTURA
    // =================================================

    function criarBlocoGeometrico(

        xMin,

        xMax,

        yMin,

        yMax,

        zMin,

        zMax

    ) {

        return [

            [

                [xMin, yMin, zMin],

                [xMax, yMin, zMin],

                [xMax, yMin, zMax],

                [xMin, yMin, zMax]

            ],

            [

                [xMin, yMax, zMin],

                [xMax, yMax, zMin],

                [xMax, yMax, zMax],

                [xMin, yMax, zMax]

            ],

            [

                [xMin, yMin, zMin],

                [xMin, yMax, zMin],

                [xMin, yMax, zMax],

                [xMin, yMin, zMax]

            ],

            [

                [xMax, yMin, zMin],

                [xMax, yMax, zMin],

                [xMax, yMax, zMax],

                [xMax, yMin, zMax]

            ]

        ];

    }


    function obterGeometriaSuperestrutura() {

        return [

            ...criarBlocoGeometrico(

                -82, -28,

                -19, 19,

                23, 45

            ),

            ...criarBlocoGeometrico(

                -75, -35,

                -17, 17,

                45, 58

            ),

            ...criarBlocoGeometrico(

                -66, -48,

                -8, 8,

                58, 72

            )

        ];

    }


    // =================================================
    // 59 — PROFUNDIDADE DAS FACES
    // =================================================

    function calcularProfundidadeFace(

        pontos,

        angulo

    ) {

        const total = pontos.reduce(

            (soma, ponto) =>

                soma +

                projetarPonto(

                    ...ponto,

                    angulo

                ).profundidade,

            0

        );


        return total / pontos.length;

    }


    // =================================================
    // 60 — RENDERIZAÇÃO DO CASCO
    // =================================================

    function renderizarCascoSVG(angulo) {

        const faces = obterGeometriaCasco();


        return faces.sort(

            (a, b) =>

                calcularProfundidadeFace(a, angulo) -

                calcularProfundidadeFace(b, angulo)

        ).map(

            face => criarPoligonoSVG(

                face,

                angulo,

                "lm-hull"

            )

        ).join("");

    }


    // =================================================
    // 61 — RENDERIZAÇÃO DA SUPERESTRUTURA
    // =================================================

    function renderizarSuperestruturaSVG(angulo) {

        const faces =

            obterGeometriaSuperestrutura();


        return faces.sort(

            (a, b) =>

                calcularProfundidadeFace(a, angulo) -

                calcularProfundidadeFace(b, angulo)

        ).map(

            face => criarPoligonoSVG(

                face,

                angulo,

                "lm-superstructure"

            )

        ).join("");

    }


    // =================================================
    // 62 — RENDERIZAÇÃO DOS MASTROS
    // =================================================

    function renderizarMastrosSVG(angulo) {

        return [

            criarLinhaSVG(

                [60, 0, 23],

                [60, 0, 105],

                angulo

            ),

            criarLinhaSVG(

                [-58, 0, 72],

                [-58, 0, 125],

                angulo

            ),

            criarLinhaSVG(

                [0, 0, 23],

                [0, 0, 120],

                angulo

            )

        ].join("");

    }

    // =================================================
    // 62-A — MODELOS GRÁFICOS INDIVIDUALIZADOS
    //
    // Integração com luzes-marcas-embarcacoes.js
    // =================================================

    function renderizarModeloEmbarcacaoSVG(resultado) {

        const angulo = resultado.cenario.angulo;

        const biblioteca =
            window.COLREG_LUZES_EMBARCACOES;


        // Modelo original de segurança.

        if (!biblioteca) {

            return [

                renderizarCascoSVG(angulo),

                renderizarSuperestruturaSVG(angulo),

                renderizarMastrosSVG(angulo)

            ].join("");

        }


        // Seleção do modelo gráfico.

        const modelo = biblioteca.obterModelo(

            resultado.cenario.embarcacao,

            resultado.cenario.comprimento

        );


        // Renderização das faces.

        function renderizarFaces(faces, classe) {

            return faces.sort(

                (a, b) =>

                    calcularProfundidadeFace(a, angulo) -

                    calcularProfundidadeFace(b, angulo)

            ).map(

                face => criarPoligonoSVG(

                    face,

                    angulo,

                    classe

                )

            ).join("");

        }


        // Casco.

        const casco = renderizarFaces(

            biblioteca.obterCasco(modelo),

            "lm-hull"

        );


        // Superestrutura.

        const superestrutura = renderizarFaces(

            biblioteca.obterSuperestrutura(modelo),

            "lm-superstructure"

        );


        // Mastros e estruturas auxiliares.

        const mastros = biblioteca.obterMastros(

            modelo

        ).map(

            ([inicio, fim]) => criarLinhaSVG(

                inicio,

                fim,

                angulo,

                "lm-mast"

            )

        ).join("");


        // Composição gráfica final.

        return `

            <g class="lm-vessel-model">

                ${casco}

                ${superestrutura}

                ${mastros}

            </g>

        `;

    }
    // =================================================
    // 63 — POSICIONAMENTO DOS SINAIS
    //
    // Ordem 1 = elemento inferior.
    //
    // Os espaçamentos são gráficos e não
    // correspondem às dimensões do Anexo I.
    // =================================================

    function obterPosicaoGrafica(sinal) {

        const id =

            sinal.posicaoResolvida ||

            sinal.posicao;


        const base = POSICOES_GRAFICAS[id];


        if (!base) {

            registrarAviso(

                "Posição gráfica não implementada: " +

                id

            );

            return null;

        }


        const posicao = { ...base };


        const espacamento =

            sinal.natureza === "marca"

                ? 14

                : 11;


        const gruposVerticais = [

            "grupo_reboque",

            "sinais_centrais",

            "topo_mastro",

            "popa",

            "obstrucao_boreste",

            "obstrucao_bombordo",

            "passagem_boreste",

            "passagem_bombordo"

        ];


        if (gruposVerticais.includes(id)) {

            posicao.z +=

                (sinal.ordem - 1) *

                espacamento;

        }


        // ---------------------------------------------
        // Fundeio:
        // a luz de vante permanece mais alta.
        // ---------------------------------------------

        if (

            sinal.conjunto === "fundeio_duas_luzes"

        ) {

            posicao.z =

                sinal.posicao === "proa"

                    ? 70

                    : 45;

        }


        // ---------------------------------------------
        // Luz de mastro a ré:
        // posição mais elevada.
        // ---------------------------------------------

        if (id === "mastro_re") {

            posicao.z = 116;

        }


        return posicao;

    }


    // =================================================
    // 64 — PROJEÇÃO DOS SINAIS
    // =================================================

    function projetarSinal(sinal, angulo) {

        const posicao = obterPosicaoGrafica(sinal);


        if (!posicao) {

            return null;

        }


        return projetarPonto(

            posicao.x,

            posicao.y,

            posicao.z,

            angulo

        );

    }


    // =================================================
    // 65 — REPRESENTAÇÃO DE UMA LUZ
    // =================================================

    function renderizarLuzSVG(sinal, angulo) {

        if (!sinal.visivel) {

            return "";

        }


        const p = projetarSinal(sinal, angulo);


        if (!p) {

            return "";

        }


        const cor =

            CLASSES_CORES[sinal.cor] || "white";


        const x = formatarCoordenada(p.x);

        const y = formatarCoordenada(p.y);


        const descricao = escaparHTML(

            sinal.nomePt +

            " — " +

            (sinal.referencia || "")

        );


        return `

            <g

                class="lm-light"

                data-lm-flashing="${

                    sinal.intermitente ? "true" : "false"

                }"

                data-lm-frequency="${

                    sinal.frequenciaMinima || 0

                }"

            >

                <title>${descricao}</title>


                <circle

                    cx="${x}"

                    cy="${y}"

                    r="13"

                    class="lm-light-${cor}"

                    opacity="0.10"

                />


                <circle

                    cx="${x}"

                    cy="${y}"

                    r="9"

                    class="lm-light-${cor}"

                    opacity="0.22"

                />


                <circle

                    cx="${x}"

                    cy="${y}"

                    r="${GRAFICOS.raioLuz}"

                    class="lm-light-${cor} lm-light-glow"

                />

            </g>

        `;

    }


    // =================================================
    // 66 — GEOMETRIA DAS MARCAS DIURNAS
    // =================================================

    function criarFormaMarcaSVG(

        geometria,

        x,

        y,

        raio = GRAFICOS.raioMarca

    ) {

        switch (geometria) {

            // -----------------------------------------
            // Esfera
            // -----------------------------------------

            case "circulo":

                return `

                    <circle

                        cx="${x}"

                        cy="${y}"

                        r="${raio}"

                        class="lm-day-shape"

                    />

                `;


            // -----------------------------------------
            // Cone com vértice para cima
            // -----------------------------------------

            case "triangulo-cima":

                return `

                    <polygon

                        points="

                            ${x},${y - raio}

                            ${x + raio},${y + raio}

                            ${x - raio},${y + raio}

                        "

                        class="lm-day-shape"

                    />

                `;


            // -----------------------------------------
            // Cone com vértice para baixo
            // -----------------------------------------

            case "triangulo-baixo":

                return `

                    <polygon

                        points="

                            ${x - raio},${y - raio}

                            ${x + raio},${y - raio}

                            ${x},${y + raio}

                        "

                        class="lm-day-shape"

                    />

                `;


            // -----------------------------------------
            // Losango
            // -----------------------------------------

            case "losango":

                return `

                    <polygon

                        points="

                            ${x},${y - raio * 1.25}

                            ${x + raio},${y}

                            ${x},${y + raio * 1.25}

                            ${x - raio},${y}

                        "

                        class="lm-day-shape"

                    />

                `;


            // -----------------------------------------
            // Cilindro
            // -----------------------------------------

            case "retangulo":

                return `

                    <rect

                        x="${x - raio * 0.75}"

                        y="${y - raio * 1.5}"

                        width="${raio * 1.5}"

                        height="${raio * 3}"

                        class="lm-day-shape"

                    />

                `;


            // -----------------------------------------
            // Dois cones unidos pelos vértices
            // -----------------------------------------

            case "ampulheta":

                return `

                    <polygon

                        points="

                            ${x - raio},${y - raio * 1.5}

                            ${x + raio},${y - raio * 1.5}

                            ${x},${y}

                        "

                        class="lm-day-shape"

                    />


                    <polygon

                        points="

                            ${x},${y}

                            ${x + raio},${y + raio * 1.5}

                            ${x - raio},${y + raio * 1.5}

                        "

                        class="lm-day-shape"

                    />

                `;


            // -----------------------------------------
            // Bandeira Alfa
            // -----------------------------------------

            case "bandeira-alfa":

                return `

                    <g>

                        <rect

                            x="${x - raio * 1.5}"

                            y="${y - raio}"

                            width="${raio * 1.5}"

                            height="${raio * 2}"

                            fill="#ffffff"

                            stroke="#17354a"

                            stroke-width="0.8"

                        />


                        <polygon

                            points="

                                ${x},${y - raio}

                                ${x + raio * 1.5},${y - raio}

                                ${x + raio * 0.8},${y}

                                ${x + raio * 1.5},${y + raio}

                                ${x},${y + raio}

                            "

                            fill="#1458a0"

                            stroke="#17354a"

                            stroke-width="0.8"

                        />

                    </g>

                `;


            default:

                return "";

        }

    }


    // =================================================
    // 67 — RENDERIZAÇÃO DE UMA MARCA
    // =================================================

    function renderizarMarcaSVG(sinal, angulo) {

        if (!sinal.exibida) {

            return "";

        }


        const p = projetarSinal(sinal, angulo);


        if (!p) {

            return "";

        }


        const descricao = escaparHTML(

            sinal.nomePt +

            " — " +

            (sinal.referencia || "")

        );


        return `

            <g>

                <title>${descricao}</title>

                ${criarFormaMarcaSVG(

                    sinal.geometria,

                    formatarCoordenada(p.x),

                    formatarCoordenada(p.y)

                )}

            </g>

        `;

    }


    // =================================================
    // 68 — SUPORTES DAS MARCAS E LUZES
    // =================================================

    function renderizarSuportesSVG(resultado) {

        const angulo = resultado.cenario.angulo;


        const sinais = [

            ...resultado.luzesExibidas,

            ...resultado.marcasExibidas

        ];


        const suportes = new Map();


        for (const sinal of sinais) {

            const p = obterPosicaoGrafica(sinal);


            if (!p) {

                continue;

            }


            if (p.z <= 35) {

                continue;

            }


            const chave = p.x + "|" + p.y;


            if (

                !suportes.has(chave) ||

                suportes.get(chave).z < p.z

            ) {

                suportes.set(chave, p);

            }

        }


        return [...suportes.values()].map(

            p => criarLinhaSVG(

                [p.x, p.y, 23],

                [p.x, p.y, p.z + 5],

                angulo,

                "lm-mast"

            )

        ).join("");

    }


    // =================================================
    // 69 — ILUMINAÇÃO ESQUEMÁTICA DO CONVÉS
    // =================================================

    function renderizarIluminacaoConvesSVG(resultado) {

        if (!resultado.iluminacaoConves?.exibida) {

            return "";

        }


        const angulo = resultado.cenario.angulo;


        const pontos = [

            [-75, -10, 24],

            [-30, 10, 24],

            [20, -10, 24],

            [65, 10, 24]

        ];


        return pontos.map(ponto => {

            const p = projetarPonto(

                ...ponto,

                angulo

            );


            return `

                <ellipse

                    cx="${p.x}"

                    cy="${p.y}"

                    rx="24"

                    ry="5"

                    fill="#ffe8a3"

                    opacity="0.22"

                />

            `;

        }).join("");

    }


    // =================================================
    // 70 — CENÁRIO MARÍTIMO
    // =================================================

    function renderizarMarSVG() {

        return `

            <g class="lm-waterline">

                <path d="M0 302 H720"/>

                <path d="M40 326 H220"/>

                <path d="M280 338 H440"/>

                <path d="M510 325 H680"/>

                <path d="M90 362 H310"/>

                <path d="M410 370 H640"/>

            </g>

        `;

    }


    // =================================================
    // 71 — CENÁRIO COMPLETO DA EMBARCAÇÃO
    // =================================================

    function renderizarEmbarcacaoSVG(

        resultado,

        opcoes = {}

    ) {

        if (!resultado?.valido) {

            return `

                <div class="lm-empty-state">

                    Configure um cenário válido.

                </div>

            `;

        }


        const angulo = resultado.cenario.angulo;


        const descricao = opcoes.ocultarIdentificacao

            ? "Embarcação para reconhecimento"

            : obterNome(resultado.embarcacao);


        const luzes = resultado.luzesVisiveis.map(

            sinal => renderizarLuzSVG(

                sinal,

                angulo

            )

        ).join("");


        const marcas = resultado.marcasExibidas.map(

            sinal => renderizarMarcaSVG(

                sinal,

                angulo

            )

        ).join("");


        return `

            <svg

                xmlns="http://www.w3.org/2000/svg"

                viewBox="0 0 720 400"

                class="lm-vessel-svg"

                role="img"

                aria-label="${escaparHTML(descricao)}"

            >

                <title>

                    ${escaparHTML(descricao)}

                </title>


                ${renderizarMarSVG()}


                ${renderizarModeloEmbarcacaoSVG(resultado)}


                ${renderizarSuportesSVG(resultado)}


                ${renderizarIluminacaoConvesSVG(resultado)}


                ${luzes}


                ${marcas}


            </svg>

        `;

    }


    // =================================================
    // 72 — CONFIGURAÇÃO VISUAL DO CENÁRIO
    // =================================================

    function configurarCena(elemento, resultado) {

        if (!elemento || !resultado) {

            return;

        }


        elemento.dataset.mode =

            observacaoDiurna(

                resultado.cenario.observacao

            )

                ? "dia"

                : "noite";


        elemento.dataset.visibility =

            visibilidadeRestrita(

                resultado.cenario.observacao

            )

                ? "restricted"

                : "normal";


        elemento.innerHTML =

            renderizarEmbarcacaoSVG(resultado);

    }


    // =================================================
    // 73 — LUZES INTERMITENTES
    //
    // Frequência mínima proveniente do banco.
    //
    // O ciclo claro/escuro de 50% é uma
    // escolha didática, não uma prescrição.
    //
    // Animação desativada quando o usuário
    // solicita redução de movimento.
    // =================================================

    function ativarLuzesIntermitentes(elemento) {

        if (!elemento) {

            return;

        }


        const reduzirMovimento =

            typeof window.matchMedia === "function" &&

            window.matchMedia(

                "(prefers-reduced-motion: reduce)"

            ).matches;


        const luzes = elemento.querySelectorAll(

            '[data-lm-flashing="true"]'

        );


        for (const luz of luzes) {

            const frequencia = Number(

                luz.dataset.lmFrequency

            );


            if (

                reduzirMovimento ||

                !Number.isFinite(frequencia) ||

                frequencia <= 0 ||

                typeof luz.animate !== "function"

            ) {

                continue;

            }


            const periodo = 60000 / frequencia;


            luz.animate(

                [

                    { opacity: 1, offset: 0 },

                    { opacity: 1, offset: 0.49 },

                    { opacity: 0, offset: 0.5 },

                    { opacity: 0, offset: 1 }

                ],

                {

                    duration: periodo,

                    iterations: Infinity

                }

            );

        }

    }


    // =================================================
    // 74 — GRADE DO DIAGRAMA ANGULAR
    // =================================================

    function renderizarGradeSetoresSVG() {

        const centro = 200;


        const circulos = [45, 90, 145].map(

            raio => `

                <circle

                    cx="${centro}"

                    cy="${centro}"

                    r="${raio}"

                    class="lm-sector-grid"

                />

            `

        ).join("");


        const eixos = [

            0, 45, 90, 135,

            180, 225, 270, 315

        ].map(angulo => {

            const p = coordenadaPolar(

                centro,

                centro,

                145,

                angulo

            );


            return `

                <line

                    x1="${centro}"

                    y1="${centro}"

                    x2="${p.x}"

                    y2="${p.y}"

                    class="lm-sector-axis"

                />

            `;

        }).join("");


        return circulos + eixos;

    }


    // =================================================
    // 75 — ESCALA ANGULAR DO DIAGRAMA
    // =================================================

    function renderizarEscalaSetoresSVG() {

        const marcas = [

            { angulo: 0, texto: "000°" },

            { angulo: 45, texto: "045°" },

            { angulo: 90, texto: "090°" },

            { angulo: 112.5, texto: "112,5°" },

            { angulo: 135, texto: "135°" },

            { angulo: 180, texto: "180°" },

            { angulo: 225, texto: "225°" },

            { angulo: 247.5, texto: "247,5°" },

            { angulo: 270, texto: "270°" },

            { angulo: 315, texto: "315°" }

        ];


        return marcas.map(marca => {

            const p = coordenadaPolar(

                200,

                200,

                171,

                marca.angulo

            );


            return `

                <text

                    x="${p.x}"

                    y="${p.y + 4}"

                    text-anchor="middle"

                    class="lm-sector-label"

                >

                    ${marca.texto}

                </text>

            `;

        }).join("");

    }


    // =================================================
    // 76 — AGRUPAMENTO DOS SETORES
    //
    // Luzes do mesmo tipo não precisam
    // sobrepor repetidamente o mesmo setor.
    // =================================================

    function obterTiposSetores(resultado) {

        const mapa = new Map();


        for (const sinal of resultado.luzesExibidas) {

            if (!mapa.has(sinal.tipo)) {

                mapa.set(sinal.tipo, {

                    ...sinal,

                    quantidade: 1

                });

            } else {

                mapa.get(sinal.tipo).quantidade++;

            }

        }


        return [...mapa.values()];

    }


    // =================================================
    // 77 — RENDERIZAÇÃO DOS SETORES LUMINOSOS
    // =================================================

    function renderizarSetoresLuzesSVG(resultado) {

        const tipos = obterTiposSetores(resultado);


        const direcionais = tipos.filter(

            tipo => !tipo.circular

        );


        const circulares = tipos.filter(

            tipo => tipo.circular

        );


        let svg = "";


        // ---------------------------------------------
        // Luzes direcionais.
        // ---------------------------------------------

        for (const tipo of direcionais) {

            const cor =

                CLASSES_CORES[tipo.cor] || "white";


            const raio =

                tipo.tipo === "mastro"

                    ? 105

                    : tipo.tipo === "reboque"

                        ? 125

                        : 145;


            for (const setor of tipo.setores) {

                const caminho = criarCaminhoSetorSVG(

                    200,

                    200,

                    raio,

                    setor[0],

                    setor[1]

                );


                svg += `

                    <path

                        d="${caminho}"

                        class="lm-sector-${cor}"

                    >

                        <title>

                            ${escaparHTML(tipo.nomePt)}

                            — ${tipo.abertura}°

                        </title>

                    </path>

                `;

            }

        }


        // ---------------------------------------------
        // Luzes circulares.
        //
        // Representadas por anéis concêntricos
        // para evitar ocultação dos demais setores.
        // ---------------------------------------------

        circulares.forEach((tipo, indice) => {

            const cor =

                DADOS.cores[tipo.cor]?.cor ||

                "#ffffff";


            const raio = 145 - indice * 9;


            svg += `

                <circle

                    cx="200"

                    cy="200"

                    r="${raio}"

                    fill="none"

                    stroke="${cor}"

                    stroke-width="4"

                    stroke-opacity="0.8"

                >

                    <title>

                        ${escaparHTML(tipo.nomePt)}

                        — 360°

                    </title>

                </circle>

            `;

        });


        return svg;

    }


    // =================================================
    // 78 — EMBARCAÇÃO EM VISTA SUPERIOR
    // =================================================

    function renderizarVistaSuperiorSVG() {

        return `

            <g>

                <path

                    d="

                        M200 155

                        Q218 171 218 190

                        L218 237

                        Q200 245 182 237

                        L182 190

                        Q182 171 200 155

                        Z

                    "

                    fill="#405f72"

                    stroke="#a3bfce"

                    stroke-width="1.5"

                />


                <rect

                    x="188"

                    y="211"

                    width="24"

                    height="20"

                    rx="2"

                    fill="#9db4c2"

                    stroke="#d6e5ed"

                />


                <path

                    d="M200 176 V207"

                    stroke="#d6e5ed"

                    stroke-width="1"

                />


                <path

                    d="M195 183 L200 174 L205 183"

                    fill="none"

                    stroke="#d6e5ed"

                    stroke-width="1.5"

                />

            </g>

        `;

    }


    // =================================================
    // 79 — POSIÇÃO DO OBSERVADOR
    // =================================================

    function renderizarObservadorSVG(angulo) {

        const p = coordenadaPolar(

            200,

            200,

            145,

            angulo

        );


        if (!p) {

            return "";

        }


        return `

            <g>

                <line

                    x1="200"

                    y1="200"

                    x2="${p.x}"

                    y2="${p.y}"

                    class="lm-observer-line"

                />


                <circle

                    cx="${p.x}"

                    cy="${p.y}"

                    r="7"

                    class="lm-observer-marker"

                >

                    <title>

                        Observador:

                        ${formatarAngulo(angulo)}

                    </title>

                </circle>

            </g>

        `;

    }


    // =================================================
    // 80 — DIAGRAMA COMPLETO DOS SETORES
    // =================================================

    function renderizarDiagramaSetoresSVG(resultado) {

        if (!resultado?.valido) {

            return "";

        }


        return `

            <svg

                xmlns="http://www.w3.org/2000/svg"

                viewBox="0 0 400 400"

                role="img"

                aria-label="Diagrama dos setores luminosos"

            >

                ${renderizarGradeSetoresSVG()}


                ${renderizarSetoresLuzesSVG(resultado)}


                ${renderizarEscalaSetoresSVG()}


                ${renderizarVistaSuperiorSVG()}


                ${renderizarObservadorSVG(

                    resultado.cenario.angulo

                )}


            </svg>

        `;

    }


    // =================================================
    // 81 — LEGENDA DOS SETORES
    // =================================================

    function renderizarLegendaSetores(resultado) {

        if (!resultado?.valido) {

            return "";

        }


        const tipos = obterTiposSetores(resultado);


        if (!tipos.length) {

            return `

                <span class="lm-sector-legend-item">

                    Nenhuma luz exibida neste cenário.

                </span>

            `;

        }


        return tipos.map(tipo => {

            const cor =

                CLASSES_CORES[tipo.cor] || "white";


            return `

                <span class="lm-sector-legend-item">

                    <span

                        class="lm-color-dot lm-dot-${cor}"

                    ></span>


                    ${escaparHTML(obterNome(tipo))}


                    — ${formatarNumero(tipo.abertura)}°


                    ${tipo.quantidade > 1

                        ? `(${tipo.quantidade} luzes)`

                        : ""

                    }

                </span>

            `;

        }).join("");

    }


    // =================================================
    // 82 — CLASSIFICAÇÃO VISUAL DO SINAL
    // =================================================

    function obterClassificacaoSinal(sinal) {

        if (sinal.dispensada) {

            return {

                texto: "Dispensada",

                classe: "lm-badge-optional"

            };

        }


        if (

            sinal.obrigatoriedade === "facultativa"

        ) {

            return {

                texto: "Facultativa",

                classe: "lm-badge-optional"

            };

        }


        if (

            sinal.obrigatoriedade === "se_praticavel"

        ) {

            return {

                texto: "Se praticável",

                classe: "lm-badge-conditional"

            };

        }


        return {

            texto: "Obrigatória",

            classe: "lm-badge-required"

        };

    }


    // =================================================
    // 83 — NOMES DAS POSIÇÕES
    // =================================================

    function obterNomePosicao(id) {

        const nomes = {

            mastro_vante: "Mastro de vante",

            mastro_re: "Mastro de ré",

            mastro: "Mastro",

            topo_mastro: "Topo do mastro",

            topo_mastro_vante: "Topo do mastro de vante",

            grupo_reboque: "Grupo vertical de reboque",

            sinais_centrais: "Grupo vertical de sinais",

            proa: "Proa",

            popa: "Popa",

            boreste: "Boreste",

            bombordo: "Bombordo",

            proa_boreste: "Proa — boreste",

            proa_bombordo: "Proa — bombordo",

            melhor_visibilidade: "Onde melhor possa ser vista",

            direcao_aparelho_pesca: "Direção do aparelho de pesca",

            obstrucao_boreste: "Obstrução a boreste",

            obstrucao_bombordo: "Obstrução a bombordo",

            passagem_boreste: "Passagem a boreste",

            passagem_bombordo: "Passagem a bombordo",

            extremidade_verga_boreste:

                "Extremidade da verga de boreste",

            extremidade_verga_bombordo:

                "Extremidade da verga de bombordo"

        };


        return nomes[id] ||

            id.replace(/_/g, " ");

    }


    // =================================================
    // 84 — CARTÃO INDIVIDUAL DE LUZ
    // =================================================

    function renderizarItemLuz(sinal) {

        const cor =

            CLASSES_CORES[sinal.cor] || "white";


        const classificacao =

            obterClassificacaoSinal(sinal);


        const alcance =

            sinal.alcanceMinimo !== null

                ? formatarNumero(sinal.alcanceMinimo) +

                    " MN"

                : "Não definido no banco";


        let situacao;


        if (!sinal.exibida) {

            situacao = "Não exibida";

        } else if (sinal.visivel) {

            situacao = "Visível pelo setor nominal";

        } else {

            situacao = "Fora do setor de observação";

        }


        return `

            <li

                class="lm-signal-item"

                data-visible="${sinal.visivel}"

            >

                <div class="lm-signal-icon">

                    <span

                        class="lm-color-dot lm-dot-${cor}"

                    ></span>

                </div>


                <div class="lm-signal-info">

                    <strong>

                        ${escaparHTML(sinal.nomePt)}

                    </strong>


                    <small>

                        ${escaparHTML(sinal.nomeEn)}

                    </small>


                    <p>

                        ${escaparHTML(

                            obterNomePosicao(

                                sinal.posicaoResolvida

                            )

                        )}

                    </p>


                    <p>

                        Setor:

                        ${formatarNumero(sinal.abertura)}°

                        · Alcance mínimo:

                        ${alcance}

                    </p>


                    ${sinal.intermitente

                        ? `

                            <p>

                                Frequência mínima:

                                ${sinal.frequenciaMinima}

                                lampejos/min

                            </p>

                        `

                        : ""

                    }


                    <small>

                        ${escaparHTML(

                            sinal.referencia || ""

                        )}

                    </small>


                    <div class="lm-signal-meta">

                        <span

                            class="lm-badge ${

                                classificacao.classe

                            }"

                        >

                            ${classificacao.texto}

                        </span>


                        <span

                            class="lm-badge ${

                                sinal.visivel

                                    ? "lm-badge-visible"

                                    : "lm-badge-not-visible"

                            }"

                        >

                            ${situacao}

                        </span>

                    </div>

                </div>

            </li>

        `;

    }


    // =================================================
    // 85 — CARTÃO INDIVIDUAL DE MARCA
    // =================================================

    function renderizarItemMarca(sinal) {

        const classificacao =

            obterClassificacaoSinal(sinal);


        return `

            <li

                class="lm-signal-item"

                data-visible="${sinal.exibida}"

            >

                <div

                    class="lm-signal-icon"

                    style="background:#dcebf3"

                >

                    <svg

                        viewBox="0 0 40 40"

                        width="32"

                        height="32"

                        aria-hidden="true"

                    >

                        ${criarFormaMarcaSVG(

                            sinal.geometria,

                            20,

                            20,

                            9

                        )}

                    </svg>

                </div>


                <div class="lm-signal-info">

                    <strong>

                        ${escaparHTML(sinal.nomePt)}

                    </strong>


                    <small>

                        ${escaparHTML(sinal.nomeEn)}

                    </small>


                    <p>

                        ${escaparHTML(

                            obterNomePosicao(

                                sinal.posicaoResolvida

                            )

                        )}

                    </p>


                    <small>

                        ${escaparHTML(

                            sinal.referencia || ""

                        )}

                    </small>


                    <div class="lm-signal-meta">

                        <span

                            class="lm-badge ${

                                classificacao.classe

                            }"

                        >

                            ${classificacao.texto}

                        </span>


                        <span

                            class="lm-badge ${

                                sinal.exibida

                                    ? "lm-badge-visible"

                                    : "lm-badge-not-visible"

                            }"

                        >

                            ${sinal.exibida

                                ? "Exibida"

                                : "Não exibida"

                            }

                        </span>

                    </div>

                </div>

            </li>

        `;

    }


    // =================================================
    // 86 — LISTA COMPLETA DAS LUZES
    // =================================================

    function renderizarListaLuzes(resultado) {

        if (!resultado?.valido) {

            return "";

        }


        const lista =

            resultado.cenario.exibirSinaisNaoVisiveis

                ? resultado.luzes

                : resultado.luzesVisiveis;


        if (!lista.length) {

            return `

                <div class="lm-empty-state">

                    Nenhuma luz para exibir nesta seleção.

                </div>

            `;

        }


        return `

            <ul class="lm-signal-list">

                ${lista.map(

                    renderizarItemLuz

                ).join("")}

            </ul>

        `;

    }


    // =================================================
    // 87 — LISTA COMPLETA DAS MARCAS
    // =================================================

    function renderizarListaMarcas(resultado) {

        if (!resultado?.valido) {

            return "";

        }


        const lista =

            resultado.cenario.exibirSinaisNaoVisiveis

                ? resultado.marcas

                : resultado.marcasExibidas;


        if (!lista.length) {

            return `

                <div class="lm-empty-state">

                    Nenhuma marca diurna nesta seleção.

                </div>

            `;

        }


        return `

            <ul class="lm-signal-list">

                ${lista.map(

                    renderizarItemMarca

                ).join("")}

            </ul>

        `;

    }


    // =================================================
    // 88 — INDICADORES OPERACIONAIS
    // =================================================

    function renderizarIndicadores(resultado) {

        if (!resultado?.valido) {

            return "";

        }


        const dados = resultado.estatisticas;


        return `

            <div class="lm-status-grid">


                <div class="lm-status-card">

                    <span>Luzes exibidas</span>

                    <strong>

                        ${dados.luzesExibidas}

                    </strong>

                    <small>

                        Configuração selecionada

                    </small>

                </div>


                <div class="lm-status-card">

                    <span>Luzes visíveis</span>

                    <strong>

                        ${dados.luzesVisiveis}

                    </strong>

                    <small>

                        Setor angular nominal

                    </small>

                </div>


                <div class="lm-status-card">

                    <span>Marcas exibidas</span>

                    <strong>

                        ${dados.marcasExibidas}

                    </strong>

                    <small>

                        Condição de observação

                    </small>

                </div>


            </div>

        `;

    }


    // =================================================
    // 89 — OBSERVAÇÕES E DISPENSAS
    // =================================================

    function renderizarObservacoes(resultado) {

        if (!resultado?.valido) {

            return "";

        }


        const observacoes = [

            ...resultado.observacoes,

            ...resultado.avisos

        ];


        const dispensas = resultado.dispensas.map(

            item => `

                <li>

                    <strong>

                        ${escaparHTML(item.referencia)}

                    </strong>

                    — ${escaparHTML(item.descricao)}

                </li>

            `

        ).join("");


        return `

            <div class="lm-analysis">

                <h4>Interpretação técnica</h4>


                <ul>

                    ${observacoes.map(

                        texto => `

                            <li>

                                ${escaparHTML(texto)}

                            </li>

                        `

                    ).join("")}

                </ul>


                ${dispensas

                    ? `

                        <h4>Dispensas aplicáveis</h4>

                        <ul>${dispensas}</ul>

                    `

                    : ""

                }

            </div>

        `;

    }


    // =================================================
    // 90 — REFERÊNCIAS NORMATIVAS DO CENÁRIO
    // =================================================

    function renderizarReferencias(resultado) {

        if (!resultado?.valido) {

            return "";

        }


        return `

            <div class="lm-reference">

                <h4>Referências normativas</h4>


                <p>

                    ${escaparHTML(

                        DADOS.metadados.referencia

                    )}

                </p>


                <p>

                    Parte C — Luzes e Marcas.

                </p>


                ${resultado.referencias.map(

                    referencia => `

                        <p>

                            ${escaparHTML(referencia)}

                        </p>

                    `

                ).join("")}


                <p>

                    Conteúdo programático:

                    39.1.3.

                </p>


                <p>

                    <a href="#colreg-regras">

                        Consultar Biblioteca Normativa

                    </a>

                </p>

            </div>

        `;

    }


    // =================================================
    // 91 — TABELA DE ALCANCES LUMINOSOS
    //
    // Gerada diretamente do banco de dados.
    // =================================================

    function renderizarTabelaAlcances(

        comprimento = estado.comprimento

    ) {

        const faixaAtual =

            obterFaixaAlcance(comprimento);


        const linhas = DADOS.alcances.map(faixa => {

            let descricao;


            if (

                faixa.comprimentoMaximoExclusivo === null

            ) {

                descricao =

                    faixa.comprimentoMinimo +

                    " m ou mais";

            } else if (

                faixa.comprimentoMinimo === 0

            ) {

                descricao =

                    "Menor que " +

                    faixa.comprimentoMaximoExclusivo +

                    " m";

            } else {

                descricao =

                    faixa.comprimentoMinimo +

                    " m a menos de " +

                    faixa.comprimentoMaximoExclusivo +

                    " m";

            }


            return `

                <tr class="${

                    faixaAtual === faixa

                        ? "linha-ativa"

                        : ""

                }">

                    <td>${descricao}</td>

                    <td>${faixa.mastro}</td>

                    <td>${faixa.bordo}</td>

                    <td>${faixa.alcancado}</td>

                    <td>${faixa.reboque}</td>

                    <td>${faixa.circular}</td>

                </tr>

            `;

        }).join("");


        return `

            <div class="lm-table-wrapper">

                <table class="lm-table">

                    <thead>

                        <tr>

                            <th>Comprimento</th>

                            <th>Mastro</th>

                            <th>Bordo</th>

                            <th>Alcançado</th>

                            <th>Reboque</th>

                            <th>Circular</th>

                        </tr>

                    </thead>


                    <tbody>

                        ${linhas}

                    </tbody>

                </table>

            </div>


            <p class="lm-control-help">

                Alcances mínimos em milhas náuticas.

                Referência: COLREG, Regra 22.

                Não representam garantia de detecção

                em condições meteorológicas reais.

            </p>

        `;

    }


    // =================================================
    // 92 — CATÁLOGO DE MARCAS DIURNAS
    // =================================================

    function renderizarCatalogoMarcas() {

        return `

            <div class="lm-config-grid">

                ${Object.values(DADOS.marcas).map(

                    marca => `

                        <article class="lm-config-card">


                            <div class="lm-shape-preview">

                                <svg

                                    viewBox="0 0 120 100"

                                    role="img"

                                    aria-label="${

                                        escaparHTML(

                                            marca.nomePt

                                        )

                                    }"

                                >

                                    <line

                                        x1="60"

                                        y1="5"

                                        x2="60"

                                        y2="95"

                                        class="lm-shape-support"

                                    />


                                    ${criarFormaMarcaSVG(

                                        marca.geometria,

                                        60,

                                        50,

                                        20

                                    )}

                                </svg>

                            </div>


                            <h4>

                                ${escaparHTML(marca.nomePt)}

                            </h4>


                            <p>

                                ${escaparHTML(marca.nomeEn)}

                            </p>


                            ${marca.referencia

                                ? `

                                    <small>

                                        ${escaparHTML(

                                            marca.referencia

                                        )}

                                    </small>

                                `

                                : ""

                            }


                        </article>

                    `

                ).join("")}

            </div>

        `;

    }


    // =================================================
    // 93 — MENSAGENS DE ERRO DO CENÁRIO
    // =================================================

    function renderizarErrosCenario(resultado) {

        if (resultado?.valido) {

            return "";

        }


        return `

            <div

                class="lm-error-state"

                role="alert"

            >

                <strong>

                    Configuração inválida ou incompleta.

                </strong>


                <ul>

                    ${(resultado?.erros || []).map(

                        erro => `

                            <li>

                                ${escaparHTML(erro)}

                            </li>

                        `

                    ).join("")}

                </ul>

            </div>

        `;

    }


    // =================================================
    // 94 — ATUALIZAÇÃO GRÁFICA CENTRAL
    //
    // Os elementos serão vinculados à
    // interface na Parte 4.
    // =================================================

    function atualizarRepresentacaoGrafica(

        resultado = resultadoAtual

    ) {

        if (!resultado) {

            return;

        }


        if (elementos.erros) {

            elementos.erros.hidden = resultado.valido;

            elementos.erros.innerHTML =

                renderizarErrosCenario(resultado);

        }


        if (elementos.cena) {

            configurarCena(

                elementos.cena,

                resultado

            );


            if (resultado.valido) {

                ativarLuzesIntermitentes(

                    elementos.cena

                );

            }

        }


        if (elementos.diagramaSetores) {

            elementos.diagramaSetores.innerHTML =

                renderizarDiagramaSetoresSVG(resultado);

        }


        if (elementos.legendaSetores) {

            elementos.legendaSetores.innerHTML =

                renderizarLegendaSetores(resultado);

        }


        if (elementos.listaLuzes) {

            elementos.listaLuzes.innerHTML =

                renderizarListaLuzes(resultado);

        }


        if (elementos.listaMarcas) {

            elementos.listaMarcas.innerHTML =

                renderizarListaMarcas(resultado);

        }


        if (elementos.indicadores) {

            elementos.indicadores.innerHTML =

                renderizarIndicadores(resultado);

        }


        if (elementos.observacoes) {

            elementos.observacoes.innerHTML =

                renderizarObservacoes(resultado);

        }


        if (elementos.referencias) {

            elementos.referencias.innerHTML =

                renderizarReferencias(resultado);

        }


        if (elementos.tabelaAlcances) {

            elementos.tabelaAlcances.innerHTML =

                renderizarTabelaAlcances(

                    resultado.cenario.comprimento

                );

        }


        if (elementos.valorAngulo) {

            elementos.valorAngulo.textContent =

                formatarAngulo(

                    resultado.cenario.angulo

                );

        }


        if (elementos.descricaoAngulo) {

            const descricao = descreverAngulo(

                resultado.cenario.angulo

            );


            elementos.descricaoAngulo.textContent =

                estado.idioma === "en"

                    ? descricao.en

                    : descricao.pt;

        }


        if (elementos.nomeEmbarcacao) {

            elementos.nomeEmbarcacao.textContent =

                obterNome(resultado.embarcacao);

        }


        if (elementos.condicaoAtual) {

            elementos.condicaoAtual.textContent =

                obterNomeCondicao(

                    resultado.cenario.condicao

                );

        }


        if (elementos.painelSetores) {

            elementos.painelSetores.hidden =

                !estado.exibirSetores;

        }

    }


    // =================================================
    // FIM DA PARTE 3
    //
    // PRÓXIMA ETAPA:
    //
    // PARTE 4 — INTERFACE INTERATIVA
    // E INTEGRAÇÃO VISUAL
    //
    // NÃO ENCERRAR A FUNÇÃO PRINCIPAL.
    // =================================================

    // =================================================
    // FIM DO COMPLEMENTO
    // =================================================
    function montarInterface() {

        const destino = raizModulo.querySelector(

            "#lm-app"

        );


        if (!destino) {

            registrarErro(

                "Elemento lm-app não localizado."

            );

            return false;

        }


        destino.innerHTML = construirInterface();


        if (!localizarElementosInterface()) {

            registrarErro(

                "Elementos essenciais da interface não localizados."

            );

            return false;

        }


        preencherSeletorEmbarcacoes();

        preencherSeletorCondicoes();

        atualizarControlesCondicionais();


        elementos.catalogoMarcas.innerHTML =

            renderizarCatalogoMarcas();


        registrarEventosInterface();


        atualizarInterface();


        abrirAbaLuzesMarcas("simulador");


        diagnostico.interfaceInicializada = true;


        return true;

    }


    // =================================================
    // FIM DA PARTE 4
    //
    // A seguir será inserida uma inicialização
    // provisória para permitir testes no aplicativo.
    // =================================================
    /* =================================================
       PARTE 5 — TREINAMENTO E INICIALIZAÇÃO DEFINITIVA

       BRIDGE TRAINER PSCPP
       RIPEAM INTERACTIVE TRAINER

       Navigation Lights and Shapes

       Treinamento de reconhecimento
       Setores de visibilidade
       Alcances luminosos
       Marcas diurnas
       Correção comentada
       Estatísticas de desempenho
       Interface pública
       Inicialização definitiva
    ================================================= */


    // =================================================
    // 121 — CONFIGURAÇÕES DO TREINAMENTO
    // =================================================

    const CONFIG_TREINAMENTO_LM = Object.freeze({

        versao: "1.0",

        chaveArmazenamento:

            "bridgeTrainerPSCPP_colreg_luzes_treinamento",

        quantidadePadrao: 10,

        quantidadesPermitidas: [5, 10, 20],

        categorias: [

            {

                id: "geral",

                nome: "Treinamento misto"

            },

            {

                id: "setores",

                nome: "Setores de visibilidade"

            },

            {

                id: "alcances",

                nome: "Alcances luminosos"

            },

            {

                id: "marcas",

                nome: "Marcas diurnas"

            },
            {
                id: "reconhecimento",
                nome: "Reconhecimento de luzes"
            },

            {
                id: "embarcacoes",
                nome: "Reconhecimento de embarcações"
            }

        ]

    });


    // =================================================
    // 122 — ESTADO DO TREINAMENTO
    // =================================================

    function criarEstadoTreinamentoLM() {

        return {

            iniciado: false,

            finalizado: false,

            categoria: "geral",

            quantidade: 10,

            questoes: [],

            indiceAtual: 0,

            respondida: false,

            respostaSelecionada: null,

            acertos: 0,

            erros: 0,

            respostas: [],

            inicio: null,

            termino: null

        };

    }


    let treinamentoLM = criarEstadoTreinamentoLM();


    let historicoTreinamentoLM = {

        sessoes: 0,

        questoes: 0,

        acertos: 0,

        erros: 0,

        melhorPercentual: 0,

        ultimaSessao: null,

        categorias: {}

    };


    let controladorTreinamentoLM = null;


    // =================================================
    // 123 — FUNÇÕES AUXILIARES DO TREINAMENTO
    // =================================================

    function embaralharTreinamentoLM(lista) {

        const resultado = [...lista];


        for (

            let i = resultado.length - 1;

            i > 0;

            i--

        ) {

            const j = Math.floor(

                Math.random() * (i + 1)

            );


            [

                resultado[i],

                resultado[j]

            ] = [

                resultado[j],

                resultado[i]

            ];

        }


        return resultado;

    }


    function obterPercentualTreinamentoLM(

        acertos,

        total

    ) {

        if (!total) {

            return 0;

        }


        return Math.round(

            acertos / total * 100

        );

    }


    function formatarDuracaoTreinamentoLM(ms) {

        const segundos = Math.max(

            0,

            Math.floor(ms / 1000)

        );


        const minutos = Math.floor(

            segundos / 60

        );


        const restante = segundos % 60;


        return (

            String(minutos).padStart(2, "0") +

            ":" +

            String(restante).padStart(2, "0")

        );

    }


    function obterRegistrosTreinamentoLM(colecao) {

        if (Array.isArray(colecao)) {

            return colecao;

        }


        if (

            colecao &&

            typeof colecao === "object"

        ) {

            return Object.values(colecao);

        }


        return [];

    }


    // =================================================
    // 124 — CONSTRUÇÃO PADRONIZADA DAS QUESTÕES
    // =================================================

    function criarQuestaoLM({

        id,

        categoria,

        enunciado,

        resposta,

        distratores,

        explicacao,

        referencia,

        figura = null

    }) {

        const correta = String(resposta);


        const alternativasIncorretas = [

            ...new Set(

                distratores.map(String)

            )

        ].filter(

            alternativa => alternativa !== correta

        );


        if (alternativasIncorretas.length < 3) {

            return null;

        }


        const alternativas = embaralharTreinamentoLM([

            correta,

            ...embaralharTreinamentoLM(

                alternativasIncorretas

            ).slice(0, 3)

        ]);


        return {

            id,

            categoria,

            enunciado,

            alternativas,

            resposta: correta,

            explicacao,

            referencia,

            figura

        };

    }


    // =================================================
    // 125 — QUESTÕES SOBRE SETORES LUMINOSOS
    //
    // Fonte de dados:
    // COLREG_LUZES_DADOS.tiposLuzes
    // =================================================

    function gerarQuestoesSetoresLM() {

        const questoes = [];


        const tipos = obterRegistrosTreinamentoLM(

            DADOS.tiposLuzes

        );


        tipos.forEach(tipo => {

            const abertura = Number(

                tipo.abertura

            );


            if (

                !Number.isFinite(abertura) ||

                abertura <= 0

            ) {

                return;

            }


            const nome =

                tipo.nomePt || tipo.id;


            const questao = criarQuestaoLM({

                id: "setor-" + tipo.id,

                categoria: "setores",

                enunciado:

                    "Qual é a abertura angular nominal da " +

                    nome.toLowerCase() +

                    "?",

                resposta:

                    abertura + "°",

                distratores: [

                    "112.5°",

                    "135°",

                    "225°",

                    "360°",

                    "180°",

                    "90°"

                ],

                explicacao:

                    nome +

                    " apresenta um setor horizontal nominal de " +

                    abertura +

                    "°. O setor geométrico não representa, " +

                    "isoladamente, uma garantia de detecção visual.",

                referencia:

                    tipo.referencia || "COLREG — Regra 21"

            });


            if (questao) {

                questoes.push(questao);

            }

        });


        return questoes;

    }


    // =================================================
    // 126 — GEOMETRIA DOS SETORES
    //
    // Utilizada nas questões de reconhecimento.
    // Os limites exatos dos setores são evitados
    // para não gerar questões ambíguas.
    // =================================================

    function luzVisivelTreinamentoLM(tipo, angulo) {

        const normalizado = (

            (Number(angulo) % 360) + 360

        ) % 360;


        if (

            tipo.circular ||

            Number(tipo.abertura) === 360

        ) {

            return true;

        }


        if (!Array.isArray(tipo.setores)) {

            return null;

        }


        return tipo.setores.some(setor => {

            if (!Array.isArray(setor)) {

                return false;

            }


            return (

                normalizado >= Number(setor[0]) &&

                normalizado <= Number(setor[1])

            );

        });

    }


    // =================================================
    // 127 — FIGURA DIDÁTICA DE UMA LUZ
    // =================================================

    function criarFiguraLuzTreinamentoLM(tipo) {

        const cores = {

            branca: "#ffffff",

            vermelha: "#ff3030",

            verde: "#00e676",

            amarela: "#ffd740"

        };


        const cor = cores[tipo.cor];


        if (!cor) {

            return null;

        }


        return `

            <svg

                viewBox="0 0 320 160"

                xmlns="http://www.w3.org/2000/svg"

                role="img"

                aria-label="Representação esquemática de uma luz"

            >

                <rect

                    width="320"

                    height="160"

                    rx="12"

                    fill="#071421"

                />


                <circle

                    cx="160"

                    cy="80"

                    r="30"

                    fill="${cor}"

                    opacity="0.08"

                />


                <circle

                    cx="160"

                    cy="80"

                    r="19"

                    fill="${cor}"

                    opacity="0.16"

                />


                <circle

                    cx="160"

                    cy="80"

                    r="10"

                    fill="${cor}"

                    opacity="0.35"

                />


                <circle

                    cx="160"

                    cy="80"

                    r="5"

                    fill="${cor}"

                />

            </svg>

        `;

    }


    // =================================================
    // 128 — QUESTÕES DE RECONHECIMENTO
    //
    // Não se determina o tipo de embarcação
    // exclusivamente pela cor de uma luz.
    // =================================================

    function gerarQuestoesReconhecimentoLM() {

        const questoes = [];


        const tipos = obterRegistrosTreinamentoLM(

            DADOS.tiposLuzes

        );


        const tiposDirecionais = tipos.filter(

            tipo =>

                Number(tipo.abertura) < 360 &&

                Array.isArray(tipo.setores)

        );


        const nomesCores = {

            branca: "Branca",

            vermelha: "Vermelha",

            verde: "Verde",

            amarela: "Amarela"

        };


        // ---------------------------------------------
        // Reconhecimento da cor regulamentar
        // ---------------------------------------------

        tiposDirecionais.forEach(tipo => {

            const cor = nomesCores[tipo.cor];


            if (!cor) {

                return;

            }


            const questao = criarQuestaoLM({

                id: "cor-" + tipo.id,

                categoria: "reconhecimento",

                enunciado:

                    "Qual é a cor regulamentar da " +

                    tipo.nomePt.toLowerCase() +

                    "?",

                resposta: cor,

                distratores: Object.values(nomesCores),

                explicacao:

                    tipo.nomePt +

                    " — " +

                    (tipo.nomeEn || "") +

                    " — apresenta cor " +

                    cor.toLowerCase() +

                    " e abertura nominal de " +

                    tipo.abertura +

                    "°.",

                referencia:

                    tipo.referencia || "COLREG — Regra 21"

            });


            if (questao) {

                questoes.push(questao);

            }

        });


        // ---------------------------------------------
        // Reconhecimento da luz por cor e setor
        // ---------------------------------------------

        tiposDirecionais.forEach(tipo => {

            const equivalentes = tipos.filter(

                registro =>

                    registro.cor === tipo.cor &&

                    Number(registro.abertura) ===

                        Number(tipo.abertura)

            );


            // Evita mais de uma resposta correta.

            if (equivalentes.length !== 1) {

                return;

            }


            const questao = criarQuestaoLM({

                id: "reconhecimento-" + tipo.id,

                categoria: "reconhecimento",

                enunciado:

                    "A figura apresenta uma luz cujo setor " +

                    "horizontal nominal é de " +

                    tipo.abertura +

                    "°. Qual é a sua identificação?",

                resposta: tipo.nomePt,

                distratores: tiposDirecionais.map(

                    registro => registro.nomePt

                ),

                explicacao:

                    "A identificação decorre da combinação " +

                    "entre a cor " +

                    (nomesCores[tipo.cor] || tipo.cor) +

                    " e o setor nominal de " +

                    tipo.abertura +

                    "°. Essa informação não determina, " +

                    "por si só, o tipo da embarcação.",

                referencia:

                    tipo.referencia || "COLREG — Regra 21",

                figura:

                    criarFiguraLuzTreinamentoLM(tipo)

            });


            if (questao) {

                questoes.push(questao);

            }

        });


        // ---------------------------------------------
        // Reconhecimento da visibilidade angular
        // ---------------------------------------------

        const angulos = [

            45,

            90,

            135,

            180,

            225,

            270,

            315

        ];


        tiposDirecionais.forEach(tipo => {

            const visiveis = angulos.filter(

                angulo =>

                    luzVisivelTreinamentoLM(

                        tipo,

                        angulo

                    ) === true

            );


            const naoVisiveis = angulos.filter(

                angulo =>

                    luzVisivelTreinamentoLM(

                        tipo,

                        angulo

                    ) === false

            );


            if (

                visiveis.length &&

                naoVisiveis.length >= 3

            ) {

                const resposta =

                    embaralharTreinamentoLM(visiveis)[0];


                const questao = criarQuestaoLM({

                    id: "visibilidade-" + tipo.id,

                    categoria: "reconhecimento",

                    enunciado:

                        "Considerando exclusivamente o setor " +

                        "horizontal nominal da " +

                        tipo.nomePt.toLowerCase() +

                        ", em qual dos seguintes ângulos " +

                        "relativos ela pode ser observada? " +

                        "Adote 000° pela proa e 090° por boreste.",

                    resposta:

                        resposta + "°",

                    distratores:

                        naoVisiveis.map(

                            angulo => angulo + "°"

                        ),

                    explicacao:

                        "O ângulo de " +

                        resposta +

                        "° pertence ao setor nominal dessa luz. " +

                        "A questão desconsidera ocultações, " +

                        "distância e condições atmosféricas.",

                    referencia:

                        tipo.referencia || "COLREG — Regra 21"

                });


                if (questao) {

                    questoes.push(questao);

                }

            }

        });


        return questoes;

    }


    // =================================================
    // 129 — QUESTÕES SOBRE ALCANCES LUMINOSOS
    //
    // Os valores são obtidos do banco de dados.
    // Não há uma segunda tabela normativa.
    // =================================================

    function gerarQuestoesAlcancesLM() {

        const questoes = [];


        const faixas = obterRegistrosTreinamentoLM(

            DADOS.alcances

        );


        const categorias = [

            {

                id: "mastro",

                nome: "luz de mastro"

            },

            {

                id: "bordo",

                nome: "luz de bordo"

            },

            {

                id: "alcancado",

                nome: "luz de alcançado"

            },

            {

                id: "reboque",

                nome: "luz de reboque"

            },

            {

                id: "circular",

                nome: "luz circular"

            }

        ];


        faixas.forEach((faixa, indice) => {

            const minimo = Number(

                faixa.comprimentoMinimo ?? 0

            );


            const maximo =

                faixa.comprimentoMaximoExclusivo;


            const comprimento =

                maximo === null ||

                maximo === undefined

                    ? minimo + 25

                    : (minimo + Number(maximo)) / 2;


            const valores =

                faixa.alcances ||

                faixa.valores ||

                faixa;


            categorias.forEach(categoria => {

                const valor = Number(

                    valores[categoria.id]

                );


                if (

                    !Number.isFinite(valor) ||

                    valor <= 0

                ) {

                    return;

                }


                const questao = criarQuestaoLM({

                    id:

                        "alcance-" +

                        indice +

                        "-" +

                        categoria.id,

                    categoria: "alcances",

                    enunciado:

                        "Uma embarcação possui " +

                        comprimento +

                        " metros de comprimento. Qual é " +

                        "o alcance luminoso mínimo regulamentar " +

                        "da sua " +

                        categoria.nome +

                        "?",

                    resposta:

                        valor + " MN",

                    distratores: [

                        "1 MN",

                        "2 MN",

                        "3 MN",

                        "4 MN",

                        "5 MN",

                        "6 MN"

                    ],

                    explicacao:

                        "Para a faixa de comprimento " +

                        "correspondente, o alcance mínimo " +

                        "regulamentar dessa luz é de " +

                        valor +

                        " milhas náuticas. Não se trata " +

                        "de uma distância garantida de detecção.",

                    referencia:

                        "COLREG — Regra 22"

                });


                if (questao) {

                    questoes.push(questao);

                }

            });

        });


        return questoes;

    }


    // =================================================
    // 130 — FIGURAS PARA RECONHECIMENTO
    // DE MARCAS DIURNAS
    //
    // Representações esquemáticas sem escala.
    // =================================================

    function criarFiguraMarcaTreinamentoLM(id) {

        const formas = {

            esfera: `

                <circle

                    cx="160"

                    cy="80"

                    r="30"

                    fill="#111820"

                />

            `,

            cone_vertice_cima: `

                <path

                    d="M160 35 L195 115 L125 115 Z"

                    fill="#111820"

                />

            `,

            cone_vertice_baixo: `

                <path

                    d="M125 45 L195 45 L160 125 Z"

                    fill="#111820"

                />

            `,

            losango: `

                <path

                    d="M160 30 L195 80 L160 130 L125 80 Z"

                    fill="#111820"

                />

            `,

            cilindro: `

                <rect

                    x="135"

                    y="35"

                    width="50"

                    height="90"

                    fill="#111820"

                />

            `,

            cones_vertices_unidos: `

                <path

                    d="M125 25 L195 25 L160 80 Z"

                    fill="#111820"

                />

                <path

                    d="M160 80 L195 135 L125 135 Z"

                    fill="#111820"

                />

            `,

            bandeira_alfa: `

                <path

                    d="M105 35 H215 L190 80 L215 125 H105 Z"

                    fill="#ffffff"

                    stroke="#64748b"

                    stroke-width="1"

                />

                <path

                    d="M160 35 H215 L190 80 L215 125 H160 Z"

                    fill="#1455a0"

                />

            `

        };


        if (!formas[id]) {

            return null;

        }


        return `

            <svg

                viewBox="0 0 320 160"

                xmlns="http://www.w3.org/2000/svg"

                role="img"

                aria-label="Marca diurna para identificação"

            >

                <rect

                    width="320"

                    height="160"

                    rx="12"

                    fill="#e6eef3"

                />


                ${formas[id]}

            </svg>

        `;

    }


    // =================================================
    // 131 — QUESTÕES SOBRE MARCAS DIURNAS
    // =================================================

    function gerarQuestoesMarcasLM() {

        const questoes = [];


        const marcas = obterRegistrosTreinamentoLM(

            DADOS.marcas

        );


        marcas.forEach(marca => {

            const figura =

                criarFiguraMarcaTreinamentoLM(

                    marca.id

                );


            if (!figura || !marca.nomePt) {

                return;

            }


            const questao = criarQuestaoLM({

                id: "marca-" + marca.id,

                categoria: "marcas",

                enunciado:

                    "Identifique a marca diurna " +

                    "representada na figura.",

                resposta: marca.nomePt,

                distratores: marcas.map(

                    registro => registro.nomePt

                ).filter(Boolean),

                explicacao:

                    "A representação corresponde a: " +

                    marca.nomePt +

                    (marca.nomeEn

                        ? " — " + marca.nomeEn

                        : ""

                    ) +

                    ". A interpretação operacional depende " +

                    "da combinação de marcas e da condição " +

                    "da embarcação.",

                referencia:

                    marca.referencia ||

                    "COLREG — Parte C e Anexo I",

                figura

            });


            if (questao) {

                questoes.push(questao);

            }

        });


        return questoes;

    }

    // =================================================
    // 131-A — RECONHECIMENTO DE EMBARCAÇÕES
    //
    // Utiliza o motor normativo existente.
    // Não altera as configurações do simulador.
    // =================================================

    function gerarQuestoesEmbarcacoesLM() {

        const questoes = [];

        const configuracoes = [

            ["propulsao-mecanica", "making_way"],

            ["rebocador-popa", "making_way"],

            ["vela", "making_way"],

            ["pesca-arrasto", "making_way"],

            ["pesca-sem-arrasto", "making_way"],

            ["sem-governo", "underway_no_way"],

            ["manobra-restrita", "making_way"],

            ["praticagem", "making_way"],

            ["fundeada", "at_anchor"],

            ["encalhada", "aground"]

        ];


        // Ângulos afastados dos limites dos setores.

        const angulos = [

            30, 60, 90,

            270, 300, 330

        ];


        for (const [id, condicao] of configuracoes) {

            const embarcacao = obterEmbarcacao(id);

            if (!embarcacao) {

                continue;

            }


            for (const angulo of angulos) {

                const resultado = calcularCenario({

                    ...criarEstadoInicial(),

                    embarcacao: id,

                    comprimento: 60,

                    condicao,

                    observacao: "noite",

                    angulo,

                    comprimentoReboque: 250,

                    exibirFacultativas: false

                });


                if (

                    !resultado.valido ||

                    !resultado.luzesVisiveis.length

                ) {

                    continue;

                }


                // =====================================
                // FIGURA DO CENÁRIO
                // =====================================

                const figura = `

                    <div

                        class="lm-scene"

                        data-mode="noite"

                        data-visibility="normal"

                    >

                        ${renderizarEmbarcacaoSVG(

                            resultado,

                            {

                                ocultarIdentificacao: true

                            }

                        )}

                    </div>

                `;


                const nome = embarcacao.nomePt;

                const totalLuzes =

                    resultado.luzesVisiveis.length;


                const referencia = String(

                    embarcacao.referencia ||

                    "COLREG — Parte C"

                );


                // =====================================
                // QUESTÃO 1 — QUANTIDADE DE LUZES
                // =====================================

                const questaoLuzes = criarQuestaoLM({

                    id:

                        "emb-luzes-" + id + "-" + angulo,

                    categoria: "embarcacoes",

                    enunciado:

                        "Quantas luzes regulamentares " +

                        "estão representadas como visíveis " +

                        "neste cenário?",

                    resposta: String(totalLuzes),

                    distratores: [

                        totalLuzes + 1,

                        totalLuzes + 2,

                        totalLuzes + 3,

                        Math.max(0, totalLuzes - 1)

                    ],

                    explicacao:

                        "O cenário representa: " +

                        nome +

                        ". O observador encontra-se na " +

                        "marcação relativa de " +

                        angulo +

                        "°. O motor identificou " +

                        totalLuzes +

                        " luzes visíveis, considerando " +

                        "os setores horizontais nominais.",

                    referencia,

                    figura

                });


                if (questaoLuzes) {

                    questoes.push(questaoLuzes);

                }


                // =====================================
                // QUESTÃO 2 — IDENTIFICAÇÃO DA REGRA
                // =====================================

                const questaoRegra = criarQuestaoLM({

                    id:

                        "emb-regra-" + id + "-" + angulo,

                    categoria: "embarcacoes",

                    enunciado:

                        "Considerando que o cenário " +

                        "representa uma embarcação do tipo: " +

                        nome +

                        ", qual é a referência normativa " +

                        "específica desta configuração?",

                    resposta: referencia,

                    distratores: configuracoes

                        .map(([outroId]) =>

                            obterEmbarcacao(outroId)

                        )

                        .filter(Boolean)

                        .map(registro =>

                            String(registro.referencia || "")

                        )

                        .filter(Boolean),

                    explicacao:

                        "A configuração apresentada está " +

                        "associada à seguinte referência: " +

                        referencia +

                        ". As demais regras aplicáveis " +

                        "também devem ser observadas.",

                    referencia,

                    figura

                });


                if (questaoRegra) {

                    questoes.push(questaoRegra);

                }


                // =====================================
                // QUESTÃO 3 — ASPECTO DA EMBARCAÇÃO
                // =====================================

                const aspecto = angulo < 90

                    ? "Proa por boreste"

                    : angulo > 270

                        ? "Proa por bombordo"

                        : angulo === 90

                            ? "Través de boreste"

                            : "Través de bombordo";


                const questaoAspecto = criarQuestaoLM({

                    id:

                        "emb-aspecto-" + id + "-" + angulo,

                    categoria: "embarcacoes",

                    enunciado:

                        "Qual é o aspecto da embarcação " +

                        "apresentado nesta representação?",

                    resposta: aspecto,

                    distratores: [

                        "Proa por boreste",

                        "Proa por bombordo",

                        "Través de boreste",

                        "Través de bombordo"

                    ],

                    explicacao:

                        "A marcação relativa do observador " +

                        "é de " +

                        angulo +

                        "°, medida a partir da proa " +

                        "da embarcação, no sentido horário. " +

                        "O aspecto correspondente é: " +

                        aspecto +

                        ".",

                    referencia:

                        "Geometria do simulador — " +

                        "COLREG, Regra 21",

                    figura

                });


                if (questaoAspecto) {

                    questoes.push(questaoAspecto);

                }

            }

        }


        return questoes;

    }
    // =================================================
    // 132 — BANCO DINÂMICO DE QUESTÕES
    // =================================================

    function gerarBancoQuestoesLM(categoria = "geral") {

        const geradores = {

            setores:

                gerarQuestoesSetoresLM,

            alcances:

                gerarQuestoesAlcancesLM,

            marcas:

                gerarQuestoesMarcasLM,

            reconhecimento:
  
               gerarQuestoesReconhecimentoLM,

            embarcacoes:

              gerarQuestoesEmbarcacoesLM
        };


        let questoes = [];


        if (categoria === "geral") {

            Object.values(geradores).forEach(

                gerar => {

                    questoes.push(...gerar());

                }

            );

        } else if (geradores[categoria]) {

            questoes = geradores[categoria]();

        }


        const registrosUnicos = new Map();


        questoes.filter(Boolean).forEach(questao => {

            registrosUnicos.set(

                questao.id,

                questao

            );

        });


        return embaralharTreinamentoLM(

            [...registrosUnicos.values()]

        );

    }


    // =================================================
    // 133 — CARREGAMENTO DO HISTÓRICO
    // =================================================

    function carregarHistoricoTreinamentoLM() {

        try {

            const registro = localStorage.getItem(

                CONFIG_TREINAMENTO_LM

                    .chaveArmazenamento

            );


            if (!registro) {

                return;

            }


            const dados = JSON.parse(registro);


            if (

                dados &&

                typeof dados === "object" &&

                !Array.isArray(dados)

            ) {

                historicoTreinamentoLM = {

                    ...historicoTreinamentoLM,

                    ...dados

                };


                [

                    "sessoes",

                    "questoes",

                    "acertos",

                    "erros",

                    "melhorPercentual"

                ].forEach(chave => {

                    const valor = Number(

                        historicoTreinamentoLM[chave]

                    );


                    historicoTreinamentoLM[chave] =

                        Number.isFinite(valor) && valor >= 0

                            ? valor

                            : 0;

                });


                if (

                    !historicoTreinamentoLM.categorias ||

                    typeof historicoTreinamentoLM.categorias

                        !== "object"

                ) {

                    historicoTreinamentoLM.categorias = {};

                }

            }

        } catch (erro) {

            console.warn(

                "[Luzes e Marcas] Histórico indisponível.",

                erro

            );

        }

    }


    // =================================================
    // 134 — SALVAMENTO DO HISTÓRICO
    // =================================================

    function salvarHistoricoTreinamentoLM() {

        try {

            localStorage.setItem(

                CONFIG_TREINAMENTO_LM

                    .chaveArmazenamento,

                JSON.stringify(

                    historicoTreinamentoLM

                )

            );


            return true;

        } catch (erro) {

            console.warn(

                "[Luzes e Marcas] Não foi possível salvar o histórico.",

                erro

            );


            return false;

        }

    }


    // =================================================
    // 135 — ATUALIZAÇÃO DAS ESTATÍSTICAS
    // =================================================

    function registrarSessaoTreinamentoLM() {

        const total =

            treinamentoLM.respostas.length;


        if (!total) {

            return;

        }


        const percentual =

            obterPercentualTreinamentoLM(

                treinamentoLM.acertos,

                total

            );


        historicoTreinamentoLM.sessoes++;


        historicoTreinamentoLM.questoes += total;


        historicoTreinamentoLM.acertos +=

            treinamentoLM.acertos;


        historicoTreinamentoLM.erros +=

            treinamentoLM.erros;


        historicoTreinamentoLM.melhorPercentual =

            Math.max(

                historicoTreinamentoLM.melhorPercentual,

                percentual

            );


        historicoTreinamentoLM.ultimaSessao =

            new Date().toISOString();


        // Estatísticas por categoria real da questão.

        treinamentoLM.respostas.forEach(resposta => {

            const categoria = resposta.categoria;


            if (

                !historicoTreinamentoLM

                    .categorias[categoria]

            ) {

                historicoTreinamentoLM

                    .categorias[categoria] = {

                        questoes: 0,

                        acertos: 0,

                        erros: 0

                    };

            }


            const registro =

                historicoTreinamentoLM

                    .categorias[categoria];


            registro.questoes++;


            if (resposta.correta) {

                registro.acertos++;

            } else {

                registro.erros++;

            }

        });


        salvarHistoricoTreinamentoLM();

    }


    // =================================================
    // 136 — TELA INICIAL DO TREINAMENTO
    // =================================================

    function renderizarInicioTreinamentoLM() {

        if (!elementos.treinamento) {

            return;

        }


        const percentual =

            obterPercentualTreinamentoLM(

                historicoTreinamentoLM.acertos,

                historicoTreinamentoLM.questoes

            );


        elementos.treinamento.innerHTML = `

            <div class="lm-panel">


                <div class="lm-training-header">

                    <div>

                        <span class="lm-section-label">

                            RECOGNITION TRAINING

                        </span>

                        <h3>

                            Treinamento de reconhecimento

                        </h3>

                    </div>

                </div>


                <p>

                    Exercícios de identificação de luzes,

                    marcas diurnas, setores horizontais

                    e alcances luminosos.

                </p>


                <div class="lm-training-score">


                    <div class="lm-score-card">

                        <span>Sessões realizadas</span>

                        <strong>

                            ${historicoTreinamentoLM.sessoes}

                        </strong>

                    </div>


                    <div class="lm-score-card">

                        <span>Questões respondidas</span>

                        <strong>

                            ${historicoTreinamentoLM.questoes}

                        </strong>

                    </div>


                    <div class="lm-score-card">

                        <span>Aproveitamento geral</span>

                        <strong>

                            ${percentual}%

                        </strong>

                    </div>


                    <div class="lm-score-card">

                        <span>Melhor resultado</span>

                        <strong>

                            ${historicoTreinamentoLM.melhorPercentual}%

                        </strong>

                    </div>


                </div>


                <div class="lm-control-group">

                    <label

                        class="lm-control-label"

                        for="lm-training-categoria"

                    >

                        Categoria

                    </label>


                    <select

                        id="lm-training-categoria"

                        class="lm-select"

                    >

                        ${CONFIG_TREINAMENTO_LM

                            .categorias.map(categoria => `

                                <option

                                    value="${categoria.id}"

                                    ${categoria.id ===

                                        treinamentoLM.categoria

                                            ? "selected"

                                            : ""

                                    }

                                >

                                    ${escaparHTML(categoria.nome)}

                                </option>

                            `).join("")

                        }

                    </select>

                </div>


                <div class="lm-control-group">

                    <label

                        class="lm-control-label"

                        for="lm-training-quantidade"

                    >

                        Quantidade de questões

                    </label>


                    <select

                        id="lm-training-quantidade"

                        class="lm-select"

                    >

                        ${CONFIG_TREINAMENTO_LM

                            .quantidadesPermitidas.map(

                                quantidade => `

                                    <option

                                        value="${quantidade}"

                                        ${quantidade ===

                                            treinamentoLM.quantidade

                                                ? "selected"

                                                : ""

                                        }

                                    >

                                        ${quantidade} questões

                                    </option>

                                `

                            ).join("")

                        }

                    </select>

                </div>


                <p class="lm-control-help">

                    Quando a categoria possuir menos questões

                    disponíveis do que a quantidade selecionada,

                    a sessão será limitada ao banco existente,

                    sem repetição de questões.

                </p>


                <div class="lm-button-group">

                    <button

                        type="button"

                        class="lm-button"

                        data-lm-training-action="iniciar"

                    >

                        Iniciar treinamento

                    </button>

                </div>


                <div

                    id="lm-training-mensagem"

                    role="status"

                ></div>


            </div>


            ${renderizarDesempenhoCategoriasLM()}

        `;

    }


    // =================================================
    // 137 — DESEMPENHO POR CATEGORIA
    // =================================================

    function renderizarDesempenhoCategoriasLM() {

        const categorias =

            CONFIG_TREINAMENTO_LM.categorias.filter(

                categoria => categoria.id !== "geral"

            );


        return `

            <div class="lm-panel">

                <h3 class="lm-panel-title">

                    Desempenho por assunto

                </h3>


                <div class="lm-table-wrapper">

                    <table class="lm-table">

                        <thead>

                            <tr>

                                <th>Assunto</th>

                                <th>Questões</th>

                                <th>Acertos</th>

                                <th>Erros</th>

                                <th>Aproveitamento</th>

                            </tr>

                        </thead>


                        <tbody>

                            ${categorias.map(categoria => {

                                const dados =

                                    historicoTreinamentoLM

                                        .categorias[categoria.id] ||

                                    {

                                        questoes: 0,

                                        acertos: 0,

                                        erros: 0

                                    };


                                const percentual =

                                    obterPercentualTreinamentoLM(

                                        dados.acertos,

                                        dados.questoes

                                    );


                                return `

                                    <tr>

                                        <td>

                                            ${escaparHTML(categoria.nome)}

                                        </td>

                                        <td>

                                            ${dados.questoes}

                                        </td>

                                        <td>

                                            ${dados.acertos}

                                        </td>

                                        <td>

                                            ${dados.erros}

                                        </td>

                                        <td>

                                            ${percentual}%

                                        </td>

                                    </tr>

                                `;

                            }).join("")}

                        </tbody>

                    </table>

                </div>

            </div>

        `;

    }


    // =================================================
    // 138 — INICIAR SESSÃO
    // =================================================

    function iniciarTreinamentoLM(

        categoria = "geral",

        quantidade = 10

    ) {

        const categoriaValida =

            CONFIG_TREINAMENTO_LM.categorias.some(

                registro => registro.id === categoria

            );


        if (!categoriaValida) {

            categoria = "geral";

        }


        quantidade = Number(quantidade);


        if (

            !CONFIG_TREINAMENTO_LM

                .quantidadesPermitidas

                .includes(quantidade)

        ) {

            quantidade =

                CONFIG_TREINAMENTO_LM.quantidadePadrao;

        }


        const banco = gerarBancoQuestoesLM(

            categoria

        );


        if (!banco.length) {

            const mensagem =

                elementos.treinamento.querySelector(

                    "#lm-training-mensagem"

                );


            if (mensagem) {

                mensagem.innerHTML = `

                    <div class="lm-attention">

                        Não existem questões disponíveis

                        para esta categoria.

                    </div>

                `;

            }


            return false;

        }


        treinamentoLM = criarEstadoTreinamentoLM();


        treinamentoLM.iniciado = true;


        treinamentoLM.categoria = categoria;


        treinamentoLM.quantidade = quantidade;


        treinamentoLM.questoes =

            banco.slice(0, quantidade);


        treinamentoLM.inicio = Date.now();


        renderizarQuestaoTreinamentoLM();


        return true;

    }


    // =================================================
    // 139 — QUESTÃO ATUAL
    // =================================================

    function obterQuestaoAtualLM() {

        return (

            treinamentoLM.questoes[

                treinamentoLM.indiceAtual

            ] || null

        );

    }


    // =================================================
    // 140 — RENDERIZAÇÃO DA QUESTÃO
    // =================================================

    function renderizarQuestaoTreinamentoLM() {

        const questao = obterQuestaoAtualLM();


        if (!questao) {

            finalizarTreinamentoLM();

            return;

        }


        const numero =

            treinamentoLM.indiceAtual + 1;


        const total =

            treinamentoLM.questoes.length;


        const categoria =

            CONFIG_TREINAMENTO_LM.categorias.find(

                registro =>

                    registro.id === questao.categoria

            );


        elementos.treinamento.innerHTML = `

            <div class="lm-panel">


                <div class="lm-training-header">

                    <div>

                        <span class="lm-section-label">

                            ${escaparHTML(

                                categoria?.nome || "Treinamento"

                            )}

                        </span>

                        <h3>

                            Questão ${numero} de ${total}

                        </h3>

                    </div>

                </div>


                <div class="lm-training-score">

                    <div class="lm-score-card">

                        <span>Acertos</span>

                        <strong>

                            ${treinamentoLM.acertos}

                        </strong>

                    </div>


                    <div class="lm-score-card">

                        <span>Erros</span>

                        <strong>

                            ${treinamentoLM.erros}

                        </strong>

                    </div>


                    <div class="lm-score-card">

                        <span>Aproveitamento</span>

                        <strong>

                            ${obterPercentualTreinamentoLM(

                                treinamentoLM.acertos,

                                treinamentoLM.respostas.length

                            )}%

                        </strong>

                    </div>

                </div>


                <div class="lm-question">

                    <p>

                        ${escaparHTML(questao.enunciado)}

                    </p>


                    ${questao.figura

                        ? `

                            <div class="lm-config-preview">

                                ${questao.figura}

                            </div>

                        `

                        : ""

                    }


                    <div class="lm-answer-list">

                        ${questao.alternativas.map(

                            (alternativa, indice) => `

                                <button

                                    type="button"

                                    class="lm-answer"

                                    data-lm-training-answer="${indice}"

                                >

                                    <strong>

                                        ${String.fromCharCode(65 + indice)}.

                                    </strong>

                                    ${escaparHTML(alternativa)}

                                </button>

                            `

                        ).join("")}

                    </div>

                </div>


                <div

                    id="lm-training-feedback"

                    role="status"

                    hidden

                ></div>


                <div class="lm-button-group">

                    <button

                        type="button"

                        class="lm-button"

                        data-lm-training-action="proxima"

                        id="lm-training-proxima"

                        hidden

                    >

                        ${numero === total

                            ? "Ver resultado"

                            : "Próxima questão"

                        }

                    </button>


                    <button

                        type="button"

                        class="lm-button-secondary"

                        data-lm-training-action="abandonar"

                    >

                        Encerrar treinamento

                    </button>

                </div>

            </div>

        `;

    }


    // =================================================
    // 141 — CORREÇÃO DA RESPOSTA
    // =================================================

    function responderQuestaoLM(indice) {

        if (

            !treinamentoLM.iniciado ||

            treinamentoLM.finalizado ||

            treinamentoLM.respondida

        ) {

            return false;

        }


        const questao = obterQuestaoAtualLM();


        if (!questao) {

            return false;

        }


        indice = Number(indice);


        if (

            !Number.isInteger(indice) ||

            indice < 0 ||

            indice >= questao.alternativas.length

        ) {

            return false;

        }


        const resposta =

            questao.alternativas[indice];


        const correta =

            resposta === questao.resposta;


        treinamentoLM.respondida = true;


        treinamentoLM.respostaSelecionada = indice;


        if (correta) {

            treinamentoLM.acertos++;

        } else {

            treinamentoLM.erros++;

        }


        treinamentoLM.respostas.push({

            id: questao.id,

            categoria: questao.categoria,

            enunciado: questao.enunciado,

            respostaSelecionada: resposta,

            respostaCorreta: questao.resposta,

            correta,

            explicacao: questao.explicacao,

            referencia: questao.referencia

        });


        // ---------------------------------------------
        // Identificação visual das alternativas
        // ---------------------------------------------

        elementos.treinamento.querySelectorAll(

            "[data-lm-training-answer]"

        ).forEach(botao => {

            const posicao = Number(

                botao.dataset.lmTrainingAnswer

            );


            const alternativa =

                questao.alternativas[posicao];


            botao.disabled = true;


            if (alternativa === questao.resposta) {

                botao.classList.add("correct");

            }


            if (

                posicao === indice &&

                !correta

            ) {

                botao.classList.add("incorrect");

            }


            if (posicao === indice) {

                botao.classList.add("selected");

            }

        });


        // ---------------------------------------------
        // Atualização imediata do placar
        // ---------------------------------------------

        const placar =

            elementos.treinamento.querySelectorAll(

                ".lm-training-score .lm-score-card strong"

            );


        if (placar.length >= 3) {

            placar[0].textContent =

                treinamentoLM.acertos;


            placar[1].textContent =

                treinamentoLM.erros;


            placar[2].textContent =

                obterPercentualTreinamentoLM(

                    treinamentoLM.acertos,

                    treinamentoLM.respostas.length

                ) + "%";

        }


        // ---------------------------------------------
        // Correção comentada
        // ---------------------------------------------

        const feedback =

            elementos.treinamento.querySelector(

                "#lm-training-feedback"

            );


        if (feedback) {

            feedback.hidden = false;


            feedback.className = correta

                ? "lm-feedback lm-feedback-success"

                : "lm-feedback lm-feedback-error";


            feedback.innerHTML = `

                <h4>

                    ${correta

                        ? "Resposta correta"

                        : "Resposta incorreta"

                    }

                </h4>


                <p>

                    <strong>Gabarito:</strong>

                    ${escaparHTML(questao.resposta)}

                </p>


                <p>

                    ${escaparHTML(questao.explicacao)}

                </p>


                <div class="lm-reference">

                    <strong>Referência:</strong>

                    ${escaparHTML(questao.referencia)}

                </div>

            `;

        }


        const proxima =

            elementos.treinamento.querySelector(

                "#lm-training-proxima"

            );


        if (proxima) {

            proxima.hidden = false;

        }


        return correta;

    }


    // =================================================
    // 142 — AVANÇAR QUESTÃO
    // =================================================

    function avancarQuestaoLM() {

        if (

            !treinamentoLM.iniciado ||

            treinamentoLM.finalizado ||

            !treinamentoLM.respondida

        ) {

            return false;

        }


        if (

            treinamentoLM.indiceAtual + 1 >=

            treinamentoLM.questoes.length

        ) {

            finalizarTreinamentoLM();

            return true;

        }


        treinamentoLM.indiceAtual++;


        treinamentoLM.respondida = false;


        treinamentoLM.respostaSelecionada = null;


        renderizarQuestaoTreinamentoLM();


        return true;

    }


    // =================================================
    // 143 — FINALIZAÇÃO DA SESSÃO
    // =================================================

    function finalizarTreinamentoLM() {

        if (

            !treinamentoLM.iniciado ||

            treinamentoLM.finalizado

        ) {

            return false;

        }


        treinamentoLM.finalizado = true;


        treinamentoLM.termino = Date.now();


        registrarSessaoTreinamentoLM();


        renderizarResultadoTreinamentoLM();


        return true;

    }


    // =================================================
    // 144 — RESULTADO FINAL
    // =================================================

    function renderizarResultadoTreinamentoLM() {

        const total =

            treinamentoLM.respostas.length;


        const planejadas =

            treinamentoLM.questoes.length;


        const percentual =

            obterPercentualTreinamentoLM(

                treinamentoLM.acertos,

                total

            );


        const duracao =

            formatarDuracaoTreinamentoLM(

                treinamentoLM.termino -

                treinamentoLM.inicio

            );


        elementos.treinamento.innerHTML = `

            <div class="lm-panel">


                <span class="lm-section-label">

                    TRAINING RESULTS

                </span>


                <h3>

                    Resultado do treinamento

                </h3>


                <div class="lm-training-score">


                    <div class="lm-score-card">

                        <span>Respondidas</span>

                        <strong>

                            ${total}/${planejadas}

                        </strong>

                    </div>


                    <div class="lm-score-card">

                        <span>Acertos</span>

                        <strong>

                            ${treinamentoLM.acertos}

                        </strong>

                    </div>


                    <div class="lm-score-card">

                        <span>Erros</span>

                        <strong>

                            ${treinamentoLM.erros}

                        </strong>

                    </div>


                    <div class="lm-score-card">

                        <span>Aproveitamento</span>

                        <strong>

                            ${percentual}%

                        </strong>

                    </div>


                    <div class="lm-score-card">

                        <span>Tempo de sessão</span>

                        <strong>

                            ${duracao}

                        </strong>

                    </div>


                </div>


                ${total < planejadas

                    ? `

                        <div class="lm-attention">

                            Sessão encerrada antecipadamente.

                            O aproveitamento considera apenas

                            as questões efetivamente respondidas.

                        </div>

                    `

                    : ""

                }


                <div class="lm-button-group">

                    <button

                        type="button"

                        class="lm-button"

                        data-lm-training-action="reiniciar"

                    >

                        Novo treinamento

                    </button>


                    <button

                        type="button"

                        class="lm-button-secondary"

                        data-lm-training-action="revisar"

                    >

                        Revisar erros

                    </button>


                    <button

                        type="button"

                        class="lm-button-secondary"

                        data-lm-training-action="inicio"

                    >

                        Voltar ao treinamento

                    </button>

                </div>


            </div>


            <div id="lm-training-revisao"></div>


            ${renderizarDesempenhoCategoriasLM()}

        `;

    }


    // =================================================
    // 145 — REVISÃO DOS ERROS
    // =================================================

    function renderizarRevisaoErrosLM() {

        const destino =

            elementos.treinamento.querySelector(

                "#lm-training-revisao"

            );


        if (!destino) {

            return;

        }


        const erros =

            treinamentoLM.respostas.filter(

                resposta => !resposta.correta

            );


        if (!erros.length) {

            destino.innerHTML = `

                <div class="lm-panel">

                    <h3>

                        Revisão de erros

                    </h3>

                    <p>

                        Nenhuma resposta incorreta registrada

                        nesta sessão.

                    </p>

                </div>

            `;


            return;

        }


        destino.innerHTML = `

            <div class="lm-panel">

                <h3 class="lm-panel-title">

                    Revisão de respostas incorretas

                </h3>


                ${erros.map((registro, indice) => `

                    <div class="lm-analysis">


                        <h4>

                            Revisão ${indice + 1}

                        </h4>


                        <p>

                            ${escaparHTML(registro.enunciado)}

                        </p>


                        <p>

                            <strong>Sua resposta:</strong>

                            ${escaparHTML(

                                registro.respostaSelecionada

                            )}

                        </p>


                        <p>

                            <strong>Resposta correta:</strong>

                            ${escaparHTML(

                                registro.respostaCorreta

                            )}

                        </p>


                        <p>

                            ${escaparHTML(registro.explicacao)}

                        </p>


                        <div class="lm-reference">

                            ${escaparHTML(registro.referencia)}

                        </div>


                    </div>

                `).join("")}


            </div>

        `;

    }


    // =================================================
    // 146 — EVENTOS DO TREINAMENTO
    // =================================================

    function tratarCliqueTreinamentoLM(evento) {

        const botao = evento.target.closest("button");


        if (

            !botao ||

            !elementos.treinamento.contains(botao)

        ) {

            return;

        }


        if (

            botao.dataset.lmTrainingAnswer !== undefined

        ) {

            responderQuestaoLM(

                Number(botao.dataset.lmTrainingAnswer)

            );


            return;

        }


        const acao =

            botao.dataset.lmTrainingAction;


        switch (acao) {


            case "iniciar": {

                const categoria =

                    elementos.treinamento.querySelector(

                        "#lm-training-categoria"

                    )?.value || "geral";


                const quantidade = Number(

                    elementos.treinamento.querySelector(

                        "#lm-training-quantidade"

                    )?.value || 10

                );


                iniciarTreinamentoLM(

                    categoria,

                    quantidade

                );


                break;

            }


            case "proxima":

                avancarQuestaoLM();

                break;


            case "abandonar":

                if (

                    window.confirm(

                        "Deseja encerrar o treinamento atual?"

                    )

                ) {

                    finalizarTreinamentoLM();

                }

                break;


            case "reiniciar":

                iniciarTreinamentoLM(

                    treinamentoLM.categoria,

                    treinamentoLM.quantidade

                );

                break;


            case "revisar":

                renderizarRevisaoErrosLM();

                break;


            case "inicio": {

                const categoria =

                    treinamentoLM.categoria;


                const quantidade =

                    treinamentoLM.quantidade;


                treinamentoLM =

                    criarEstadoTreinamentoLM();


                treinamentoLM.categoria = categoria;


                treinamentoLM.quantidade = quantidade;


                renderizarInicioTreinamentoLM();


                break;

            }

        }

    }


    // =================================================
    // 147 — INICIALIZAÇÃO DO TREINAMENTO
    // =================================================

    function inicializarTreinamentoLM() {

        if (!elementos.treinamento) {

            return false;

        }


        carregarHistoricoTreinamentoLM();


        if (controladorTreinamentoLM) {

            controladorTreinamentoLM.abort();

        }


        controladorTreinamentoLM =

            new AbortController();


        elementos.treinamento.addEventListener(

            "click",

            tratarCliqueTreinamentoLM,

            {

                signal:

                    controladorTreinamentoLM.signal

            }

        );


        renderizarInicioTreinamentoLM();


        return true;

    }


    // =================================================
    // 148 — DIAGNÓSTICO DO BANCO DE QUESTÕES
    // =================================================

    function diagnosticarTreinamentoLM() {

        const categorias = {};


        let total = 0;


        const erros = [];


        const ids = new Set();


        const questoes = gerarBancoQuestoesLM(

            "geral"

        );


        questoes.forEach(questao => {

            total++;


            categorias[questao.categoria] =

                (categorias[questao.categoria] || 0) + 1;


            if (ids.has(questao.id)) {

                erros.push(

                    "Identificador duplicado: " +

                    questao.id

                );

            }


            ids.add(questao.id);


            const respostasCorretas =

                questao.alternativas.filter(

                    alternativa =>

                        alternativa === questao.resposta

                ).length;


            if (

                questao.alternativas.length !== 4 ||

                respostasCorretas !== 1 ||

                new Set(questao.alternativas).size !== 4

            ) {

                erros.push(

                    "Alternativas inválidas: " +

                    questao.id

                );

            }


            if (

                !questao.explicacao ||

                !questao.referencia

            ) {

                erros.push(

                    "Questão sem explicação ou referência: " +

                    questao.id

                );

            }

        });


        return {

            versao:

                CONFIG_TREINAMENTO_LM.versao,

            total,

            categorias,

            erros,

            valido:

                total > 0 && erros.length === 0

        };

    }


    // =================================================
    // 149 — INICIALIZAÇÃO DEFINITIVA
    // DO MÓDULO LUZES E MARCAS
    // =================================================

    function inicializarLuzesMarcas() {

        if (inicializado) {

            return true;

        }


        raizModulo = document.getElementById(

            CONFIG.elementoRaiz

        );


        if (!raizModulo) {

            return false;

        }


        diagnostico.interfaceLocalizada = true;


        const destino = raizModulo.querySelector(

            "#lm-app"

        );


        try {


            // -----------------------------------------
            // Banco de dados
            // -----------------------------------------

            if (!carregarBancoDados()) {

                throw new Error(

                    "Banco de dados de luzes e marcas não localizado."

                );

            }


            if (!validarBancoDados()) {

                throw new Error(

                    "O banco de dados apresentou incompatibilidades estruturais."

                );

            }


            // -----------------------------------------
            // Índices e preferências
            // -----------------------------------------

            criarIndices();


            carregarPreferencias();


            // -----------------------------------------
            // Interface principal
            // -----------------------------------------

            if (!montarInterface()) {

                throw new Error(

                    "Não foi possível montar a interface."

                );

            }


            // -----------------------------------------
            // Treinamento
            // -----------------------------------------

            if (!inicializarTreinamentoLM()) {

                throw new Error(

                    "Não foi possível inicializar o treinamento."

                );

            }


            diagnostico.treinamento =

                diagnosticarTreinamentoLM();


            diagnostico.treinamentoInicializado = true;


            // -----------------------------------------
            // Módulo disponível
            // -----------------------------------------

            inicializado = true;


            console.info(

                "[COLREG — Luzes e Marcas] Módulo inicializado.",

                {

                    versao: CONFIG.versao,

                    treinamento:

                        diagnostico.treinamento

                }

            );


            return true;


        } catch (erro) {


            if (controladorEventos) {

                controladorEventos.abort();

            }


            if (controladorTreinamentoLM) {

                controladorTreinamentoLM.abort();

            }


            registrarErro(

                erro.message

            );


            inicializado = false;


            diagnostico.interfaceInicializada = false;


            diagnostico.treinamentoInicializado = false;


            if (destino) {

                destino.innerHTML = `

                    <div class="lm-error-state">


                        <h3>

                            Falha na inicialização

                        </h3>


                        <p>

                            ${escaparHTML(erro.message)}

                        </p>


                        <ul>

                            ${diagnostico.erros.map(

                                mensagem => `

                                    <li>

                                        ${escaparHTML(mensagem)}

                                    </li>

                                `

                            ).join("")}

                        </ul>


                    </div>

                `;

            }


            console.error(

                "[COLREG — Luzes e Marcas]",

                erro

            );


            return false;

        }

    }


    // =================================================
    // 150 — INTERFACE PÚBLICA DEFINITIVA
    //
    // Integração com os demais módulos COLREG.
    // Não interfere no COLREG_APP nem no progresso.js.
    // =================================================

    window.COLREG_LUZES_APP = Object.freeze({


        versao: CONFIG.versao,


        experimental: true,


        // ---------------------------------------------
        // Inicialização
        // ---------------------------------------------

        inicializar:

            inicializarLuzesMarcas,


        estaInicializado() {

            return inicializado;

        },


        // ---------------------------------------------
        // Estado do simulador
        // ---------------------------------------------

        obterEstado() {

            return copiarDados(estado);

        },


        obterResultado() {

            return copiarDados(resultadoAtual);

        },


        obterDiagnostico() {

            return copiarDados(diagnostico);

        },


        // ---------------------------------------------
        // Navegação interna
        // ---------------------------------------------

        selecionarAba(id) {

            if (!inicializado) {

                return false;

            }


            return abrirAbaLuzesMarcas(id);

        },


        // ---------------------------------------------
        // Motor de interpretação
        // ---------------------------------------------

        calcularCenario(cenario) {

            if (!inicializado) {

                return null;

            }


            return copiarDados(

                calcularCenario(cenario)

            );

        },


        atualizarCenario(alteracoes) {

            if (!inicializado) {

                return null;

            }


            return copiarDados(

                atualizarInterface(

                    alteracoes,

                    {

                        recarregarCondicoes: true,

                        recarregarControles: true

                    }

                )

            );

        },


        restaurarCenario() {

            if (!inicializado) {

                return false;

            }


            restaurarSimulador();


            return true;

        },


        // ---------------------------------------------
        // Treinamento
        // ---------------------------------------------

        iniciarTreinamento(

            categoria = "geral",

            quantidade = 10

        ) {

            if (!inicializado) {

                return false;

            }


            if (

                treinamentoLM.iniciado &&

                !treinamentoLM.finalizado

            ) {

                return false;

            }


            abrirAbaLuzesMarcas("treinamento");


            return iniciarTreinamentoLM(

                categoria,

                quantidade

            );

        },


        obterHistoricoTreinamento() {

            return copiarDados(

                historicoTreinamentoLM

            );

        },


        obterEstadoTreinamento() {

            return copiarDados({

                iniciado:

                    treinamentoLM.iniciado,

                finalizado:

                    treinamentoLM.finalizado,

                categoria:

                    treinamentoLM.categoria,

                indiceAtual:

                    treinamentoLM.indiceAtual,

                total:

                    treinamentoLM.questoes.length,

                respondidas:

                    treinamentoLM.respostas.length,

                acertos:

                    treinamentoLM.acertos,

                erros:

                    treinamentoLM.erros

            });

        },


        diagnosticarTreinamento() {

            if (!inicializado) {

                return null;

            }


            return diagnosticarTreinamentoLM();

        },


        // ---------------------------------------------
        // Testes internos
        // ---------------------------------------------

        executarTestes() {

            if (!inicializado) {

                return {

                    erro:

                        "Simulador ainda não inicializado."

                };

            }


            const testes = {

                geometria:

                    testarGeometria,

                alcances:

                    testarAlcances,

                motor:

                    testarMotorNormativo,

                treinamento:

                    diagnosticarTreinamentoLM

            };


            const resultados = {};


            Object.entries(testes).forEach(

                ([nome, executar]) => {

                    try {

                        resultados[nome] = executar();

                    } catch (erro) {

                        resultados[nome] = {

                            erro: erro.message

                        };

                    }

                }

            );


            return resultados;

        }

    });


    // =================================================
    // 151 — CARREGAMENTO AUTOMÁTICO
    // =================================================

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            inicializarLuzesMarcas,

            {

                once: true

            }

        );

    } else {

        inicializarLuzesMarcas();

    }


    /* =================================================

       FIM DO ARQUIVO LUZES-MARCAS.JS

       BRIDGE TRAINER PSCPP

       RIPEAM INTERACTIVE TRAINER

       PARTE 1 — INFRAESTRUTURA E GEOMETRIA

       PARTE 2 — MOTOR DE INTERPRETAÇÃO NORMATIVA

       PARTE 3 — REPRESENTAÇÃO GRÁFICA SVG

       PARTE 4 — INTERFACE INTERATIVA

       PARTE 5 — TREINAMENTO E INICIALIZAÇÃO

    ================================================= */


})();
