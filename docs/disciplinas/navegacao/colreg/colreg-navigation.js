
// =====================================================
// BRIDGE TRAINER PSCPP
//
// RIPEAM INTERACTIVE TRAINER
//
// COLREG-NAVIGATION.JS — VERSÃO 2.0
//
// Controlador de navegação modular.
//
// Disciplina: navegacao
// Aula: colreg
//
// Compatibilidade:
// - Padrão 1
// - index.html v2.0
// - colreg-app.js v2.0
// - Biblioteca Normativa Internacional
// - NORMAM-202/DPC
//
// Independente dos sistemas globais de:
// - Navegação
// - Progresso
// - Pomodoro
// - Exercícios
// =====================================================


(function () {

    "use strict";


    // =================================================
    // 01 — CONFIGURAÇÃO DOS MÓDULOS
    // =================================================

    const MODULOS = Object.freeze({

        "regras": "Biblioteca Normativa",

        "luzes-marcas": "Luzes e Marcas",

        "sinais-sonoros": "Sinais Sonoros",

        "sinais-luminosos": "Sinais Luminosos",

        "encontros": "Encontros e Manobras",

        "radar": "Visibilidade Restrita",

        "tss": "Separação de Tráfego",

        "canais": "Canais Estreitos",

        "treinamento": "Treinamento Interativo",

        "questoes": "Questões PSCPP"

    });


    // =================================================
    // 02 — CONFIGURAÇÃO DO CONTEÚDO PROGRAMÁTICO
    //
    // Correspondência entre os assuntos do edital
    // e os filtros da Biblioteca Normativa.
    // =================================================

    const FILTROS_EDITAL = Object.freeze({

        "generalidades": "A",

        "governo-navegacao": "B",

        "isencoes": "E",

        "anexo-1": "annexes",

        "anexo-2": "annexes",

        "anexo-3": "annexes",

        "anexo-4": "annexes",

        "regras-especiais": "national"

    });


    // =================================================
    // 03 — FILTROS NORMATIVOS
    // =================================================

    const FILTROS_NORMATIVOS = Object.freeze([

        "all",

        "A",

        "B",

        "C",

        "D",

        "E",

        "F",

        "annexes",

        "national"

    ]);


    // =================================================
    // 04 — ESTADO INTERNO
    // =================================================

    const estado = {

        inicializado: false,

        moduloAtual: null,

        principal: null,

        secoes: [],

        aviso: null,

        ultimoEndereco: null

    };


    // =================================================
    // 05 — LOCALIZAÇÃO DA ESTRUTURA PRINCIPAL
    // =================================================

    function localizarElementos() {

        estado.principal =
            document.querySelector(".colreg-main");


        if (!estado.principal) {

            return false;

        }


        atualizarSecoes();


        return true;

    }


    // =================================================
    // 06 — ATUALIZAÇÃO DINÂMICA DAS SEÇÕES
    //
    // Permite reconhecer módulos adicionados
    // posteriormente ao index.html.
    //
    // Todos os módulos devem ser filhos
    // diretos de MAIN.
    // =================================================

    function atualizarSecoes() {

        if (!estado.principal) {

            estado.secoes = [];

            return;

        }


        estado.secoes = Array.from(

            estado.principal.children

        ).filter(elemento =>

            elemento.tagName === "SECTION" &&

            elemento !== estado.aviso

        );

    }


    // =================================================
    // 07 — VALIDAÇÃO DOS IDENTIFICADORES
    // =================================================

    function moduloValido(id) {

        return Object.prototype.hasOwnProperty.call(

            MODULOS,

            id

        );

    }


    function filtroValido(filtro) {

        return FILTROS_NORMATIVOS.includes(filtro);

    }


    // =================================================
    // 08 — LOCALIZAÇÃO DOS MÓDULOS
    // =================================================

    function localizarModulo(id) {

        if (!moduloValido(id)) {

            return null;

        }


        const elemento =
            document.getElementById(

                "colreg-" + id

            );


        if (!elemento) {

            return null;

        }


        if (elemento.parentElement !== estado.principal) {

            console.warn(

                "COLREG Navigation: módulo fora da estrutura principal.",

                id

            );


            return null;

        }


        return elemento;

    }


    function secaoDeModulo(secao) {

        return Object.keys(MODULOS).some(

            id => secao.id === "colreg-" + id

        );

    }


    // =================================================
    // 09 — CONTROLE DE VISIBILIDADE
    // =================================================

    function ocultarSecao(secao) {

        if (secao) {

            secao.hidden = true;

        }

    }


    function mostrarSecao(secao) {

        if (secao) {

            secao.hidden = false;

        }

    }


    function ocultarTodasSecoes() {

        atualizarSecoes();


        estado.secoes.forEach(

            ocultarSecao

        );

    }


    function mostrarPainelPrincipal() {

        atualizarSecoes();


        estado.secoes.forEach(secao => {

            if (secaoDeModulo(secao)) {

                ocultarSecao(secao);

            } else {

                mostrarSecao(secao);

            }

        });

    }


    // =================================================
    // 10 — POSICIONAMENTO DA TELA
    // =================================================

    function posicionarTela() {

        window.scrollTo({

            top: 0,

            left: 0,

            behavior: "instant"

        });

    }


    function posicionarElemento(id) {

        const elemento =
            document.getElementById(id);


        if (!elemento) {

            return false;

        }


        elemento.scrollIntoView({

            behavior: "instant",

            block: "start"

        });


        return true;

    }


    // =================================================
    // 11 — CONTROLE DO HISTÓRICO
    // =================================================

    function atualizarEndereco(hash) {

        if (window.location.hash === hash) {

            estado.ultimoEndereco = hash;

            return;

        }


        window.history.pushState(

            null,

            "",

            hash

        );


        estado.ultimoEndereco = hash;

    }


    // =================================================
    // 12 — COMUNICAÇÃO ENTRE MÓDULOS
    //
    // Eventos próprios do RIPEAM.
    //
    // Permite que futuros simuladores reconheçam
    // quando foram abertos ou fechados.
    // =================================================

    function emitirEvento(nome, detalhes = {}) {

        document.dispatchEvent(

            new CustomEvent(

                nome,

                {

                    detail: detalhes

                }

            )

        );

    }


    function notificarFechamento() {

        if (!estado.moduloAtual) {

            return;

        }


        emitirEvento(

            "colreg:module-close",

            {

                modulo: estado.moduloAtual

            }

        );

    }


    function notificarAbertura(id, disponivel) {

        emitirEvento(

            "colreg:module-open",

            {

                modulo: id,

                disponivel: disponivel

            }

        );

    }


    // =================================================
    // 13 — REMOÇÃO DE AVISOS TEMPORÁRIOS
    // =================================================

    function removerAviso() {

        if (estado.aviso) {

            estado.aviso.remove();

            estado.aviso = null;

        }

    }


    // =================================================
    // 14 — ABERTURA DO PAINEL PRINCIPAL
    // =================================================

    function abrirInicio(

        atualizarHistorico = true

    ) {

        if (!estado.principal) {

            return false;

        }


        notificarFechamento();


        removerAviso();


        estado.moduloAtual = null;


        mostrarPainelPrincipal();


        if (atualizarHistorico) {

            atualizarEndereco(

                "#colreg-inicio"

            );

        }


        posicionarTela();


        return true;

    }


    // =================================================
    // 15 — RETORNO À CENTRAL DE TREINAMENTO
    // =================================================

    function abrirCentral(

        atualizarHistorico = true

    ) {

        if (!estado.principal) {

            return false;

        }


        notificarFechamento();


        removerAviso();


        estado.moduloAtual = null;


        mostrarPainelPrincipal();


        if (atualizarHistorico) {

            atualizarEndereco(

                "#colreg-central"

            );

        }


        posicionarElemento(

            "colreg-central"

        );


        return true;

    }


    // =================================================
    // 16 — ACESSO À SEÇÃO DE PROGRESSO
    //
    // Não modifica os dados do progresso.
    // Apenas restaura a visibilidade do painel.
    // =================================================

    function abrirProgresso(

        atualizarHistorico = true

    ) {

        abrirInicio(false);


        if (atualizarHistorico) {

            atualizarEndereco(

                "#colreg-progresso"

            );

        }


        posicionarElemento(

            "colreg-progresso"

        );


        return true;

    }


    // =================================================
    // 17 — MÓDULO AINDA NÃO IMPLEMENTADO
    //
    // Exibe um painel temporário sem interferir
    // na estrutura permanente do aplicativo.
    // =================================================

    function mostrarModuloPendente(id) {

        removerAviso();


        const painel =
            document.createElement("section");


        painel.className =

            "widget colreg-panel colreg-module-section";


        painel.id =
            "colreg-modulo-pendente";


        const cabecalho =
            document.createElement("div");


        cabecalho.className =
            "colreg-section-header";


        const etiqueta =
            document.createElement("span");


        etiqueta.className =
            "colreg-section-tag";


        etiqueta.textContent =
            "RIPEAM INTERACTIVE TRAINER";


        const titulo =
            document.createElement("h2");


        titulo.textContent =
            MODULOS[id];


        cabecalho.append(

            etiqueta,

            titulo

        );


        const destaque =
            document.createElement("div");


        destaque.className =
            "destaque";


        const subtitulo =
            document.createElement("h3");


        subtitulo.textContent =
            "Módulo em desenvolvimento";


        const mensagem =
            document.createElement("p");


        mensagem.textContent =

            "Este módulo será disponibilizado nas próximas etapas de desenvolvimento do RIPEAM Interactive Trainer.";


        destaque.append(

            subtitulo,

            mensagem

        );


        const rodape =
            document.createElement("div");


        rodape.className =
            "colreg-module-footer";


        const retorno =
            document.createElement("a");


        retorno.href =
            "#colreg-central";


        retorno.className =

            "colreg-button colreg-button-secondary";


        retorno.textContent =
            "← Central de Treinamento";


        rodape.appendChild(retorno);


        painel.append(

            cabecalho,

            destaque,

            rodape

        );


        estado.principal.appendChild(

            painel

        );


        estado.aviso = painel;

    }


    // =================================================
    // 18 — ABERTURA INDEPENDENTE DOS MÓDULOS
    //
    // Nenhum módulo permanece visível juntamente
    // com outro módulo.
    //
    // A navegação não recarrega a página.
    // =================================================

    function abrirModulo(

        id,

        atualizarHistorico = true

    ) {

        if (

            !estado.principal ||

            !moduloValido(id)

        ) {

            return false;

        }


        if (estado.moduloAtual !== id) {

            notificarFechamento();

        }


        removerAviso();


        ocultarTodasSecoes();


        estado.moduloAtual = id;


        const modulo =
            localizarModulo(id);


        if (modulo) {

            mostrarSecao(modulo);

        } else {

            mostrarModuloPendente(id);

        }


        if (atualizarHistorico) {

            atualizarEndereco(

                "#colreg-" + id

            );

        }


        posicionarTela();


        notificarAbertura(

            id,

            Boolean(modulo)

        );


        return true;

    }


    // =================================================
    // 19 — LIMPEZA DA PESQUISA NORMATIVA
    //
    // Evita que uma pesquisa anterior impeça
    // a apresentação de um novo assunto.
    // =================================================

    function limparPesquisaNormativa() {

        const pesquisa =
            document.getElementById(

                "colreg-rule-search"

            );


        if (!pesquisa) {

            return false;

        }


        pesquisa.value = "";


        pesquisa.dispatchEvent(

            new Event(

                "input",

                {

                    bubbles: true

                }

            )

        );


        return true;

    }


    // =================================================
    // 20 — LOCALIZAÇÃO DOS FILTROS
    // =================================================

    function localizarFiltro(filtro) {

        if (!filtroValido(filtro)) {

            return null;

        }


        const biblioteca =
            localizarModulo("regras");


        if (!biblioteca) {

            return null;

        }


        return Array.from(

            biblioteca.querySelectorAll(

                "[data-colreg-filter]"

            )

        ).find(botao =>

            botao.dataset.colregFilter === filtro

        ) || null;

    }


    // =================================================
    // 21 — APLICAÇÃO DOS FILTROS NORMATIVOS
    //
    // Utiliza os controles existentes do
    // colreg-app.js.
    //
    // Não duplica a lógica de filtragem.
    // =================================================

    function aplicarFiltroNormativo(filtro) {

        if (!filtroValido(filtro)) {

            return false;

        }


        const botao =
            localizarFiltro(filtro);


        if (!botao) {

            console.warn(

                "COLREG Navigation: filtro não localizado.",

                filtro

            );


            return false;

        }


        limparPesquisaNormativa();


        botao.click();


        return true;

    }


    // =================================================
    // 22 — ABERTURA DA BIBLIOTECA POR FILTRO
    //
    // Exemplos:
    //
    // abrirBiblioteca("A")
    // abrirBiblioteca("B")
    // abrirBiblioteca("national")
    // abrirBiblioteca("annexes")
    // =================================================

    function abrirBiblioteca(

        filtro = "all",

        atualizarHistorico = true

    ) {

        if (!filtroValido(filtro)) {

            return false;

        }


        if (!abrirModulo("regras", false)) {

            return false;

        }


        const aplicado =
            aplicarFiltroNormativo(filtro);


        if (!aplicado) {

            return false;

        }


        if (atualizarHistorico) {

            atualizarEndereco(

                "#colreg-regras/" + filtro

            );

        }


        return true;

    }


    // =================================================
    // 23 — ABERTURA PELO CONTEÚDO PROGRAMÁTICO
    //
    // Os identificadores originais do edital
    // permanecem preservados.
    // =================================================

    function abrirAssuntoEdital(

        assunto,

        atualizarHistorico = true

    ) {

        if (

            !Object.prototype.hasOwnProperty.call(

                FILTROS_EDITAL,

                assunto

            )

        ) {

            return false;

        }


        const filtro =
            FILTROS_EDITAL[assunto];


        if (!abrirBiblioteca(filtro, false)) {

            return false;

        }


        if (atualizarHistorico) {

            atualizarEndereco(

                "#" + assunto

            );

        }


        return true;

    }


    // =================================================
    // 24 — ABERTURA DIRETA DE REGISTRO NORMATIVO
    //
    // Interface destinada aos futuros módulos.
    //
    // Utiliza os identificadores permanentes
    // definidos em regras.js.
    // =================================================

    function abrirRegra(

        id,

        atualizarHistorico = true

    ) {

        if (

            typeof id !== "string" ||

            !id.trim()

        ) {

            return false;

        }


        if (

            !window.COLREG_APP ||

            typeof window.COLREG_APP.selecionarRegra !==

                "function"

        ) {

            console.warn(

                "COLREG Navigation: controlador normativo indisponível."

            );


            return false;

        }


        if (!abrirModulo("regras", false)) {

            return false;

        }


        const selecionada =

            window.COLREG_APP.selecionarRegra(id);


        if (!selecionada) {

            console.warn(

                "COLREG Navigation: registro normativo não localizado.",

                id

            );


            if (atualizarHistorico) {

                atualizarEndereco(

                    "#colreg-regras"

                );

            }


            return false;

        }


        if (atualizarHistorico) {

            atualizarEndereco(

                "#colreg-regra/" +

                encodeURIComponent(id)

            );

        }


        return true;

    }


    // =================================================
    // 25 — INTERPRETAÇÃO DOS ENDEREÇOS INTERNOS
    //
    // Centraliza a navegação por:
    //
    // - Links
    // - Histórico do navegador
    // - Endereços diretos
    // - Conteúdo programático
    // - Referências normativas
    // =================================================

    function interpretarDestino(

        destino,

        atualizarHistorico = true

    ) {

        if (typeof destino !== "string") {

            return false;

        }


        destino = destino.replace(/^#/, "");


        // ---------------------------------------------
        // PAINEL PRINCIPAL
        // ---------------------------------------------

        if (

            destino === "" ||

            destino === "colreg-inicio"

        ) {

            return abrirInicio(

                atualizarHistorico

            );

        }


        // ---------------------------------------------
        // CENTRAL DE TREINAMENTO
        // ---------------------------------------------

        if (destino === "colreg-central") {

            return abrirCentral(

                atualizarHistorico

            );

        }


        // ---------------------------------------------
        // PROGRESSO
        // ---------------------------------------------

        if (destino === "colreg-progresso") {

            return abrirProgresso(

                atualizarHistorico

            );

        }


        // ---------------------------------------------
        // BIBLIOTECA COM FILTRO
        // ---------------------------------------------

        if (destino.startsWith("colreg-regras/")) {

            const filtro = destino.substring(

                "colreg-regras/".length

            );


            return abrirBiblioteca(

                filtro,

                atualizarHistorico

            );

        }


        // ---------------------------------------------
        // REGISTRO NORMATIVO ESPECÍFICO
        // ---------------------------------------------

        if (destino.startsWith("colreg-regra/")) {

            let id;


            try {

                id = decodeURIComponent(

                    destino.substring(

                        "colreg-regra/".length

                    )

                );

            } catch (erro) {

                console.warn(

                    "COLREG Navigation: endereço normativo inválido."

                );


                return false;

            }


            return abrirRegra(

                id,

                atualizarHistorico

            );

        }


        // ---------------------------------------------
        // CONTEÚDO PROGRAMÁTICO
        // ---------------------------------------------

        if (

            Object.prototype.hasOwnProperty.call(

                FILTROS_EDITAL,

                destino

            )

        ) {

            return abrirAssuntoEdital(

                destino,

                atualizarHistorico

            );

        }


        // ---------------------------------------------
        // MÓDULOS INDEPENDENTES
        // ---------------------------------------------

        if (destino.startsWith("colreg-")) {

            const modulo = destino.substring(

                "colreg-".length

            );


            if (moduloValido(modulo)) {

                return abrirModulo(

                    modulo,

                    atualizarHistorico

                );

            }

        }


        // ---------------------------------------------
        // SEÇÕES DO PAINEL PRINCIPAL
        // ---------------------------------------------

        const elemento =
            document.getElementById(destino);


        if (

            elemento &&

            elemento.parentElement === estado.principal &&

            elemento.tagName === "SECTION" &&

            !secaoDeModulo(elemento)

        ) {

            abrirInicio(false);


            if (atualizarHistorico) {

                atualizarEndereco(

                    "#" + destino

                );

            }


            posicionarElemento(destino);


            return true;

        }


        return false;

    }


    // =================================================
    // 26 — INTERCEPTAÇÃO DOS LINKS INTERNOS
    //
    // Links externos e navegação global
    // não são interceptados.
    // =================================================

    function registrarLinks() {

        document.addEventListener(

            "click",

            evento => {

                if (

                    evento.defaultPrevented ||

                    evento.ctrlKey ||

                    evento.metaKey ||

                    evento.shiftKey ||

                    evento.altKey ||

                    evento.button !== 0

                ) {

                    return;

                }


                if (!(evento.target instanceof Element)) {

                    return;

                }


                const link =
                    evento.target.closest(

                        "a[href^='#']"

                    );


                if (!link) {

                    return;

                }


                if (

                    link.target === "_blank" ||

                    link.hasAttribute("download")

                ) {

                    return;

                }


                const href =
                    link.getAttribute("href");


                if (!href || href === "#") {

                    return;

                }


                const modulo =
                    link.dataset.colregModule;


                if (modulo && moduloValido(modulo)) {

                    evento.preventDefault();


                    abrirModulo(modulo);


                    return;

                }


                const tratado =
                    interpretarDestino(href);


                if (tratado) {

                    evento.preventDefault();

                }

            }

        );

    }


    // =================================================
    // 27 — RESTAURAÇÃO DO HISTÓRICO
    //
    // Evita processamento duplicado quando
    // popstate e hashchange são disparados
    // para a mesma alteração.
    // =================================================

    function restaurarNavegacao(

        forcar = false

    ) {

        const hash =
            window.location.hash;


        if (

            !forcar &&

            estado.ultimoEndereco === hash

        ) {

            return;

        }


        estado.ultimoEndereco = hash;


        const tratado =

            interpretarDestino(

                hash,

                false

            );


        if (tratado) {

            return;

        }


        abrirInicio(false);


        if (hash) {

            let destino;


            try {

                destino = decodeURIComponent(

                    hash.substring(1)

                );

            } catch (erro) {

                return;

            }


            posicionarElemento(destino);

        }

    }


    // =================================================
    // 28 — REGISTRO DOS EVENTOS DO NAVEGADOR
    // =================================================

    function registrarEventosNavegador() {

        window.addEventListener(

            "popstate",

            () => restaurarNavegacao()

        );


        window.addEventListener(

            "hashchange",

            () => restaurarNavegacao()

        );

    }


    // =================================================
    // 29 — VERIFICAÇÃO DA DISPONIBILIDADE
    // =================================================

    function obterModulos() {

        return Object.entries(MODULOS).map(

            ([id, titulo]) => ({

                id: id,

                titulo: titulo,

                disponivel: Boolean(

                    localizarModulo(id)

                )

            })

        );

    }


    // =================================================
    // 30 — INICIALIZAÇÃO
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


        if (!localizarElementos()) {

            console.warn(

                "COLREG Navigation: estrutura principal não localizada."

            );


            return;

        }


        registrarLinks();


        registrarEventosNavegador();


        estado.inicializado = true;


        restaurarNavegacao(true);


        console.info(

            "COLREG Navigation — Versão 2.0 inicializada.",

            {

                modulos: obterModulos(),

                moduloAtual: estado.moduloAtual

            }

        );

    }


    // =================================================
    // 31 — INTERFACE PÚBLICA
    //
    // Disponível para comunicação com:
    //
    // - Biblioteca Normativa
    // - Laboratório de Luzes e Marcas
    // - Laboratório de Sinais Sonoros
    // - Laboratório de Sinais Luminosos
    // - Simuladores operacionais
    // - Treinamento interativo
    // - Questões PSCPP
    // =================================================

    window.COLREG_NAVIGATION = Object.freeze({

        abrirModulo,

        abrirCentral,

        abrirInicio,

        abrirProgresso,

        abrirBiblioteca,

        abrirAssuntoEdital,

        abrirRegra,

        obterModulos,


        obterModuloAtual() {

            return estado.moduloAtual;

        },


        obterEstado() {

            return {

                versao: "2.0",

                inicializado: estado.inicializado,

                moduloAtual: estado.moduloAtual,

                modulos: obterModulos()

            };

        }

    });


    // =================================================
    // 32 — INICIALIZAÇÃO AUTOMÁTICA
    // =================================================

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            inicializar,

            {

                once: true

            }

        );

    } else {

        inicializar();

    }


})();


// =====================================================
// FIM DO ARQUIVO
//
// COLREG-NAVIGATION.JS — VERSÃO 2.0
//
// BRIDGE TRAINER PSCPP
// RIPEAM INTERACTIVE TRAINER
//
// Disciplina: navegacao
// Aula: colreg
// =====================================================
