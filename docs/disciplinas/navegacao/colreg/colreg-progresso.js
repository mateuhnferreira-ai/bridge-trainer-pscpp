/* =====================================================
   BRIDGE TRAINER PSCPP

   COLREG-PROGRESSO.JS v1.0

   Integração:

   - progresso.js v4.2
   - pomodoro.js v3.1
   - colreg-navigation.js
   - colreg-app.js

   Disciplina: navegacao
   Aula: colreg

   PRINCÍPIOS:

   - preservar os identificadores permanentes;
   - utilizar o sistema global de progresso;
   - não criar armazenamento paralelo;
   - não duplicar tópicos;
   - não concluir conteúdos automaticamente;
   - preservar a navegação modular.
===================================================== */


(function () {

    "use strict";


    // =====================================
    // CONFIGURAÇÕES
    // =====================================

    const CONFIG = {

        versao: "1.0",

        disciplina: "navegacao",

        aula: "colreg"

    };


    // =====================================
    // IDENTIFICADORES PERMANENTES
    // =====================================

    const TOPICOS = [

        {
            id: "generalidades",
            titulo: "Generalidades",
            modulo: "regras"
        },

        {
            id: "governo-navegacao",
            titulo: "Regras de governo e navegação",
            modulo: "regras"
        },

        {
            id: "luzes-marcas",
            titulo: "Luzes e marcas",
            modulo: "luzes-marcas"
        },

        {
            id: "sinais-sonoros",
            titulo: "Sinais sonoros",
            modulo: "sinais-sonoros"
        },

        {
            id: "sinais-luminosos",
            titulo: "Sinais luminosos",
            modulo: "sinais-luminosos"
        },

        {
            id: "isencoes",
            titulo: "Isenções",
            modulo: "regras"
        },

        {
            id: "anexo-1",
            titulo: "Anexo I",
            modulo: "regras"
        },

        {
            id: "anexo-2",
            titulo: "Anexo II",
            modulo: "regras"
        },

        {
            id: "anexo-3",
            titulo: "Anexo III",
            modulo: "regras"
        },

        {
            id: "anexo-4",
            titulo: "Anexo IV",
            modulo: "regras"
        },

        {
            id: "regras-especiais",
            titulo: "Regras especiais",
            modulo: "regras"
        }

    ];


    // =====================================
    // VERIFICAR CONTEXTO DA AULA
    // =====================================

    function verificarContexto() {

        return (

            document.body &&
            document.body.dataset.disciplina ===
                CONFIG.disciplina &&
            document.body.dataset.aula ===
                CONFIG.aula

        );

    }


    // =====================================
    // LOCALIZAR ITEM DO EDITAL
    // =====================================

    function localizarItemEdital(idTopico) {

        return document.querySelector(

            '#colreg-conteudo-programatico ' +
            '[data-progresso-topico="' +
            idTopico +
            '"]'

        );

    }


    // =====================================
    // REGISTRAR ESTRUTURA DOS TÓPICOS
    // =====================================
    //
    // Cada tópico será identificado pelo
    // progresso.js através da classe:
    //
    // topico-aula
    //
    // Os botões serão criados exclusivamente
    // pelas funções do sistema global.
    // =====================================

    function prepararTopicos() {

        TOPICOS.forEach(function (topico) {

            const item =
                localizarItemEdital(topico.id);


            if (!item) {

                console.warn(

                    "COLREG: tópico não localizado:",

                    topico.id

                );

                return;

            }


            if (

                item.querySelector(

                    '.topico-aula[data-topico-id="' +
                    topico.id +
                    '"]'

                )

            ) {

                return;

            }


            const elemento =
                document.createElement("div");


            elemento.className =
                "topico-aula colreg-topico-progresso";


            elemento.dataset.topicoId =
                topico.id;


            item.appendChild(elemento);

        });

    }


    // =====================================
    // CRIAR CONTROLE ESPELHADO
    // =====================================
    //
    // Os controles dos módulos utilizam
    // a mesma função global de criação.
    //
    // IMPORTANTE:
    //
    // Estes elementos NÃO recebem a classe
    // topico-aula.
    //
    // Dessa maneira, não aumentam o número
    // de tópicos registrados na aula.
    // =====================================

    function criarControleEspelhado(

        container,

        topico

    ) {

        if (

            typeof criarControleDoTopico !==
            "function"

        ) {

            return;

        }


        const elemento =
            document.createElement("div");


        elemento.className =
            "colreg-controle-espelhado";


        elemento.dataset.colregTopico =
            topico.id;


        const titulo =
            document.createElement("h4");


        titulo.textContent =
            topico.titulo;


        elemento.appendChild(titulo);


        criarControleDoTopico(

            elemento,

            topico.id

        );


        container.appendChild(elemento);

    }


    // =====================================
    // CRIAR PAINEL DE PROGRESSO DO MÓDULO
    // =====================================

    function criarPainelModulo(

        idModulo,

        topicos

    ) {

        const modulo =
            document.getElementById(

                "colreg-" + idModulo

            );


        if (!modulo || !topicos.length) {

            return;

        }


        const idPainel =
            "colreg-progresso-modulo-" +
            idModulo;


        if (document.getElementById(idPainel)) {

            return;

        }


        const painel =
            document.createElement("div");


        painel.id =
            idPainel;


        painel.className =
            "widget colreg-painel-progresso";


        const titulo =
            document.createElement("h3");


        titulo.textContent =
            "Acompanhamento do estudo";


        painel.appendChild(titulo);


        const orientacao =
            document.createElement("p");


        orientacao.textContent =

            "Marque o tópico somente após concluir " +
            "o estudo do conteúdo normativo correspondente.";


        painel.appendChild(orientacao);


        topicos.forEach(function (topico) {

            criarControleEspelhado(

                painel,

                topico

            );

        });


        const rodapes =
            modulo.querySelectorAll(

                ":scope > .colreg-module-footer"

            );


        const ultimoRodape =
            rodapes[rodapes.length - 1];


        if (ultimoRodape) {

            modulo.insertBefore(

                painel,

                ultimoRodape

            );

        }
        else {

            modulo.appendChild(painel);

        }

    }


    // =====================================
    // INTEGRAR BIBLIOTECA NORMATIVA
    // =====================================
    //
    // A biblioteca permite estudar todos
    // os assuntos normativos.
    //
    // Por isso, disponibiliza os controles
    // dos 11 tópicos permanentes.
    // =====================================

    function prepararBiblioteca() {

        criarPainelModulo(

            "regras",

            TOPICOS

        );

    }


    // =====================================
    // INTEGRAR SIMULADORES
    // =====================================

    function prepararSimuladores() {

        const modulos = [

            "luzes-marcas",

            "sinais-sonoros",

            "sinais-luminosos"

        ];


        modulos.forEach(function (modulo) {

            const topicos =
                TOPICOS.filter(

                    topico =>
                        topico.modulo === modulo

                );


            criarPainelModulo(

                modulo,

                topicos

            );

        });

    }


    // =====================================
    // SINCRONIZAR CONTROLES
    // =====================================

    function sincronizarProgresso() {

        if (

            typeof atualizarInterfaceAula !==
            "function"

        ) {

            return;

        }


        atualizarInterfaceAula();

    }


    // =====================================
    // LOCALIZAR PRIMEIRO TÓPICO PENDENTE
    // =====================================

    function obterPrimeiroPendente() {

        if (

            typeof topicoFoiEstudado !==
            "function"

        ) {

            return null;

        }


        return TOPICOS.find(function (topico) {

            return !topicoFoiEstudado(

                CONFIG.disciplina,

                CONFIG.aula,

                topico.id

            );

        }) || null;

    }


    // =====================================
    // ABRIR BIBLIOTECA POR FILTRO
    // =====================================

    function abrirBibliotecaPorFiltro(filtro) {

        if (

            !window.COLREG_NAVIGATION ||
            typeof window.COLREG_NAVIGATION
                .abrirModulo !== "function"

        ) {

            return false;

        }


        window.COLREG_NAVIGATION
            .abrirModulo("regras");


        if (

            window.COLREG_APP &&
            typeof window.COLREG_APP
                .selecionarFiltro === "function"

        ) {

            window.COLREG_APP
                .selecionarFiltro(filtro);

        }


        return true;

    }


    // =====================================
    // CONTINUAR DE ONDE PAREI
    // =====================================

    function continuarEstudo() {

        if (

            typeof dadosProgresso === "undefined" ||
            !dadosProgresso

        ) {

            window.alert(

                "Aguarde o carregamento do progresso."

            );

            return;

        }


        const topico =
            obterPrimeiroPendente();


        if (!topico) {

            window.alert(

                "Todos os tópicos desta aula " +
                "já foram estudados."

            );

            return;

        }


        // =================================
        // SINAIS SONOROS E LUMINOSOS
        //
        // Enquanto os simuladores não
        // estiverem implementados, abre
        // a Parte D da biblioteca.
        // =================================

        if (

            topico.id === "sinais-sonoros" ||
            topico.id === "sinais-luminosos"

        ) {

            const modulo =
                document.getElementById(

                    "colreg-" + topico.modulo

                );


            if (!modulo) {

                if (abrirBibliotecaPorFiltro("D")) {

                    return;

                }

            }

        }


        // =================================
        // UTILIZAR NAVEGAÇÃO EXISTENTE
        // =================================

        const item =
            localizarItemEdital(topico.id);


        const link =
            item
                ? item.querySelector("a")
                : null;


        if (link) {

            link.click();

        }

    }


    // =====================================
    // INTEGRAR BOTÃO CONTINUAR
    // =====================================

    function integrarBotaoContinuar() {

        const botao =
            document.querySelector(

                '#colreg-progresso ' +
                'button[onclick="irParaOndeParei()"]'

            );


        if (!botao) {

            return;

        }


        botao.removeAttribute("onclick");


        botao.addEventListener(

            "click",

            continuarEstudo

        );

    }


    // =====================================
    // EVENTO GLOBAL DE PROGRESSO
    // =====================================

    document.addEventListener(

        "progressoPSCPPAtualizado",

        function (evento) {

            const dados =
                evento.detail || {};


            if (

                dados.disciplina !==
                    CONFIG.disciplina ||

                dados.aula !==
                    CONFIG.aula

            ) {

                return;

            }


            sincronizarProgresso();

        }

    );


    // =====================================
    // EVENTO DE ABERTURA DE MÓDULO
    // =====================================

    document.addEventListener(

        "colreg:module-open",

        function () {

            prepararSimuladores();

            sincronizarProgresso();

        }

    );


    // =====================================
    // DIAGNÓSTICO
    // =====================================

    function diagnosticar() {

        const elementos =
            Array.from(

                document.querySelectorAll(

                    ".topico-aula"

                )

            );


        const ids =
            elementos.map(

                elemento =>
                    elemento.dataset.topicoId

            );


        const duplicados =
            ids.filter(

                (id, indice) =>
                    ids.indexOf(id) !== indice

            );


        const ausentes =
            TOPICOS.filter(

                topico =>
                    !ids.includes(topico.id)

            ).map(

                topico =>
                    topico.id

            );


        return {

            versao: CONFIG.versao,

            disciplina: CONFIG.disciplina,

            aula: CONFIG.aula,

            totalEsperado: TOPICOS.length,

            totalEncontrado: elementos.length,

            ids: ids,

            duplicados: duplicados,

            ausentes: ausentes,

            valido:

                elementos.length === TOPICOS.length &&

                duplicados.length === 0 &&

                ausentes.length === 0

        };

    }


    // =====================================
    // INICIALIZAÇÃO
    // =====================================
    //
    // Executada antes do DOMContentLoaded.
    //
    // Assim, o progresso.js encontrará
    // os 11 tópicos quando executar sua
    // inicialização automática.
    // =====================================

    if (!verificarContexto()) {

        return;

    }


    prepararTopicos();


    prepararBiblioteca();


    prepararSimuladores();


    integrarBotaoContinuar();


    // =====================================
    // API PÚBLICA
    // =====================================

    window.COLREG_PROGRESSO = Object.freeze({

        versao: CONFIG.versao,

        continuarEstudo: continuarEstudo,

        obterPrimeiroPendente:
            obterPrimeiroPendente,

        sincronizar: sincronizarProgresso,

        diagnosticar: diagnosticar

    });


    // =====================================
    // VERIFICAÇÃO INICIAL
    // =====================================

    console.log(

        "COLREG — Integração de progresso:",

        diagnosticar()

    );


})();


/* =====================================================
   FIM DO COLREG-PROGRESSO.JS v1.0
===================================================== */
