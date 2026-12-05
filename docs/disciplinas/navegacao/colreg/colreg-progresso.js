/* =====================================================
   BRIDGE TRAINER PSCPP

   COLREG-PROGRESSO.JS v2.0

   CONTROLE INDIVIDUAL POR REGISTRO NORMATIVO

   Integração:

   - progresso.js v4.2
   - pomodoro.js v3.1
   - colreg-app.js
   - colreg-navigation.js
   - regras.js

   Disciplina: navegacao
   Aula: colreg

   PRINCÍPIOS:

   - utilizar os IDs originais das regras;
   - preservar o armazenamento global;
   - não duplicar tópicos;
   - não atribuir horas automaticamente;
   - não concluir regras automaticamente;
   - preservar o histórico de estudo;
   - manter a navegação modular.
===================================================== */

(function () {

    "use strict";


    // =====================================
    // CONFIGURAÇÕES
    // =====================================

    const CONFIG = {

        versao: "2.0",

        disciplina: "navegacao",

        aula: "colreg",

        totalPrevisto: 130

    };


    let registros = [];

    let observador = null;

    let inicializado = false;

    let sincronizacaoPendente = false;


    // =====================================
    // IDENTIFICADORES ANTERIORES
    // =====================================

    const TOPICOS_ANTERIORES = [

        "generalidades",
        "governo-navegacao",
        "luzes-marcas",
        "sinais-sonoros",
        "sinais-luminosos",
        "isencoes",
        "anexo-1",
        "anexo-2",
        "anexo-3",
        "anexo-4",
        "regras-especiais"

    ];


    // =====================================
    // VERIFICAR CONTEXTO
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
    // NORMALIZAR IDENTIFICADOR
    // =====================================

    function normalizarId(valor) {

        if (!valor) {

            return "";

        }

        if (
            typeof normalizarIdentificador ===
            "function"
        ) {

            return normalizarIdentificador(valor);

        }

        return String(valor)
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");

    }


    // =====================================
    // OBTER REGISTROS NORMATIVOS
    // =====================================

    function obterRegistros() {

        const banco = window.COLREG_REGRAS;

        if (!Array.isArray(banco)) {

            console.error(
                "COLREG: banco normativo indisponível."
            );

            return [];

        }

        const encontrados = new Map();

        banco.forEach(function (regra) {

            if (!regra || !regra.id) {

                return;

            }

            const id = normalizarId(regra.id);

            if (!id) {

                return;

            }

            if (encontrados.has(id)) {

                console.warn(
                    "COLREG: ID normativo duplicado:",
                    id
                );

                return;

            }

            encontrados.set(id, {

                id: id,

                idOriginal: regra.id,

                titulo:
                    regra.tituloPt ||
                    regra.tituloEn ||
                    regra.id,

                numero: regra.numero,

                parte: regra.parte,

                dados: regra

            });

        });

        return Array.from(
            encontrados.values()
        );

    }


    // =====================================
    // OBTER DADOS GLOBAIS DA AULA
    // =====================================

    function obterDadosAula() {

        if (

            typeof dadosProgresso ===
                "undefined" ||

            !dadosProgresso

        ) {

            return null;

        }

        return dadosProgresso
            .disciplinas
            ?.[CONFIG.disciplina]
            ?.aulas
            ?.[CONFIG.aula] || null;

    }


    // =====================================
    // PREPARAR REGISTROS PARA PROGRESSO.JS
    // =====================================
    //
    // Cada registro possui um único elemento
    // permanente com a classe topico-aula.
    //
    // Esses elementos não são apresentados
    // como uma lista extensa na interface.
    //
    // O visualizador apresenta somente o
    // controle da regra selecionada.
    // =====================================

    function prepararTopicos() {

        const container = document.getElementById(
            "colreg-registro-topicos"
        );

        if (!container) {

            console.error(
                "COLREG: registro de tópicos ausente."
            );

            return false;

        }

        registros = obterRegistros();

        if (!registros.length) {

            return false;

        }

        const fragmento =
            document.createDocumentFragment();

        registros.forEach(function (registro) {

            const elemento =
                document.createElement("div");

            elemento.className =
                "topico-aula";

            elemento.dataset.topicoId =
                registro.id;

            const titulo =
                document.createElement("h3");

            titulo.textContent =
                registro.titulo;

            elemento.appendChild(titulo);

            fragmento.appendChild(elemento);

        });

        container.replaceChildren(fragmento);

        return true;

    }


    // =====================================
    // MIGRAR TÓPICOS DA VERSÃO ANTERIOR
    // =====================================
    //
    // Preserva os registros antigos dentro
    // dos dados da própria aula.
    //
    // Não transforma um assunto concluído
    // em várias regras concluídas.
    // =====================================

    function migrarTopicosAnteriores() {

        const aula = obterDadosAula();

        if (!aula || !aula.topicos) {

            return;

        }

        const idsAtuais = new Set(

            registros.map(
                registro => registro.id
            )

        );

        let alterado = false;

        TOPICOS_ANTERIORES.forEach(function (id) {

            if (

                idsAtuais.has(id) ||

                !Object.prototype.hasOwnProperty.call(
                    aula.topicos,
                    id
                )

            ) {

                return;

            }

            if (!aula.historicoTopicosColreg) {

                aula.historicoTopicosColreg = {};

            }

            aula.historicoTopicosColreg[id] =
                aula.topicos[id];

            delete aula.topicos[id];

            alterado = true;

        });

        if (alterado) {

            console.log(
                "COLREG: tópicos anteriores preservados."
            );

        }

    }


    // =====================================
    // VERIFICAR CONCLUSÃO DE REGISTRO
    // =====================================

    function registroEstudado(id) {

        const aula = obterDadosAula();

        return Boolean(

            aula?.topicos?.[
                normalizarId(id)
            ]?.concluido

        );

    }


    // =====================================
    // OBTER REGRA SELECIONADA
    // =====================================

    function obterRegraAtual() {

        const app = window.COLREG_APP;

        if (

            !app ||

            typeof app.obterEstado !==
                "function"

        ) {

            return null;

        }

        const estado = app.obterEstado();

        const atual = estado?.regraAtual;

        if (!atual) {

            return null;

        }

        const id = normalizarId(

            typeof atual === "object"
                ? atual.id
                : atual

        );

        return registros.find(

            registro => registro.id === id

        ) || null;

    }


    // =====================================
    // OBTER PROGRESSO GERAL
    // =====================================

    function obterProgressoGeral() {

        const total = registros.length;

        const estudados = registros.filter(

            registro =>
                registroEstudado(registro.id)

        ).length;

        return {

            total: total,

            estudados: estudados,

            pendentes: total - estudados,

            percentual:

                total > 0
                    ? estudados / total * 100
                    : 0

        };

    }


    // =====================================
    // IDENTIFICAR PARTE NORMATIVA
    // =====================================

    function obterParte(registro) {

        return String(
            registro.parte || ""
        ).toLowerCase().trim();

    }


    // =====================================
    // IDENTIFICAR ANEXO
    // =====================================

    function pertenceAoAnexo(registro, numero) {

        const app = window.COLREG_APP;

        if (

            app &&

            typeof app.obterAnexo ===
                "function"

        ) {

            const dados = app.obterAnexo(numero);

            if (Array.isArray(dados)) {

                return dados.some(

                    item =>

                        normalizarId(item.id) ===
                        registro.id

                );

            }

        }

        return false;

    }


    // =====================================
    // RELACIONAR REGISTROS AO EDITAL
    // =====================================

    function obterRegistrosDoAssunto(id) {

        return registros.filter(function (registro) {

            const parte = obterParte(registro);

            const numero = Number(registro.numero);

            switch (id) {

                case "generalidades":

                    return parte === "a";


                case "governo-navegacao":

                    return parte === "b";


                case "luzes-marcas":

                    return parte === "c";


                case "sinais-sonoros":

                case "sinais-luminosos":

                    return parte === "d";


                case "isencoes":

                    return parte === "e";


                case "anexo-1":

                    return pertenceAoAnexo(
                        registro, 1
                    );


                case "anexo-2":

                    return pertenceAoAnexo(
                        registro, 2
                    );


                case "anexo-3":

                    return pertenceAoAnexo(
                        registro, 3
                    );


                case "anexo-4":

                    return pertenceAoAnexo(
                        registro, 4
                    );


                case "regras-especiais":

                    return parte === "national";


                default:

                    return false;

            }

        });

    }


    // =====================================
    // ATUALIZAR INDICADORES DO EDITAL
    // =====================================

    function atualizarIndicadoresEdital() {

        const itens = document.querySelectorAll(

            "#colreg-conteudo-programatico " +
            "[data-colreg-assunto]"

        );

        itens.forEach(function (item) {

            const id =
                item.dataset.colregAssunto;

            const relacionados =
                obterRegistrosDoAssunto(id);

            const total =
                relacionados.length;

            const estudados =
                relacionados.filter(

                    registro =>
                        registroEstudado(registro.id)

                ).length;

            let indicador = item.querySelector(

                ".colreg-indicador-assunto"

            );

            if (!indicador) {

                indicador =
                    document.createElement("span");

                indicador.className =
                    "colreg-indicador-assunto";

                item.appendChild(indicador);

            }

            if (!total) {

                indicador.textContent =
                    "Não disponível";

                indicador.dataset.concluido =
                    "false";

                return;

            }

            const concluido =
                estudados === total;

            indicador.textContent =

                (concluido ? "✓ " : "") +

                estudados +

                " / " +

                total +

                " registros";

            indicador.dataset.concluido =
                String(concluido);

        });

    }


    // =====================================
    // ATUALIZAR RESUMO DA BIBLIOTECA
    // =====================================

    function atualizarResumoBiblioteca() {

        const resumo = document.getElementById(

            "colreg-resumo-estudo"

        );

        if (!resumo) {

            return;

        }

        const progresso = obterProgressoGeral();

        resumo.textContent =

            progresso.estudados +

            " de " +

            progresso.total +

            " registros estudados — " +

            progresso.percentual.toFixed(1)
                .replace(".", ",") +

            "%";

        const barra = document.getElementById(

            "colreg-barra-estudo"

        );

        if (barra) {

            barra.style.width =

                progresso.percentual + "%";

        }

        const aviso = document.getElementById(

            "colreg-aviso-cobertura"

        );

        if (aviso) {

            aviso.hidden =

                progresso.total ===
                CONFIG.totalPrevisto;

            aviso.textContent =

                "Cobertura da biblioteca: " +

                progresso.total +

                " registros disponíveis de " +

                CONFIG.totalPrevisto +

                " previstos. Conferência pendente.";

        }

    }


    // =====================================
    // ATUALIZAR CONTROLE DA REGRA ATUAL
    // =====================================

    function atualizarControleRegra() {

        const painel = document.getElementById(

            "colreg-controle-regra-estudada"

        );

        const destino = document.getElementById(

            "colreg-botao-regra-estudada"

        );

        const titulo = document.getElementById(

            "colreg-titulo-regra-estudada"

        );

        if (!painel || !destino || !titulo) {

            return;

        }

        const regra = obterRegraAtual();

        if (!regra || !obterDadosAula()) {

            painel.hidden = true;

            return;

        }

        painel.hidden = false;

        titulo.textContent = regra.titulo;

        const idAnterior =
            destino.dataset.regraAtual;

        if (idAnterior !== regra.id) {

            destino.replaceChildren();

            destino.dataset.regraAtual =
                regra.id;

            const elemento =
                document.createElement("div");

            elemento.dataset.topicoId =
                regra.id;

            destino.appendChild(elemento);

            if (

                typeof criarControleDoTopico ===
                "function"

            ) {

                criarControleDoTopico(

                    elemento,

                    regra.id

                );

            }

        }

        const botao = destino.querySelector(

            ".botao-topico-estudado"

        );

        if (botao) {

            const concluido =
                registroEstudado(regra.id);

            botao.textContent =

                concluido

                    ? "✓ Conteúdo estudado"

                    : "Marcar conteúdo como estudado";

            botao.classList.toggle(

                "topico-concluido",

                concluido

            );

            botao.setAttribute(

                "aria-pressed",

                String(concluido)

            );

        }

    }


    // =====================================
    // SINCRONIZAR INTERFACE
    // =====================================

    function sincronizarProgresso() {

        if (!obterDadosAula()) {

            return;

        }

        atualizarResumoBiblioteca();

        atualizarIndicadoresEdital();

        atualizarControleRegra();

    }


    // =====================================
    // AGENDAR SINCRONIZAÇÃO
    // =====================================

    function agendarSincronizacao() {

        if (sincronizacaoPendente) {

            return;

        }

        sincronizacaoPendente = true;

        requestAnimationFrame(function () {

            sincronizacaoPendente = false;

            sincronizarProgresso();

        });

    }


    // =====================================
    // OBSERVAR MUDANÇAS DE REGRA
    // =====================================

    function observarBiblioteca() {

        const titulo = document.getElementById(

            "colreg-rule-title"

        );

        const conteudo = document.getElementById(

            "colreg-rule-content"

        );

        if (!titulo || !conteudo) {

            return;

        }

        observador = new MutationObserver(

            agendarSincronizacao

        );

        observador.observe(titulo, {

            childList: true,

            subtree: true,

            characterData: true

        });

        observador.observe(conteudo, {

            childList: true,

            subtree: true

        });

    }


    // =====================================
    // PRIMEIRO REGISTRO PENDENTE
    // =====================================

    function obterPrimeiroPendente() {

        return registros.find(

            registro =>
                !registroEstudado(registro.id)

        ) || null;

    }


    // =====================================
    // CONTINUAR DE ONDE PAREI
    // =====================================

    function continuarEstudo() {

        if (!obterDadosAula()) {

            alert(
                "Aguarde o carregamento do progresso."
            );

            return;

        }

        const registro =
            obterPrimeiroPendente();

        if (!registro) {

            alert(

                "Todos os registros atualmente " +

                "disponíveis foram estudados."

            );

            return;

        }

        const navegacao =
            window.COLREG_NAVIGATION;

        const app =
            window.COLREG_APP;

        if (

            !navegacao ||

            !app ||

            typeof navegacao.abrirModulo !==
                "function" ||

            typeof app.selecionarRegra !==
                "function"

        ) {

            console.error(
                "COLREG: navegação indisponível."
            );

            return;

        }

        navegacao.abrirModulo("regras");

        app.selecionarRegra(

            registro.idOriginal

        );

        agendarSincronizacao();

    }


    // =====================================
    // INTEGRAR BOTÃO CONTINUAR
    // =====================================

    function integrarBotaoContinuar() {

        const botao = document.getElementById(

            "colreg-continuar-estudo"

        );

        if (botao) {

            botao.addEventListener(

                "click",

                continuarEstudo

            );

        }

    }


    // =====================================
    // DIAGNÓSTICO
    // =====================================

    function diagnosticar() {

        const progresso =
            obterProgressoGeral();

        const elementos =
            document.querySelectorAll(

                "#colreg-registro-topicos " +
                ".topico-aula"

            );

        return {

            versao: CONFIG.versao,

            inicializado: inicializado,

            disciplina: CONFIG.disciplina,

            aula: CONFIG.aula,

            registrosPrevistos:
                CONFIG.totalPrevisto,

            registrosDisponiveis:
                registros.length,

            topicosRegistrados:
                elementos.length,

            estudados:
                progresso.estudados,

            pendentes:
                progresso.pendentes,

            percentual:
                progresso.percentual,

            regraAtual:
                obterRegraAtual()?.id || null,

            progressoGlobalDisponivel:
                Boolean(obterDadosAula()),

            coberturaCompleta:

                registros.length ===
                CONFIG.totalPrevisto

        };

    }


    // =====================================
    // INICIALIZAÇÃO
    // =====================================

    async function inicializar() {

        if (inicializado) {

            return;

        }

        if (

            typeof carregarDadosProgresso !==
                "function"

        ) {

            console.error(
                "COLREG: progresso.js indisponível."
            );

            return;

        }

        if (

            typeof dadosProgresso ===
                "undefined" ||

            !dadosProgresso

        ) {

            await carregarDadosProgresso();

        }

        if (!obterDadosAula()) {

            console.error(
                "COLREG: dados da aula indisponíveis."
            );

            return;

        }

        migrarTopicosAnteriores();

        if (

            typeof registrarTopicosDaAula ===
            "function"

        ) {

            registrarTopicosDaAula();

        }

        if (

            typeof atualizarProgressoCompleto ===
            "function"

        ) {

            atualizarProgressoCompleto();

        }

        if (

            typeof salvarDadosProgresso ===
            "function"

        ) {

            salvarDadosProgresso();

        }

        observarBiblioteca();

        integrarBotaoContinuar();

        inicializado = true;

        sincronizarProgresso();

        console.log(

            "COLREG-PROGRESSO v2.0:",

            diagnosticar()

        );

    }


    // =====================================
    // EVENTOS
    // =====================================

    document.addEventListener(

        "progressoPSCPPAtualizado",

        agendarSincronizacao

    );


    document.addEventListener(

        "colreg:module-open",

        agendarSincronizacao

    );


    // =====================================
    // PREPARAÇÃO ANTES DO DOMCONTENTLOADED
    // =====================================

    if (!verificarContexto()) {

        return;

    }

    if (!prepararTopicos()) {

        return;

    }


    // =====================================
    // API PÚBLICA
    // =====================================

    window.COLREG_PROGRESSO = Object.freeze({

        versao: CONFIG.versao,

        continuarEstudo: continuarEstudo,

        obterPrimeiroPendente:
            obterPrimeiroPendente,

        obterProgressoGeral:
            obterProgressoGeral,

        registroEstudado:
            registroEstudado,

        sincronizar:
            sincronizarProgresso,

        diagnosticar:
            diagnosticar

    });


    // =====================================
    // CARREGAMENTO FINAL
    // =====================================

    if (document.readyState === "complete") {

        inicializar();

    }
    else {

        window.addEventListener(

            "load",

            inicializar,

            { once: true }

        );

    }


})();


/* =====================================================
   FIM DO COLREG-PROGRESSO.JS v2.0
===================================================== */
