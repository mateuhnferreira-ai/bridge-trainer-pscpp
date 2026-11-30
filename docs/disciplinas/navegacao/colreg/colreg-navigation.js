
// =====================================================
// BRIDGE TRAINER PSCPP
//
// RIPEAM INTERACTIVE TRAINER
//
// COLREG-NAVIGATION.JS — VERSÃO 1.0
//
// Controlador de navegação modular.
//
// Disciplina: navegacao
// Aula: colreg
//
// Independente do navigation.js global.
// Preserva o progresso e o Pomodoro.
// =====================================================


(function () {

    "use strict";


    // =================================================
    // 01 — CONFIGURAÇÕES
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
    // 02 — ESTADO DA NAVEGAÇÃO
    // =================================================

    const estado = {

        inicializado: false,

        moduloAtual: null,

        secoes: [],

        principal: null,

        aviso: null

    };


    // =================================================
    // 03 — LOCALIZAÇÃO DOS ELEMENTOS
    // =================================================

    function localizarElementos() {

        estado.principal =
            document.querySelector(".colreg-main");


        if (!estado.principal) {

            return false;

        }


        estado.secoes = Array.from(

            estado.principal.children

        ).filter(elemento =>

            elemento.tagName === "SECTION"

        );


        return true;

    }


    // =================================================
    // 04 — IDENTIFICAÇÃO DOS MÓDULOS
    // =================================================

    function moduloValido(id) {

        return Object.prototype.hasOwnProperty.call(

            MODULOS,

            id

        );

    }


    function localizarModulo(id) {

        if (!moduloValido(id)) {

            return null;

        }


        const elemento =
            document.getElementById(

                "colreg-" + id

            );


        if (

            !elemento ||

            elemento.parentElement !== estado.principal

        ) {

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
    // 05 — CONTROLE DE VISIBILIDADE
    // =================================================

    function ocultarSecao(secao) {

        secao.hidden = true;

    }


    function mostrarSecao(secao) {

        secao.hidden = false;

    }


    function ocultarTodasSecoes() {

        estado.secoes.forEach(

            ocultarSecao

        );

    }


    // =================================================
    // 06 — POSICIONAMENTO DA TELA
    // =================================================

    function posicionarTela() {

        window.scrollTo({

            top: 0,

            left: 0,

            behavior: "instant"

        });

    }


    // =================================================
    // 07 — ATUALIZAÇÃO DO ENDEREÇO
    // =================================================

    function atualizarEndereco(hash) {

        if (window.location.hash === hash) {

            return;

        }


        window.history.pushState(

            null,

            "",

            hash

        );

    }


    // =================================================
    // 08 — REMOVER AVISO TEMPORÁRIO
    // =================================================

    function removerAviso() {

        if (estado.aviso) {

            estado.aviso.remove();

            estado.aviso = null;

        }

    }


    // =================================================
    // 09 — RETORNAR À CENTRAL
    // =================================================

    function abrirCentral(

        atualizarHistorico = true

    ) {

        removerAviso();


        estado.moduloAtual = null;


        estado.secoes.forEach(secao => {

            if (secaoDeModulo(secao)) {

                ocultarSecao(secao);

            } else {

                mostrarSecao(secao);

            }

        });


        if (atualizarHistorico) {

            atualizarEndereco(

                "#colreg-central"

            );

        }


        const central =
            document.getElementById(

                "colreg-central"

            );


        if (central) {

            central.scrollIntoView({

                behavior: "instant",

                block: "start"

            });

        }


        return true;

    }


    // =================================================
    // 10 — MÓDULO AINDA NÃO DESENVOLVIDO
    // =================================================

    function mostrarModuloPendente(id) {

        removerAviso();


        const painel =
            document.createElement("section");


        painel.className =
            "widget colreg-panel";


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
            "O conteúdo deste módulo será disponibilizado nas próximas etapas de desenvolvimento do RIPEAM Interactive Trainer.";


        destaque.append(

            subtitulo,

            mensagem

        );


        const retorno =
            document.createElement("button");


        retorno.type = "button";


        retorno.className =
            "colreg-button colreg-button-secondary";


        retorno.textContent =
            "← Central de Treinamento";


        retorno.addEventListener(

            "click",

            () => abrirCentral()

        );


        painel.append(

            cabecalho,

            destaque,

            retorno

        );


        estado.principal.appendChild(

            painel

        );


        estado.aviso = painel;

    }


    // =================================================
    // 11 — ABERTURA INDIVIDUAL DO MÓDULO
    // =================================================

    function abrirModulo(

        id,

        atualizarHistorico = true

    ) {

        if (!moduloValido(id)) {

            return false;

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


        return true;

    }


    // =================================================
    // 12 — ABERTURA DO PAINEL PRINCIPAL
    // =================================================

    function abrirInicio() {

        removerAviso();


        estado.moduloAtual = null;


        estado.secoes.forEach(secao => {

            if (secaoDeModulo(secao)) {

                ocultarSecao(secao);

            } else {

                mostrarSecao(secao);

            }

        });


        posicionarTela();

    }


    // =================================================
    // 13 — NAVEGAÇÃO PELO CONTEÚDO PROGRAMÁTICO
    // =================================================

    const filtrosEdital = {

        "generalidades": "A",

        "governo-navegacao": "B",

        "isencoes": "E",

        "anexo-1": "annexes",

        "anexo-2": "annexes",

        "anexo-3": "annexes",

        "anexo-4": "annexes",

        "regras-especiais": "national"

    };


    function abrirAssuntoEdital(assunto) {

        const filtro =
            filtrosEdital[assunto];


        if (!filtro) {

            return false;

        }


        abrirModulo("regras");


        const botaoFiltro = Array.from(

            document.querySelectorAll(

                "[data-colreg-filter]"

            )

        ).find(botao =>

            botao.dataset.colregFilter === filtro

        );


        if (botaoFiltro) {

            botaoFiltro.click();

        }


        return true;

    }


    // =================================================
    // 14 — INTERCEPTAÇÃO DOS LINKS INTERNOS
    //
    // Permite abrir módulos sem manter
    // todos os assuntos visíveis na página.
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


                const link =
                    evento.target.closest(

                        "a[href^='#']"

                    );


                if (!link) {

                    return;

                }


                const href =
                    link.getAttribute("href");


                const destino =
                    href.substring(1);


                // Retorno à central.

                if (

                    destino === "colreg-central"

                ) {

                    evento.preventDefault();

                    abrirCentral();

                    return;

                }


                // Retorno ao início.

                if (

                    destino === "colreg-inicio"

                ) {

                    evento.preventDefault();

                    abrirInicio();

                    atualizarEndereco(href);

                    return;

                }


                // Acesso ao progresso.

                if (

                    destino === "colreg-progresso"

                ) {

                    evento.preventDefault();

                    abrirInicio();

                    atualizarEndereco(href);


                    document.getElementById(

                        destino

                    )?.scrollIntoView({

                        block: "start"

                    });


                    return;

                }


                // Acesso aos módulos.

                const modulo =

                    link.dataset.colregModule ||

                    destino.replace(

                        /^colreg-/,

                        ""

                    );


                if (moduloValido(modulo)) {

                    evento.preventDefault();

                    abrirModulo(modulo);

                    return;

                }


                // Acesso pelo conteúdo programático.

                if (

                    Object.prototype.hasOwnProperty.call(

                        filtrosEdital,

                        destino

                    )

                ) {

                    evento.preventDefault();

                    abrirAssuntoEdital(destino);

                }

            }

        );

    }


    // =================================================
    // 15 — RESTAURAÇÃO DA NAVEGAÇÃO
    //
    // Compatibilidade com os botões
    // voltar e avançar do navegador.
    // =================================================

    function restaurarNavegacao() {

        const hash =
            window.location.hash.substring(1);


        if (hash === "colreg-central") {

            abrirCentral(false);

            return;

        }


        const modulo =
            hash.replace(/^colreg-/, "");


        if (moduloValido(modulo)) {

            abrirModulo(

                modulo,

                false

            );

            return;

        }


        abrirInicio();


        if (hash) {

            document.getElementById(

                hash

            )?.scrollIntoView({

                block: "start"

            });

        }

    }


    // =================================================
    // 16 — INICIALIZAÇÃO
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


        window.addEventListener(

            "popstate",

            restaurarNavegacao

        );


        window.addEventListener(

            "hashchange",

            restaurarNavegacao

        );


        estado.inicializado = true;


        restaurarNavegacao();


        console.info(

            "COLREG Navigation — Versão 1.0 inicializada."

        );

    }


    // =================================================
    // 17 — INTERFACE PÚBLICA
    // =================================================

    window.COLREG_NAVIGATION = Object.freeze({

        abrirModulo,

        abrirCentral,

        abrirInicio,

        obterModuloAtual() {

            return estado.moduloAtual;

        }

    });


    // =================================================
    // 18 — INICIALIZAÇÃO AUTOMÁTICA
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
// COLREG-NAVIGATION.JS — VERSÃO 1.0
//
// BRIDGE TRAINER PSCPP
// RIPEAM INTERACTIVE TRAINER
// =====================================================

