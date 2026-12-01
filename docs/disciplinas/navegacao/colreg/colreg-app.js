
// =====================================================
// BRIDGE TRAINER PSCPP
//
// RIPEAM INTERACTIVE TRAINER
//
// COLREG-APP.JS — VERSÃO 2.0
//
// Controlador central da biblioteca normativa.
//
// Disciplina: navegacao
// Aula: colreg
//
// Compatibilidade com o Padrão 1.
//
// Base normativa dinâmica:
// - COLREG — Partes A a F
// - COLREG — Anexos I a IV
// - NORMAM-202/DPC — Capítulo 11
//
// Não modifica os sistemas globais de:
// - Progresso
// - Pomodoro
// - Navegação
// - Exercícios
// =====================================================


(function () {

    "use strict";


    // =================================================
    // 01 — CONFIGURAÇÕES
    // =================================================

    const VERSAO = "2.0";

    const CHAVE_IDIOMA =
        "bridgeTrainerPSCPP_colreg_idioma";


    const FILTROS_VALIDOS = [

        "all",

        "A",
        "B",
        "C",
        "D",
        "E",
        "F",

        "annexes",

        "national"

    ];


    const ORDEM_PARTES = {

        A: 1,

        B: 2,

        C: 3,

        D: 4,

        E: 5,

        F: 6,

        annexes: 7,

        national: 8

    };


    // =================================================
    // 02 — ESTADO INTERNO DA APLICAÇÃO
    // =================================================

    const estado = {

        regras: [],

        resultados: [],

        regraAtual: null,

        filtro: "all",

        idioma: "pt",

        pesquisa: "",

        inicializado: false

    };


    const indicePorId = new Map();

    const indicePesquisa = new Map();


    // =================================================
    // 03 — REFERÊNCIAS DA INTERFACE
    // =================================================

    const elementos = {};


    function localizarElementos() {

        const ids = {

            pesquisa: "colreg-rule-search",

            limparPesquisa: "colreg-rule-search-clear",

            statusPesquisa: "colreg-rule-search-status",

            total: "colreg-library-total",

            contador: "colreg-rule-count",

            lista: "colreg-rule-list",

            parte: "colreg-rule-part",

            titulo: "colreg-rule-title",

            tituloEn: "colreg-rule-title-en",

            conteudo: "colreg-rule-content",

            analise: "colreg-rule-analysis",

            analiseConteudo: "colreg-rule-analysis-content",

            atencao: "colreg-rule-attention",

            atencaoConteudo: "colreg-rule-attention-content",

            termos: "colreg-rule-terms",

            termosConteudo: "colreg-rule-terms-content",

            figura: "colreg-rule-figure",

            aplicacao: "colreg-rule-application",

            aplicacaoConteudo: "colreg-rule-application-content",

            relacionados: "colreg-rule-related",

            relacionadosLinks: "colreg-rule-related-links",

            referencia: "colreg-rule-reference",

            referenciaTexto: "colreg-rule-reference-text",

            anterior: "colreg-rule-prev",

            proxima: "colreg-rule-next",

            posicao: "colreg-rule-position"

        };


        Object.entries(ids).forEach(([chave, id]) => {

            elementos[chave] =
                document.getElementById(id);

        });


        elementos.filtros =
            document.querySelectorAll(
                "[data-colreg-filter]"
            );


        elementos.idiomas =
            document.querySelectorAll(
                "[data-colreg-language]"
            );

    }


    // =================================================
    // 04 — NORMALIZAÇÃO DE TEXTO
    // =================================================

    function normalizar(valor) {

        return String(valor ?? "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .toLowerCase()

            .trim();

    }


    function normalizarParte(parte) {

        const valor = normalizar(parte);


        if (/^[a-f]$/.test(valor)) {

            return valor.toUpperCase();

        }


        if (valor === "annexes") {

            return "annexes";

        }


        if (valor === "national") {

            return "national";

        }


        if (valor === "all") {

            return "all";

        }


        return valor;

    }


    function textoPesquisavel(valor) {

        if (valor === null || valor === undefined) {

            return "";

        }


        if (Array.isArray(valor)) {

            return valor

                .map(textoPesquisavel)

                .join(" ");

        }


        if (typeof valor === "object") {

            return Object.values(valor)

                .map(textoPesquisavel)

                .join(" ");

        }


        return String(valor);

    }


    // =================================================
    // 05 — FUNÇÕES AUXILIARES
    // =================================================

    function definirTexto(elemento, texto) {

        if (elemento) {

            elemento.textContent = texto ?? "";

        }

    }


    function criarElemento(tag, classe, texto) {

        const elemento =
            document.createElement(tag);


        if (classe) {

            elemento.className = classe;

        }


        if (texto !== undefined) {

            elemento.textContent = texto;

        }


        return elemento;

    }


    function possuiConteudo(valor) {

        if (Array.isArray(valor)) {

            return valor.some(possuiConteudo);

        }


        if (typeof valor === "string") {

            return valor.trim().length > 0;

        }


        if (valor && typeof valor === "object") {

            return Object.values(valor)

                .some(possuiConteudo);

        }


        return Boolean(valor);

    }


    function copiarDados(dados) {

        return JSON.parse(
            JSON.stringify(dados)
        );

    }


    // =================================================
    // 06 — PERSISTÊNCIA DO IDIOMA
    //
    // Chave independente do sistema de progresso.
    // =================================================

    function recuperarIdioma() {

        try {

            const idioma =
                localStorage.getItem(CHAVE_IDIOMA);


            if (["pt", "en", "both"].includes(idioma)) {

                return idioma;

            }

        } catch (erro) {

            console.warn(

                "COLREG: não foi possível recuperar o idioma.",

                erro

            );

        }


        return "pt";

    }


    function salvarIdioma(idioma) {

        try {

            localStorage.setItem(

                CHAVE_IDIOMA,

                idioma

            );

        } catch (erro) {

            console.warn(

                "COLREG: não foi possível salvar o idioma.",

                erro

            );

        }

    }


    // =================================================
    // 07 — IDENTIFICAÇÃO NORMATIVA
    //
    // Distingue a numeração normativa
    // da propriedade interna numero.
    // =================================================

    function obterNumeroRegra(regra) {

        const parte =
            normalizarParte(regra.parte);


        if (!/^[A-F]$/.test(parte)) {

            return null;

        }


        const titulo =

            `${regra.tituloPt ?? ""} ${regra.tituloEn ?? ""}`;


        const correspondencia = titulo.match(

            /\b(?:regra|rule)\s*(\d+)\b/i

        );


        if (correspondencia) {

            return Number(correspondencia[1]);

        }


        const numero =
            Number(regra.numero);


        return Number.isInteger(numero) && numero > 0

            ? numero

            : null;

    }


    function obterNumeroArtigo(regra) {

        if (normalizarParte(regra.parte) !== "national") {

            return null;

        }


        const titulo =

            `${regra.tituloPt ?? ""} ${regra.tituloEn ?? ""}`;


        const artigoTitulo = titulo.match(

            /\b11\.(\d{1,2})\b/

        );


        if (artigoTitulo) {

            return Number(artigoTitulo[1]);

        }


        const artigoId = String(regra.id).match(

            /artigo-11-(\d{1,2})$/i

        );


        if (artigoId) {

            return Number(artigoId[1]);

        }


        const regraEspecial = String(regra.id).match(

            /regra-especial-(\d{1,2})$/i

        );


        if (regraEspecial) {

            return Number(regraEspecial[1]);

        }


        return null;

    }


    function obterNumeroAnexo(regra) {

        if (normalizarParte(regra.parte) !== "annexes") {

            return null;

        }


        const texto = [

            regra.tituloPt,

            regra.tituloEn,

            regra.id

        ].join(" ");


        const correspondencia = texto.match(

            /\b(?:anexo|annex)[\s_-]+(IV|III|II|I|[1-4])\b/i

        );


        if (!correspondencia) {

            return null;

        }


        const numeros = {

            I: 1,

            II: 2,

            III: 3,

            IV: 4,

            "1": 1,

            "2": 2,

            "3": 3,

            "4": 4

        };


        return numeros[
            correspondencia[1].toUpperCase()
        ] ?? null;

    }


    // =================================================
    // 08 — ORDENAÇÃO NORMATIVA
    //
    // Partes A a F
    // Anexos I a IV
    // NORMAM-202/DPC
    //
    // Não modifica os registros originais.
    // =================================================

    function ordenarRegras(regras) {

        return [...regras].sort((a, b) => {

            const parteA =
                normalizarParte(a.parte);


            const parteB =
                normalizarParte(b.parte);


            const ordemA =
                ORDEM_PARTES[parteA] ?? 99;


            const ordemB =
                ORDEM_PARTES[parteB] ?? 99;


            if (ordemA !== ordemB) {

                return ordemA - ordemB;

            }


            if (parteA === "national") {

                const artigoA =
                    obterNumeroArtigo(a);


                const artigoB =
                    obterNumeroArtigo(b);


                if (

                    artigoA !== null &&

                    artigoB !== null &&

                    artigoA !== artigoB

                ) {

                    return artigoA - artigoB;

                }

            }


            if (parteA === "annexes") {

                const anexoA =
                    obterNumeroAnexo(a);


                const anexoB =
                    obterNumeroAnexo(b);


                if (

                    anexoA !== null &&

                    anexoB !== null &&

                    anexoA !== anexoB

                ) {

                    return anexoA - anexoB;

                }

            }


            if (/^[A-F]$/.test(parteA)) {

                const regraA =
                    obterNumeroRegra(a);


                const regraB =
                    obterNumeroRegra(b);


                if (

                    regraA !== null &&

                    regraB !== null &&

                    regraA !== regraB

                ) {

                    return regraA - regraB;

                }

            }


            const numeroA =
                Number(a.numero);


            const numeroB =
                Number(b.numero);


            if (

                Number.isFinite(numeroA) &&

                Number.isFinite(numeroB)

            ) {

                return numeroA - numeroB;

            }


            return 0;

        });

    }


    // =================================================
    // 09 — INDEXAÇÃO DA BASE NORMATIVA
    //
    // A pesquisa textual é preparada apenas
    // quando a base normativa é carregada.
    // =================================================

    function construirIndices() {

        indicePorId.clear();

        indicePesquisa.clear();


        estado.regras.forEach(regra => {

            indicePorId.set(

                regra.id,

                regra

            );


            const numeroRegra =
                obterNumeroRegra(regra);


            const numeroArtigo =
                obterNumeroArtigo(regra);


            const numeroAnexo =
                obterNumeroAnexo(regra);


            const termosAdicionais = [];


            if (numeroRegra !== null) {

                termosAdicionais.push(

                    `regra ${numeroRegra}`,

                    `rule ${numeroRegra}`

                );

            }


            if (numeroArtigo !== null) {

                termosAdicionais.push(

                    `artigo 11.${numeroArtigo}`,

                    `article 11.${numeroArtigo}`,

                    `normam 202`,

                    `normam-202`,

                    `navegacao interior`

                );

            }


            if (numeroAnexo !== null) {

                const romanos = [

                    "",

                    "I",

                    "II",

                    "III",

                    "IV"

                ];


                termosAdicionais.push(

                    `anexo ${numeroAnexo}`,

                    `annex ${numeroAnexo}`,

                    `anexo ${romanos[numeroAnexo]}`,

                    `annex ${romanos[numeroAnexo]}`

                );

            }


            indicePesquisa.set(

                regra.id,

                normalizar(

                    [

                        textoPesquisavel(regra),

                        ...termosAdicionais

                    ].join(" ")

                )

            );

        });

    }


    // =================================================
    // 10 — RECEBIMENTO DOS DADOS NORMATIVOS
    // =================================================

    function carregarRegras(dados) {

        if (!Array.isArray(dados)) {

            console.warn(

                "COLREG: base normativa inválida."

            );

            return false;

        }


        const identificadores = new Set();


        const registrosValidos = dados.filter(regra => {

            if (

                !regra ||

                typeof regra.id !== "string" ||

                !regra.id.trim() ||

                !regra.parte ||

                !regra.tituloPt ||

                !regra.tituloEn

            ) {

                console.warn(

                    "COLREG: registro incompleto.",

                    regra

                );

                return false;

            }


            if (identificadores.has(regra.id)) {

                console.warn(

                    "COLREG: identificador duplicado.",

                    regra.id

                );

                return false;

            }


            identificadores.add(regra.id);


            const parte =
                normalizarParte(regra.parte);


            if (

                !FILTROS_VALIDOS.includes(parte) ||

                parte === "all"

            ) {

                console.warn(

                    "COLREG: categoria normativa não reconhecida.",

                    regra.id,

                    regra.parte

                );

            }


            return true;

        });


        estado.regras =
            ordenarRegras(registrosValidos);


        construirIndices();


        if (estado.inicializado) {

            aplicarFiltros();

        }


        return true;

    }


    // =================================================
    // 11 — ESTATÍSTICAS DINÂMICAS
    // =================================================

    function obterEstatisticas() {

        const partes = {

            A: 0,

            B: 0,

            C: 0,

            D: 0,

            E: 0,

            F: 0,

            annexes: 0,

            national: 0

        };


        const anexos = {

            I: 0,

            II: 0,

            III: 0,

            IV: 0

        };


        const romanos = [

            "",

            "I",

            "II",

            "III",

            "IV"

        ];


        let outros = 0;


        estado.regras.forEach(regra => {

            const parte =
                normalizarParte(regra.parte);


            if (

                Object.prototype.hasOwnProperty.call(

                    partes,

                    parte

                )

            ) {

                partes[parte]++;

            } else {

                outros++;

            }


            if (parte === "annexes") {

                const numero =
                    obterNumeroAnexo(regra);


                if (numero !== null) {

                    anexos[romanos[numero]]++;

                }

            }

        });


        const regrasInternacionais =

            partes.A +

            partes.B +

            partes.C +

            partes.D +

            partes.E +

            partes.F;


        return {

            total: estado.regras.length,

            regrasInternacionais,

            registrosAnexos: partes.annexes,

            registrosNacionais: partes.national,

            outros,

            partes,

            anexos

        };

    }


    // =================================================
    // 12 — PESQUISA E FILTRAGEM
    // =================================================

    function correspondeAoFiltro(regra) {

        if (estado.filtro === "all") {

            return true;

        }


        return normalizarParte(regra.parte) ===

            estado.filtro;

    }


    function correspondeAPesquisa(regra) {

        const consulta =
            normalizar(estado.pesquisa);


        if (!consulta) {

            return true;

        }


        // =============================================
        // PESQUISA POR IDENTIFICADOR PERMANENTE
        // =============================================

        if (normalizar(regra.id) === consulta) {

            return true;

        }


        // =============================================
        // PESQUISA POR ARTIGO DA NORMAM
        //
        // Exemplos:
        // 11.54
        // artigo 11.54
        // article 11.54
        // =============================================

        const artigoPesquisado = consulta.match(

            /^(?:(?:artigo|article|art\.?)\s*)?11\.(\d{1,2})$/

        );


        if (artigoPesquisado) {

            return obterNumeroArtigo(regra) ===

                Number(artigoPesquisado[1]);

        }


        // =============================================
        // PESQUISA POR REGRA ESPECIAL NACIONAL
        // =============================================

        const regraEspecial = consulta.match(

            /^(?:regra especial|special rule)\s*(\d+)$/

        );


        if (regraEspecial) {

            const numero =
                Number(regraEspecial[1]);


            return normalizarParte(regra.parte) ===

                "national" &&

                normalizar(regra.id).endsWith(

                    `regra-especial-${numero}`

                );

        }


        // =============================================
        // PESQUISA POR REGRA INTERNACIONAL
        //
        // Exemplos:
        // 19
        // regra 19
        // rule 19
        // =============================================

        const regraPesquisada = consulta.match(

            /^(?:(?:regra|rule)\s*)?(\d+)$/

        );


        if (regraPesquisada) {

            const numero =
                Number(regraPesquisada[1]);


            const apenasNumero =
                /^\d+$/.test(consulta);


            if (

                apenasNumero &&

                estado.filtro === "national"

            ) {

                return obterNumeroArtigo(regra) ===

                    numero;

            }


            return obterNumeroRegra(regra) ===

                numero;

        }


        // =============================================
        // PESQUISA POR ANEXO
        //
        // Exemplos:
        // Anexo I
        // Annex III
        // Anexo 4
        // =============================================

        const anexoPesquisado = consulta.match(

            /^(?:anexo|annex)\s+(iv|iii|ii|i|[1-4])$/

        );


        if (anexoPesquisado) {

            const numeros = {

                i: 1,

                ii: 2,

                iii: 3,

                iv: 4,

                "1": 1,

                "2": 2,

                "3": 3,

                "4": 4

            };


            return obterNumeroAnexo(regra) ===

                numeros[anexoPesquisado[1]];

        }


        // =============================================
        // PESQUISA TEXTUAL BILÍNGUE
        // =============================================

        const texto =

            indicePesquisa.get(regra.id) ?? "";


        const palavras =
            consulta.split(/\s+/);


        return palavras.every(palavra =>

            texto.includes(palavra)

        );

    }


    function aplicarFiltros() {

        estado.resultados =
            estado.regras.filter(regra =>

                correspondeAoFiltro(regra) &&

                correspondeAPesquisa(regra)

            );


        renderizarIndice();

        atualizarContadores();


        const regraPermanece =
            estado.resultados.some(regra =>

                regra.id === estado.regraAtual

            );


        if (regraPermanece) {

            exibirRegra(estado.regraAtual);

        } else if (estado.resultados.length > 0) {

            exibirRegra(

                estado.resultados[0].id

            );

        } else {

            limparVisualizador();

        }

    }


    // =================================================
    // 13 — CONTADORES DA BIBLIOTECA
    // =================================================

    function atualizarContadores() {

        const total =
            estado.regras.length;


        const quantidade =
            estado.resultados.length;


        definirTexto(

            elementos.total,

            total

        );


        definirTexto(

            elementos.contador,

            quantidade

        );


        let mensagem = "";


        if (total === 0) {

            mensagem =
                "Base normativa aguardando alimentação.";

        } else if (quantidade === 0) {

            mensagem =
                "Nenhum conteúdo encontrado.";

        } else if (quantidade === 1) {

            mensagem =
                `1 conteúdo encontrado de ${total}.`;

        } else {

            mensagem =
                `${quantidade} conteúdos encontrados de ${total}.`;

        }


        definirTexto(

            elementos.statusPesquisa,

            mensagem

        );

    }


    // =================================================
    // 14 — IDENTIFICAÇÃO DAS PARTES
    // =================================================

    const nomesPartes = {

        A: {

            pt: "PARTE A — GENERALIDADES",

            en: "PART A — GENERAL"

        },

        B: {

            pt: "PARTE B — REGRAS DE GOVERNO E NAVEGAÇÃO",

            en: "PART B — STEERING AND SAILING RULES"

        },

        C: {

            pt: "PARTE C — LUZES E MARCAS",

            en: "PART C — LIGHTS AND SHAPES"

        },

        D: {

            pt: "PARTE D — SINAIS SONOROS E LUMINOSOS",

            en: "PART D — SOUND AND LIGHT SIGNALS"

        },

        E: {

            pt: "PARTE E — ISENÇÕES",

            en: "PART E — EXEMPTIONS"

        },

        F: {

            pt: "PARTE F — VERIFICAÇÃO DE CONFORMIDADE",

            en: "PART F — VERIFICATION OF COMPLIANCE"

        },

        annexes: {

            pt: "RIPEAM — ANEXOS",

            en: "COLREG — ANNEXES"

        },

        national: {

            pt: "NORMAM-202/DPC — CAPÍTULO 11",

            en: "NORMAM-202/DPC — CHAPTER 11"

        }

    };


    function obterNomeParte(regra) {

        const parte =
            normalizarParte(regra.parte);


        const idioma =

            estado.idioma === "en"

                ? "en"

                : "pt";


        return nomesPartes[parte]?.[idioma] ??

            regra.parte;

    }


    // =================================================
    // 15 — GERAÇÃO AUTOMÁTICA DO ÍNDICE
    // =================================================

    function renderizarIndice() {

        if (!elementos.lista) {

            return;

        }


        elementos.lista.replaceChildren();


        if (estado.resultados.length === 0) {

            elementos.lista.appendChild(

                criarElemento(

                    "p",

                    "colreg-empty-state",

                    estado.regras.length === 0

                        ? "A base normativa ainda não foi disponibilizada."

                        : "Nenhum registro corresponde à pesquisa."

                )

            );


            return;

        }


        const fragmento =
            document.createDocumentFragment();


        estado.resultados.forEach(regra => {

            const botao =
                criarElemento(

                    "button",

                    "colreg-rule-item"

                );


            botao.type = "button";


            botao.dataset.colregRuleId =
                regra.id;


            botao.setAttribute(

                "aria-current",

                String(regra.id === estado.regraAtual)

            );


            const titulo = criarElemento(

                "strong",

                "colreg-rule-item-title",

                estado.idioma === "en"

                    ? regra.tituloEn

                    : regra.tituloPt

            );


            botao.appendChild(titulo);


            if (estado.idioma === "both") {

                const subtitulo = criarElemento(

                    "small",

                    "colreg-rule-item-subtitle",

                    regra.tituloEn

                );


                subtitulo.style.display = "block";


                botao.appendChild(subtitulo);

            }


            botao.addEventListener("click", () => {

                exibirRegra(regra.id);

            });


            fragmento.appendChild(botao);

        });


        elementos.lista.appendChild(fragmento);

    }


    // =================================================
    // 16 — RENDERIZAÇÃO DOS BLOCOS DE CONTEÚDO
    //
    // Sem HTML executável proveniente dos registros.
    // =================================================

    function renderizarItem(item) {

        const elemento =
            document.createElement("li");


        if (typeof item === "string") {

            elemento.textContent = item;

            return elemento;

        }


        if (item && typeof item === "object") {

            renderizarBlocos(elemento, item);

            return elemento;

        }


        elemento.textContent =
            String(item ?? "");


        return elemento;

    }


    function renderizarBlocos(destino, dados) {

        if (!destino) {

            return;

        }


        destino.replaceChildren();


        if (!possuiConteudo(dados)) {

            return;

        }


        const blocos = Array.isArray(dados)

            ? dados

            : [dados];


        blocos.forEach(bloco => {

            if (typeof bloco === "string") {

                destino.appendChild(

                    criarElemento("p", "", bloco)

                );

                return;

            }


            if (!bloco || typeof bloco !== "object") {

                return;

            }


            if (bloco.titulo) {

                destino.appendChild(

                    criarElemento(

                        "h4",

                        "",

                        bloco.titulo

                    )

                );

            }


            if (bloco.texto) {

                destino.appendChild(

                    criarElemento(

                        "p",

                        "",

                        bloco.texto

                    )

                );

            }


            if (

                Array.isArray(bloco.itens) &&

                bloco.itens.length > 0

            ) {

                const lista =
                    document.createElement("ul");


                bloco.itens.forEach(item => {

                    lista.appendChild(

                        renderizarItem(item)

                    );

                });


                destino.appendChild(lista);

            }

        });

    }


    // =================================================
    // 17 — APRESENTAÇÃO BILÍNGUE
    // =================================================

    function renderizarConteudoNormativo(regra) {

        if (!elementos.conteudo) {

            return;

        }


        elementos.conteudo.replaceChildren();


        const idiomas =

            estado.idioma === "both"

                ? ["pt", "en"]

                : [estado.idioma];


        idiomas.forEach(idioma => {

            const painel =
                document.createElement("div");


            painel.lang =

                idioma === "pt"

                    ? "pt-BR"

                    : "en";


            const conteudo =

                idioma === "pt"

                    ? regra.conteudoPt

                    : regra.conteudoEn;


            const titulo =

                idioma === "pt"

                    ? "Conteúdo normativo — Português"

                    : "Normative content — English";


            painel.appendChild(

                criarElemento("h4", "", titulo)

            );


            const corpo =
                document.createElement("div");


            if (possuiConteudo(conteudo)) {

                renderizarBlocos(corpo, conteudo);

            } else {

                corpo.appendChild(

                    criarElemento(

                        "p",

                        "colreg-empty-state",

                        idioma === "pt"

                            ? "Conteúdo ainda não disponibilizado."

                            : "Content not yet available."

                    )

                );

            }


            painel.appendChild(corpo);


            if (elementos.conteudo.childElementCount > 0) {

                elementos.conteudo.appendChild(

                    document.createElement("hr")

                );

            }


            elementos.conteudo.appendChild(painel);

        });

    }


    // =================================================
    // 18 — PAINÉIS COMPLEMENTARES
    // =================================================

    function atualizarPainel(

        painel,

        destino,

        dados

    ) {

        if (!painel || !destino) {

            return;

        }


        painel.hidden =
            !possuiConteudo(dados);


        renderizarBlocos(destino, dados);

    }


    // =================================================
    // 19 — TERMINOLOGIA MARÍTIMA
    // =================================================

    function renderizarTermos(termos) {

        if (

            !elementos.termos ||

            !elementos.termosConteudo

        ) {

            return;

        }


        elementos.termosConteudo.replaceChildren();


        elementos.termos.hidden =

            !Array.isArray(termos) ||

            termos.length === 0;


        if (elementos.termos.hidden) {

            return;

        }


        const lista =
            document.createElement("dl");


        termos.forEach(termo => {

            if (!termo || typeof termo !== "object") {

                return;

            }


            const nome = [

                termo.en,

                termo.pt

            ].filter(Boolean).join(" — ");


            lista.appendChild(

                criarElemento("dt", "", nome)

            );


            lista.appendChild(

                criarElemento(

                    "dd",

                    "",

                    termo.significado ?? ""

                )

            );

        });


        elementos.termosConteudo.appendChild(lista);

    }


    // =================================================
    // 20 — FIGURAS DIDÁTICAS
    //
    // Somente imagens SVG locais.
    // =================================================

    function renderizarFigura(figura) {

        if (!elementos.figura) {

            return;

        }


        elementos.figura.replaceChildren();

        elementos.figura.hidden = true;


        if (!figura || !figura.src) {

            return;

        }


        const caminho =
            String(figura.src);


        if (

            !/^(?:\.\/)?[\w-]+(?:\/[\w-]+)*\.svg$/i

                .test(caminho)

        ) {

            console.warn(

                "COLREG: caminho de figura inválido.",

                caminho

            );

            return;

        }


        const imagem =
            document.createElement("img");


        imagem.alt =
            figura.alt ?? "Figura normativa";


        imagem.loading = "lazy";


        imagem.addEventListener(

            "error",

            () => {

                if (imagem.parentElement !== elementos.figura) {

                    return;

                }


                elementos.figura.hidden = true;


                console.warn(

                    "COLREG: figura não localizada.",

                    caminho

                );

            },

            { once: true }

        );


        imagem.src = caminho;


        elementos.figura.appendChild(imagem);


        if (figura.legenda) {

            elementos.figura.appendChild(

                criarElemento(

                    "p",

                    "colreg-figure-caption",

                    figura.legenda

                )

            );

        }


        elementos.figura.hidden = false;

    }


    // =================================================
    // 21 — SIMULADORES RELACIONADOS
    // =================================================

    function renderizarRelacionados(dados) {

        if (

            !elementos.relacionados ||

            !elementos.relacionadosLinks

        ) {

            return;

        }


        elementos.relacionadosLinks.replaceChildren();


        elementos.relacionados.hidden = true;


        if (!Array.isArray(dados)) {

            return;

        }


        dados.forEach(item => {

            if (

                !item ||

                !item.titulo ||

                !item.href

            ) {

                return;

            }


            if (

                !/^#colreg-[a-z0-9-]+$/i.test(

                    item.href

                )

            ) {

                return;

            }


            const destino =

                document.getElementById(

                    item.href.substring(1)

                );


            if (!destino) {

                return;

            }


            const link = criarElemento(

                "a",

                "colreg-button colreg-button-secondary",

                item.titulo

            );


            link.href = item.href;


            elementos.relacionadosLinks.appendChild(

                link

            );

        });


        elementos.relacionados.hidden =

            elementos.relacionadosLinks

                .childElementCount === 0;

    }


    // =================================================
    // 22 — REFERÊNCIA NORMATIVA
    // =================================================

    function renderizarReferencia(referencia) {

        if (!elementos.referencia) {

            return;

        }


        elementos.referencia.hidden =

            !possuiConteudo(referencia);


        definirTexto(

            elementos.referenciaTexto,

            referencia ?? ""

        );

    }


    // =================================================
    // 23 — EXIBIÇÃO DA REGRA SELECIONADA
    // =================================================

    function exibirRegra(id) {

        const regra =
            indicePorId.get(id);


        if (

            !regra ||

            !estado.resultados.some(

                item => item.id === id

            )

        ) {

            return false;

        }


        estado.regraAtual = regra.id;


        definirTexto(

            elementos.parte,

            obterNomeParte(regra)

        );


        definirTexto(

            elementos.titulo,

            estado.idioma === "en"

                ? regra.tituloEn

                : regra.tituloPt

        );


        definirTexto(

            elementos.tituloEn,

            estado.idioma === "en"

                ? regra.tituloPt

                : regra.tituloEn

        );


        renderizarConteudoNormativo(regra);


        atualizarPainel(

            elementos.analise,

            elementos.analiseConteudo,

            regra.analise

        );


        atualizarPainel(

            elementos.atencao,

            elementos.atencaoConteudo,

            regra.atencao

        );


        atualizarPainel(

            elementos.aplicacao,

            elementos.aplicacaoConteudo,

            regra.aplicacao

        );


        renderizarTermos(regra.termos);


        renderizarFigura(regra.figura);


        renderizarRelacionados(regra.relacionados);


        renderizarReferencia(regra.referencia);


        atualizarSelecaoIndice();


        atualizarNavegacao();


        return true;

    }


    // =================================================
    // 24 — DESTAQUE DA REGRA ATUAL
    // =================================================

    function atualizarSelecaoIndice() {

        if (!elementos.lista) {

            return;

        }


        elementos.lista

            .querySelectorAll("[data-colreg-rule-id]")

            .forEach(botao => {

                const selecionado =

                    botao.dataset.colregRuleId ===

                    estado.regraAtual;


                botao.classList.toggle(

                    "ativo",

                    selecionado

                );


                botao.setAttribute(

                    "aria-current",

                    String(selecionado)

                );

            });

    }


    // =================================================
    // 25 — NAVEGAÇÃO ENTRE REGISTROS
    // =================================================

    function atualizarNavegacao() {

        const indice =
            estado.resultados.findIndex(

                regra => regra.id === estado.regraAtual

            );


        const total =
            estado.resultados.length;


        definirTexto(

            elementos.posicao,

            indice >= 0

                ? `${indice + 1} / ${total}`

                : "—"

        );


        if (elementos.anterior) {

            elementos.anterior.disabled =
                indice <= 0;

        }


        if (elementos.proxima) {

            elementos.proxima.disabled =

                indice < 0 ||

                indice >= total - 1;

        }

    }


    function navegar(direcao) {

        const indice =
            estado.resultados.findIndex(

                regra => regra.id === estado.regraAtual

            );


        if (indice < 0) {

            return;

        }


        const destino =
            estado.resultados[indice + direcao];


        if (destino) {

            exibirRegra(destino.id);

        }

    }


    // =================================================
    // 26 — LIMPEZA DO VISUALIZADOR
    // =================================================

    function limparVisualizador() {

        estado.regraAtual = null;


        definirTexto(

            elementos.parte,

            "COLREG / RIPEAM"

        );


        definirTexto(

            elementos.titulo,

            "Biblioteca Normativa"

        );


        definirTexto(

            elementos.tituloEn,

            "International Regulations for Preventing Collisions at Sea"

        );


        if (elementos.conteudo) {

            elementos.conteudo.replaceChildren();


            const painel = criarElemento(

                "div",

                "colreg-library-welcome"

            );


            painel.appendChild(

                criarElemento(

                    "span",

                    "colreg-library-welcome-icon",

                    "⚓"

                )

            );


            painel.appendChild(

                criarElemento(

                    "h4",

                    "",

                    "Consulta normativa interativa"

                )

            );


            painel.appendChild(

                criarElemento(

                    "p",

                    "",

                    estado.regras.length === 0

                        ? "Aguardando integração dos dados normativos."

                        : "Nenhum conteúdo corresponde aos filtros selecionados."

                )

            );


            elementos.conteudo.appendChild(painel);

        }


        [

            elementos.analise,

            elementos.atencao,

            elementos.termos,

            elementos.figura,

            elementos.aplicacao,

            elementos.relacionados,

            elementos.referencia

        ].forEach(painel => {

            if (painel) {

                painel.hidden = true;

            }

        });


        atualizarSelecaoIndice();

        atualizarNavegacao();

    }


    // =================================================
    // 27 — ALTERAÇÃO DOS FILTROS
    // =================================================

    function atualizarBotoesFiltros() {

        elementos.filtros?.forEach(botao => {

            const ativo =

                normalizarParte(

                    botao.dataset.colregFilter

                ) === estado.filtro;


            botao.setAttribute(

                "aria-pressed",

                String(ativo)

            );

        });

    }


    function selecionarFiltro(filtro) {

        const valor =
            normalizarParte(filtro);


        if (!FILTROS_VALIDOS.includes(valor)) {

            return false;

        }


        estado.filtro = valor;


        atualizarBotoesFiltros();


        aplicarFiltros();


        return true;

    }


    // =================================================
    // 28 — ALTERAÇÃO DO IDIOMA
    // =================================================

    function atualizarBotoesIdiomas() {

        elementos.idiomas?.forEach(botao => {

            const ativo =

                botao.dataset.colregLanguage ===

                estado.idioma;


            botao.setAttribute(

                "aria-pressed",

                String(ativo)

            );

        });

    }


    function selecionarIdioma(idioma) {

        if (!["pt", "en", "both"].includes(idioma)) {

            return false;

        }


        estado.idioma = idioma;


        salvarIdioma(idioma);


        atualizarBotoesIdiomas();


        renderizarIndice();


        if (estado.regraAtual) {

            exibirRegra(estado.regraAtual);

        }


        return true;

    }


    // =================================================
    // 29 — REGISTRO DOS EVENTOS
    // =================================================

    function registrarEventos() {

        elementos.pesquisa?.addEventListener(

            "input",

            evento => {

                estado.pesquisa =
                    evento.target.value;


                aplicarFiltros();

            }

        );


        elementos.limparPesquisa?.addEventListener(

            "click",

            () => {

                estado.pesquisa = "";


                if (elementos.pesquisa) {

                    elementos.pesquisa.value = "";

                    elementos.pesquisa.focus();

                }


                aplicarFiltros();

            }

        );


        elementos.filtros.forEach(botao => {

            botao.addEventListener("click", () => {

                selecionarFiltro(

                    botao.dataset.colregFilter

                );

            });

        });


        elementos.idiomas.forEach(botao => {

            botao.addEventListener("click", () => {

                selecionarIdioma(

                    botao.dataset.colregLanguage

                );

            });

        });


        elementos.anterior?.addEventListener(

            "click",

            () => navegar(-1)

        );


        elementos.proxima?.addEventListener(

            "click",

            () => navegar(1)

        );

    }


    // =================================================
    // 30 — CONSULTA POR IDENTIFICADOR PERMANENTE
    //
    // Permite que futuros módulos selecionem
    // registros específicos da biblioteca.
    // =================================================

    function selecionarRegra(id) {

        if (!estado.inicializado) {

            return false;

        }


        if (!indicePorId.has(id)) {

            return false;

        }


        estado.pesquisa = "";


        if (elementos.pesquisa) {

            elementos.pesquisa.value = "";

        }


        estado.regraAtual = id;


        selecionarFiltro("all");


        return estado.regraAtual === id;

    }


    // =================================================
    // 31 — CONSULTA À BASE NORMATIVA
    //
    // Funções destinadas aos futuros simuladores.
    //
    // Retornam cópias dos registros para impedir
    // alterações acidentais na base original.
    // =================================================

    function obterRegra(id) {

        const regra =
            indicePorId.get(id);


        return regra

            ? copiarDados(regra)

            : null;

    }


    function obterRegraPorNumero(numero) {

        const valor =
            Number(numero);


        if (!Number.isInteger(valor)) {

            return null;

        }


        const regra =
            estado.regras.find(item =>

                obterNumeroRegra(item) === valor

            );


        return regra

            ? copiarDados(regra)

            : null;

    }


    function obterArtigoNacional(numero) {

        const texto =
            String(numero ?? "").trim();


        const correspondencia = texto.match(

            /^(?:11\.)?(\d{1,2})$/

        );


        if (!correspondencia) {

            return null;

        }


        const valor =
            Number(correspondencia[1]);


        const regra =
            estado.regras.find(item =>

                obterNumeroArtigo(item) === valor

            );


        return regra

            ? copiarDados(regra)

            : null;

    }


    function obterRegrasPorParte(parte) {

        const valor =
            normalizarParte(parte);


        if (valor === "all") {

            return copiarDados(estado.regras);

        }


        return copiarDados(

            estado.regras.filter(regra =>

                normalizarParte(regra.parte) === valor

            )

        );

    }


    function obterAnexo(numero) {

        const valor =
            normalizar(numero);


        const numeros = {

            i: 1,

            ii: 2,

            iii: 3,

            iv: 4,

            "1": 1,

            "2": 2,

            "3": 3,

            "4": 4

        };


        const numeroAnexo =
            numeros[valor];


        if (!numeroAnexo) {

            return [];

        }


        return copiarDados(

            estado.regras.filter(regra =>

                obterNumeroAnexo(regra) === numeroAnexo

            )

        );

    }


    // =================================================
    // 32 — DIAGNÓSTICO DA BIBLIOTECA
    //
    // Não altera os registros.
    // Permite verificar a integridade estrutural.
    // =================================================

    function diagnosticarBiblioteca() {

        const estatisticas =
            obterEstatisticas();


        const registrosSemPortugues = [];

        const registrosSemIngles = [];

        const registrosSemReferencia = [];

        const artigosNaoIdentificados = [];

        const anexosNaoIdentificados = [];


        estado.regras.forEach(regra => {

            if (!possuiConteudo(regra.conteudoPt)) {

                registrosSemPortugues.push(regra.id);

            }


            if (!possuiConteudo(regra.conteudoEn)) {

                registrosSemIngles.push(regra.id);

            }


            if (!possuiConteudo(regra.referencia)) {

                registrosSemReferencia.push(regra.id);

            }


            if (

                normalizarParte(regra.parte) === "national" &&

                obterNumeroArtigo(regra) === null

            ) {

                artigosNaoIdentificados.push(regra.id);

            }


            if (

                normalizarParte(regra.parte) === "annexes" &&

                obterNumeroAnexo(regra) === null

            ) {

                anexosNaoIdentificados.push(regra.id);

            }

        });


        return {

            versao: VERSAO,

            ...estatisticas,

            registrosSemPortugues,

            registrosSemIngles,

            registrosSemReferencia,

            artigosNaoIdentificados,

            anexosNaoIdentificados

        };

    }


    // =================================================
    // 33 — INICIALIZAÇÃO
    // =================================================

    function inicializar() {

        if (estado.inicializado) {

            return;

        }


        if (

            document.body?.dataset.disciplina !==

                "navegacao" ||

            document.body?.dataset.aula !==

                "colreg"

        ) {

            return;

        }


        localizarElementos();


        if (!elementos.lista || !elementos.conteudo) {

            console.warn(

                "COLREG: interface normativa não localizada."

            );

            return;

        }


        estado.idioma =
            recuperarIdioma();


        atualizarBotoesIdiomas();

        atualizarBotoesFiltros();


        registrarEventos();


        estado.inicializado = true;


        if (Array.isArray(window.COLREG_REGRAS)) {

            carregarRegras(window.COLREG_REGRAS);

        } else if (estado.regras.length > 0) {

            aplicarFiltros();

        } else {

            aplicarFiltros();

        }


        console.info(

            "RIPEAM Interactive Trainer inicializado.",

            {

                versao: VERSAO,

                regrasCarregadas: estado.regras.length,

                estatisticas: obterEstatisticas()

            }

        );

    }


    // =================================================
    // 34 — INTERFACE PÚBLICA
    //
    // Comunicação com os futuros módulos.
    // Preserva a API da versão 1.0.
    // =================================================

    window.COLREG_APP = Object.freeze({

        versao: VERSAO,

        carregarRegras,

        selecionarRegra,

        obterRegra,

        obterRegraPorNumero,

        obterArtigoNacional,

        obterRegrasPorParte,

        obterAnexo,

        obterEstatisticas,

        diagnosticarBiblioteca,


        selecionarFiltro(filtro) {

            if (!estado.inicializado) {

                return false;

            }


            return selecionarFiltro(filtro);

        },


        selecionarIdioma(idioma) {

            if (!estado.inicializado) {

                return false;

            }


            return selecionarIdioma(idioma);

        },


        obterEstado() {

            return {

                versao: VERSAO,

                inicializado: estado.inicializado,

                total: estado.regras.length,

                resultados: estado.resultados.length,

                regraAtual: estado.regraAtual,

                filtro: estado.filtro,

                idioma: estado.idioma,

                pesquisa: estado.pesquisa

            };

        }

    });


    // =================================================
    // 35 — INICIALIZAÇÃO AUTOMÁTICA
    // =================================================

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            inicializar,

            { once: true }

        );

    } else {

        inicializar();

    }


})();


// =====================================================
// FIM DO ARQUIVO
//
// COLREG-APP.JS — VERSÃO 2.0
//
// BRIDGE TRAINER PSCPP
// RIPEAM INTERACTIVE TRAINER
// =====================================================
