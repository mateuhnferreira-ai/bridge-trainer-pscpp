
// =====================================================
// BRIDGE TRAINER PSCPP
//
// RIPEAM INTERACTIVE TRAINER
//
// COLREG-APP.JS — VERSÃO 1.0
//
// Controlador central da biblioteca normativa.
//
// Disciplina: navegacao
// Aula: colreg
//
// Compatibilidade com o Padrão 1.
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
    // 01 — ESTADO INTERNO DA APLICAÇÃO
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


    // =================================================
    // 02 — REFERÊNCIAS DA INTERFACE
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
    // 03 — NORMALIZAÇÃO DE TEXTO
    // =================================================

    function normalizar(valor) {

        return String(valor ?? "")

            .normalize("NFD")

            .replace(/[\u0300-\u036f]/g, "")

            .toLowerCase()

            .trim();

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
    // 04 — FUNÇÕES AUXILIARES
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

            return valor.length > 0;

        }


        if (typeof valor === "string") {

            return valor.trim().length > 0;

        }


        return Boolean(valor);

    }


    // =================================================
    // 05 — RECEBIMENTO DOS DADOS NORMATIVOS
    //
    // O arquivo regras.js fornecerá os dados
    // por meio de window.COLREG_REGRAS.
    // =================================================

    function carregarRegras(dados) {

        if (!Array.isArray(dados)) {

            console.warn(
                "COLREG: base normativa inválida."
            );

            return false;

        }


        const identificadores = new Set();


        estado.regras = dados.filter(regra => {

            if (

                !regra ||

                !regra.id ||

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

            return true;

        });


        if (estado.inicializado) {

            aplicarFiltros();

        }


        return true;

    }


    // =================================================
    // 06 — PESQUISA E FILTRAGEM
    // =================================================

    function correspondeAoFiltro(regra) {

        if (estado.filtro === "all") {

            return true;

        }


        return normalizar(regra.parte) ===

            normalizar(estado.filtro);

    }


    function correspondeAPesquisa(regra) {

        const consulta =
            normalizar(estado.pesquisa);


        if (!consulta) {

            return true;

        }


        // Pesquisa direta por número da regra.

        const numeroPesquisado =
            consulta.match(
                /^(?:(?:regra|rule)\s*)?(\d+)$/
            );


        if (numeroPesquisado) {

            return (

                regra.numero !== undefined &&

                regra.numero !== null &&

                Number(regra.numero) ===
                Number(numeroPesquisado[1])

            );

        }


        // Pesquisa textual em todos os campos.

        const texto = normalizar(

            textoPesquisavel(regra)

        );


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
    // 07 — CONTADORES DA BIBLIOTECA
    // =================================================

    function atualizarContadores() {

        definirTexto(

            elementos.contador,

            estado.resultados.length

        );


        const quantidade =
            estado.resultados.length;


        let mensagem = "";


        if (estado.regras.length === 0) {

            mensagem =
                "Base normativa aguardando alimentação.";

        } else if (quantidade === 0) {

            mensagem =
                "Nenhum conteúdo encontrado.";

        } else if (quantidade === 1) {

            mensagem =
                "1 conteúdo encontrado.";

        } else {

            mensagem =
                `${quantidade} conteúdos encontrados.`;

        }


        definirTexto(

            elementos.statusPesquisa,

            mensagem

        );

    }


    // =================================================
    // 08 — GERAÇÃO AUTOMÁTICA DO ÍNDICE
    // =================================================

    function renderizarIndice() {

        if (!elementos.lista) {

            return;

        }


        elementos.lista.replaceChildren();


        if (estado.resultados.length === 0) {

            const mensagem = criarElemento(

                "p",

                "colreg-empty-state",

                estado.regras.length === 0

                    ? "A base normativa ainda não foi disponibilizada."

                    : "Nenhuma regra corresponde à pesquisa."

            );


            elementos.lista.appendChild(mensagem);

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
    // 09 — IDENTIFICAÇÃO DAS PARTES
    // =================================================

    const nomesPartes = {

        A: "PART A — GENERAL",

        B: "PART B — STEERING AND SAILING RULES",

        C: "PART C — LIGHTS AND SHAPES",

        D: "PART D — SOUND AND LIGHT SIGNALS",

        E: "PART E — EXEMPTIONS",

        F: "PART F — VERIFICATION OF COMPLIANCE",

        annexes: "COLREG — ANNEXES",

        national: "REGRAS ESPECIAIS NACIONAIS"

    };


    // =================================================
    // 10 — RENDERIZAÇÃO DE CONTEÚDO
    //
    // O conteúdo normativo será estruturado
    // em blocos de texto, sem HTML executável.
    // =================================================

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


            if (Array.isArray(bloco.itens)) {

                const lista =
                    document.createElement("ul");


                bloco.itens.forEach(item => {

                    lista.appendChild(

                        criarElemento(
                            "li",
                            "",
                            item
                        )

                    );

                });


                destino.appendChild(lista);

            }

        });

    }


    // =================================================
    // 11 — APRESENTAÇÃO BILÍNGUE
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
                idioma === "pt" ? "pt-BR" : "en";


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
    // 12 — PAINÉIS COMPLEMENTARES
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
    // 13 — TERMINOLOGIA MARÍTIMA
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
    // 14 — FIGURAS DIDÁTICAS
    //
    // Aceita imagens locais SVG.
    //
    // Não carrega código HTML ou JavaScript
    // proveniente da base normativa.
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


        // Somente caminhos locais de arquivos SVG.

        const caminho = String(figura.src);


        if (

            !/^(?:\.\/)?[\w/-]+\.svg$/i.test(caminho)

        ) {

            console.warn(
                "COLREG: caminho de figura inválido."
            );

            return;

        }


        const imagem =
            document.createElement("img");


        imagem.src = caminho;

        imagem.alt =
            figura.alt ?? "Figura normativa";


        imagem.loading = "lazy";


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
    // 15 — SIMULADORES RELACIONADOS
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


            // Somente exibe links para módulos
            // que já existem no index.html.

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
    // 16 — REFERÊNCIA NORMATIVA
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
    // 17 — EXIBIÇÃO DA REGRA SELECIONADA
    // =================================================

    function exibirRegra(id) {

        const regra = estado.resultados.find(

            item => item.id === id

        );


        if (!regra) {

            return false;

        }


        estado.regraAtual = regra.id;


        definirTexto(

            elementos.parte,

            nomesPartes[regra.parte] ?? regra.parte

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
    // 18 — DESTAQUE DA REGRA ATUAL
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
    // 19 — NAVEGAÇÃO ENTRE REGRAS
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


        const destino =
            estado.resultados[indice + direcao];


        if (destino) {

            exibirRegra(destino.id);

        }

    }


    // =================================================
    // 20 — LIMPEZA DO VISUALIZADOR
    // =================================================

    function limparVisualizador() {

        estado.regraAtual = null;


        definirTexto(

            elementos.parte,

            "COLREG"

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
    // 21 — ALTERAÇÃO DOS FILTROS
    // =================================================

    function selecionarFiltro(filtro) {

        estado.filtro = filtro;


        elementos.filtros.forEach(botao => {

            const ativo =

                botao.dataset.colregFilter === filtro;


            botao.setAttribute(

                "aria-pressed",

                String(ativo)

            );

        });


        aplicarFiltros();

    }


    // =================================================
    // 22 — ALTERAÇÃO DO IDIOMA
    // =================================================

    function selecionarIdioma(idioma) {

        if (!["pt", "en", "both"].includes(idioma)) {

            return;

        }


        estado.idioma = idioma;


        elementos.idiomas.forEach(botao => {

            const ativo =

                botao.dataset.colregLanguage === idioma;


            botao.setAttribute(

                "aria-pressed",

                String(ativo)

            );

        });


        renderizarIndice();


        if (estado.regraAtual) {

            exibirRegra(estado.regraAtual);

        }

    }


    // =================================================
    // 23 — REGISTRO DOS EVENTOS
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
    // 24 — INICIALIZAÇÃO
    // =================================================

    function inicializar() {

        if (estado.inicializado) {

            return;

        }


        if (

            document.body.dataset.disciplina !==

                "navegacao" ||

            document.body.dataset.aula !==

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


        registrarEventos();


        estado.inicializado = true;


        if (Array.isArray(window.COLREG_REGRAS)) {

            carregarRegras(window.COLREG_REGRAS);

        } else {

            aplicarFiltros();

        }


        console.info(

            "RIPEAM Interactive Trainer inicializado.",

            {

                regrasCarregadas: estado.regras.length,

                versao: "1.0"

            }

        );

    }


    // =================================================
    // 25 — INTERFACE PÚBLICA
    //
    // Comunicação com os futuros módulos.
    // =================================================

    window.COLREG_APP = Object.freeze({

        carregarRegras,

        selecionarRegra(id) {

            if (!estado.inicializado) {

                return false;

            }


            const regra = estado.regras.find(

                item => item.id === id

            );


            if (!regra) {

                return false;

            }


            estado.pesquisa = "";


            if (elementos.pesquisa) {

                elementos.pesquisa.value = "";

            }


            selecionarFiltro("all");


            return exibirRegra(id);

        },


        obterEstado() {

            return {

                inicializado: estado.inicializado,

                total: estado.regras.length,

                resultados: estado.resultados.length,

                regraAtual: estado.regraAtual,

                filtro: estado.filtro,

                idioma: estado.idioma

            };

        }

    });


    // =================================================
    // 26 — INICIALIZAÇÃO AUTOMÁTICA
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
// COLREG-APP.JS — VERSÃO 1.0
//
// BRIDGE TRAINER PSCPP
// RIPEAM INTERACTIVE TRAINER
// =====================================================

