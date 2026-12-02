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
