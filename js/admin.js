// admin.js - Painel administrativo (usando Firestore)
import { configAgendamento } from "./config.js";
import { descontarSessaoManual, usarSessaoPacote } from "./pacotes.js";
import { getAgendamentos, saveAgendamento, updateAgendamento, getProdutos, saveProduto, getUsuarios } from "./firestore.js";

// Utilidades
const formatarMoeda = valor =>
    valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

// Formatar data de YYYY-MM-DD para DD/MM/YYYY
function formatarData(data) {
    if (!data) return '';
    // Se já estiver no formato DD/MM/YYYY, retorna como está
    if (data.includes('/')) return data;
    // Converte de YYYY-MM-DD para DD/MM/YYYY
    const partes = data.split('-');
    if (partes.length === 3) {
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }
    return data;
}

// Normalizar data para YYYY-MM-DD (para comparações)
function normalizarData(data) {
    if (!data) return '';
    // Se já estiver no formato YYYY-MM-DD, retorna como está
    if (data.includes('-') && data.split('-')[0].length === 4) return data;
    // Se estiver no formato DD/MM/YYYY, converte para YYYY-MM-DD
    if (data.includes('/')) {
        const partes = data.split('/');
        if (partes.length === 3) {
            return `${partes[2]}-${partes[1]}-${partes[0]}`;
        }
    }
    return data;
}

let agendamentos = [];
let produtos = [];

// Carregar agendamentos do Firestore
async function carregarAgendamentos() {
    try {
        const agendamentosData = await getAgendamentos();
        
        // Garantir que todos os agendamentos tenham os campos necessários
        agendamentos = agendamentosData.map(ag => ({
            id: ag.id || Date.now().toString(),
            cliente: ag.cliente || ag.nome || 'Cliente sem nome',
            tratamento: ag.tratamento || ag.servico || 'Serviço não especificado',
            data: ag.data || '',
            hora: ag.hora || '',
            status: ag.status || 'pendente',
            valorTotal: Number(ag.valorTotal) || 0,
            valorServico: Number(ag.valorServico) || 0,
            valorProdutos: Number(ag.valorProdutos) || 0,
            // Preservar campos de pacote
            usarPacote: ag.usarPacote || false,
            pacoteId: ag.pacoteId || null,
            pacoteNome: ag.pacoteNome || null,
            telefoneCliente: ag.telefoneCliente || null,
            sessaoDescontada: ag.sessaoDescontada || false // Flag para evitar desconto duplicado
        }));
    } catch (erro) {
        console.error("Erro ao carregar agendamentos:", erro);
        agendamentos = [];
    }
    
    preencherSelectMes(); // Preencher select de meses
    aplicarFiltroMesAgendamentos(); // Aplicar filtro ao carregar
    atualizarDashboard();
    calcularFinanceiro();
}

// Salvar agendamentos no Firestore
async function salvarAgendamentos() {
    try {
        // Salvar todos os agendamentos (usado quando há mudanças em lote)
        // Para atualizações individuais, use updateAgendamento
        for (const ag of agendamentos) {
            await saveAgendamento(ag);
        }
    } catch (erro) {
        console.error("Erro ao salvar agendamentos:", erro);
    }
}

// Carregar produtos do Firestore
async function carregarProdutos() {
    try {
        produtos = await getProdutos();
    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);
        produtos = [];
    }
    
    preencherSelectProdutos();
    atualizarResumoEstoque();
    renderTabelaProdutos(produtos);
}

// Salvar produtos no Firestore (para atualização individual)
async function salvarProdutos() {
    // Esta função não é mais necessária aqui, pois salvamos individualmente
    // Mantida para compatibilidade
}

// Preencher select de meses com opções dinâmicas
function preencherSelectMes() {
    const filtroMes = document.getElementById("filtroMes");
    if (!filtroMes) return;
    
    // Coletar todos os meses únicos dos agendamentos
    const mesesUnicos = new Set();
    agendamentos.forEach(ag => {
        const dataNormalizada = normalizarData(ag.data);
        if (dataNormalizada) {
            const dataAgendamento = new Date(dataNormalizada + 'T00:00:00');
            const ano = dataAgendamento.getFullYear();
            const mes = dataAgendamento.getMonth() + 1;
            mesesUnicos.add(`${ano}-${String(mes).padStart(2, '0')}`);
        }
    });
    
    // Ordenar meses (mais recente primeiro)
    const mesesOrdenados = Array.from(mesesUnicos).sort().reverse();
    
    // Limpar opções existentes (exceto "Todos os meses")
    filtroMes.innerHTML = '<option value="">Todos os meses</option>';
    
    // Adicionar opções
    const mesesNomes = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
    
    mesesOrdenados.forEach(mesAno => {
        const [ano, mes] = mesAno.split('-');
        const mesNum = parseInt(mes);
        const nomeMes = mesesNomes[mesNum - 1];
        const option = document.createElement('option');
        option.value = mesAno;
        option.textContent = `${nomeMes} ${ano}`;
        filtroMes.appendChild(option);
    });
}

// Aplicar filtro de mês nos agendamentos
function aplicarFiltroMesAgendamentos() {
    const filtroMes = document.getElementById("filtroMes");
    if (!filtroMes) {
        renderListaAgendamentos(agendamentos);
        return;
    }
    
    const mesSelecionado = filtroMes.value;
    
    if (!mesSelecionado || mesSelecionado === '') {
        renderListaAgendamentos(agendamentos);
        return;
    }
    
    // Formato esperado: "YYYY-MM"
    const [ano, mes] = mesSelecionado.split('-');
    
    const agendamentosFiltrados = agendamentos.filter(ag => {
        const dataNormalizada = normalizarData(ag.data);
        if (!dataNormalizada) return false;
        
        const dataAgendamento = new Date(dataNormalizada + 'T00:00:00');
        return dataAgendamento.getMonth() === parseInt(mes) - 1 && 
               dataAgendamento.getFullYear() === parseInt(ano);
    });
    
    renderListaAgendamentos(agendamentosFiltrados);
}

// Mudar status do agendamento
window.mudarStatus = async function (id, novoStatus) {
    const agendamento = agendamentos.find(a => a.id === id);
    if (agendamento) {
        const statusAnterior = agendamento.status;
        agendamento.status = novoStatus;
        agendamento.atualizadoEm = new Date().toISOString();
        
        // Se marcou como concluído e o agendamento usa pacote, descontar sessão
        if (novoStatus === 'concluido' && agendamento.usarPacote && agendamento.pacoteId && agendamento.telefoneCliente && !agendamento.sessaoDescontada) {
            try {
                const resultado = await descontarSessaoManual(agendamento.telefoneCliente, agendamento.pacoteId);
                if (resultado.sucesso) {
                    agendamento.sessaoDescontada = true;
                    alert(`✅ Agendamento marcado como concluído!\n\n1 sessão descontada do pacote. Restam ${resultado.pacote.sessoesRestantes} sessões.`);
                } else {
                    alert(`⚠️ Agendamento marcado como concluído, mas não foi possível descontar a sessão:\n${resultado.erro}`);
                }
            } catch (erro) {
                console.error("Erro ao descontar sessão:", erro);
                alert("⚠️ Agendamento marcado como concluído, mas ocorreu um erro ao descontar a sessão do pacote.");
            }
        }
        
        // Atualizar no Firestore
        try {
            await updateAgendamento(id, { status: novoStatus, atualizadoEm: agendamento.atualizadoEm, sessaoDescontada: agendamento.sessaoDescontada });
        } catch (erro) {
            console.error("Erro ao atualizar agendamento:", erro);
        }
        
        preencherSelectMes(); // Atualizar opções de meses
        aplicarFiltroMesAgendamentos(); // Aplicar filtro
        atualizarDashboard();
        calcularFinanceiro();
        await carregarClientesComPlanos(); // Atualizar lista de clientes com planos
    }
};

// Renderizar lista de agendamentos
function renderListaAgendamentos(lista = agendamentos) {
    const container = document.getElementById("lista");
    if (!container) return;

    if (lista.length === 0) {
        container.innerHTML = "<p>Nenhum agendamento encontrado</p>";
        return;
    }

    container.innerHTML = `
        <div class="agendamento-header">
            <div>Cliente</div>
            <div>Serviço</div>
            <div>Data</div>
            <div>Status</div>
            <div>Total</div>
            <div>Ações</div>
        </div>
    `;

    lista.forEach(a => {
        const status =
            a.status === "confirmado"
                ? { texto: "Confirmado", classe: "status-ok", icon: "✅" }
                : a.status === "pendente"
                ? { texto: "Pendente", classe: "status-pendente", icon: "⏳" }
                : a.status === "cancelado"
                ? { texto: "Cancelado", classe: "status-cancelado", icon: "❌" }
                : { texto: "Concluído", classe: "status-concluido", icon: "✔️" };

        // Verificar se usa pacote
        const usaPacote = a.usarPacote || a.pacoteNome;
        const infoPacote = usaPacote 
            ? `<div style="margin-top: 5px;"><span style="background: rgba(76, 175, 80, 0.2); color: #4caf50; padding: 2px 8px; border-radius: 12px; font-size: 0.75rem; border: 1px solid #4caf50;">💎 ${a.pacoteNome || 'Usando Pacote'}</span></div>`
            : '';
        
        const valorExibido = usaPacote 
            ? `<span style="color: #4caf50; font-weight: 600;">Grátis (Pacote)</span>`
            : formatarMoeda(a.valorTotal);
        
        container.innerHTML += `
            <div class="agendamento-linha">
                <div>
                    <strong>${a.cliente}</strong>
                    ${infoPacote}
                </div>
                <div>${a.tratamento}</div>
                <div>${formatarData(a.data)} ${a.hora}</div>
                <div>
                    <span class="status-badge ${status.classe}">
                        ${status.icon} ${status.texto}
                    </span>
                </div>
                <div>${valorExibido}</div>
                <div class="acoes">
                    <button onclick="mudarStatus('${a.id}', 'concluido')" class="btn-ok">✔</button>
                    <button onclick="mudarStatus('${a.id}', 'cancelado')" class="btn-cancelar">✖</button>
                </div>
            </div>
        `;
    });

    const totalEl = document.getElementById("totalAgendamentos");
    if (totalEl) {
        totalEl.textContent = `${lista.length} agendamentos`;
    }
}

// Renderizar tabela de produtos
function renderTabelaProdutos(lista = produtos) {
    const container = document.getElementById("tabelaProdutos");
    if (!container) return;

    if (lista.length === 0) {
        container.innerHTML = '<div class="empty-table-state">Nenhum produto cadastrado</div>';
        return;
    }

    let html = `
        <table class="tabela-produtos">
            <thead>
                <tr>
                    <th class="col-produto">Produto</th>
                    <th class="col-status">Status</th>
                    <th class="col-categoria">Categoria</th>
                    <th class="col-acoes">Ações</th>
                    <th class="col-estoque">Estoque</th>
                    <th class="col-preco">Preço Compra</th>
                </tr>
            </thead>
            <tbody>
    `;

    lista.forEach(p => {
        const status =
            p.quantidade === 0
                ? { texto: "Sem estoque", classe: "status-zero", icon: "❌" }
                : { texto: "Normal", classe: "status-ok", icon: "✅" };

        html += `
                <tr>
                    <td class="col-produto" data-label="Produto:">
                        <strong>${p.nome}</strong>
                    </td>
                    <td class="col-status" data-label="Status:">
                        <span class="status-badge ${status.classe}">
                            ${status.icon} ${status.texto}
                        </span>
                    </td>
                    <td class="col-categoria" data-label="Categoria:">${p.categoria}</td>
                    <td class="col-acoes" data-label="Ações:">
                        <button onclick="marcarProdutoAcabado('${p.id}')" class="btn-acabado" ${p.quantidade === 0 ? 'disabled' : ''} title="Marcar como acabado (diminui 1 unidade)">
                            📦 Acabou
                        </button>
                    </td>
                    <td class="col-estoque" data-label="Estoque:">${p.quantidade}</td>
                    <td class="col-preco" data-label="Preço:">${formatarMoeda(p.custo)}</td>
                </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    container.innerHTML = html;
}

// Aplicar filtros
function aplicarFiltros() {
    const buscarProduto = document.getElementById("buscarProduto");
    const filtroCategoria = document.getElementById("filtroCategoria");
    const filtroEstoque = document.getElementById("filtroEstoque");
    
    if (!buscarProduto || !filtroCategoria || !filtroEstoque) return;
    
    const texto = buscarProduto.value.toLowerCase();
    const categoria = filtroCategoria.value;
    const estoque = filtroEstoque.value;

    let filtrados = produtos.filter(p =>
        p.nome.toLowerCase().includes(texto)
    );

    if (categoria) {
        filtrados = filtrados.filter(p => p.categoria === categoria);
    }

    if (estoque === "zero") {
        filtrados = filtrados.filter(p => p.quantidade === 0);
    }

    if (estoque === "normal") {
        filtrados = filtrados.filter(p => p.quantidade > 0);
    }

    renderTabelaProdutos(filtrados);
}

// Financeiro
function calcularFinanceiro() {
    let faturamento = 0;
    let custos = 0;

    // Calcular faturamento dos agendamentos
    agendamentos.forEach(ag => {
        if (ag.status === "confirmado" || ag.status === "concluido") {
            faturamento += ag.valorTotal;
        }
    });

    // Calcular custos do estoque (custo * quantidade de cada produto)
    produtos.forEach(produto => {
        custos += produto.custo * produto.quantidade;
    });

    const lucro = faturamento - custos;
    const margem = faturamento > 0 ? (lucro / faturamento) * 100 : 0;

    atualizarResumoFinanceiro(faturamento, custos, lucro, margem);
}

function atualizarResumoFinanceiro(faturamento, custos, lucro, margem) {
    const elements = {
        faturamentoBruto: document.getElementById("faturamentoBruto"),
        custosTotais: document.getElementById("custosTotais"),
        lucroLiquido: document.getElementById("lucroLiquido"),
        margemLucro: document.getElementById("margemLucro"),
        subLucroLiquido: document.getElementById("subLucroLiquido")
    };
    
    if (elements.faturamentoBruto) elements.faturamentoBruto.textContent = formatarMoeda(faturamento);
    if (elements.custosTotais) elements.custosTotais.textContent = formatarMoeda(custos);
    if (elements.lucroLiquido) elements.lucroLiquido.textContent = formatarMoeda(lucro);
    if (elements.margemLucro) elements.margemLucro.textContent = `${margem.toFixed(1)}%`;
    
    // Atualizar subtítulo do lucro líquido com margem
    if (elements.subLucroLiquido) {
        elements.subLucroLiquido.textContent = `Margem: ${margem.toFixed(1)}%`;
        elements.subLucroLiquido.style.color = margem >= 0 ? "#4caf50" : "#f44336";
    }

    // Aplicar cores aos valores
    if (elements.lucroLiquido) {
        elements.lucroLiquido.style.color = lucro >= 0 ? "#4caf50" : "#f44336";
    }
    if (elements.margemLucro) {
        elements.margemLucro.className = margem >= 0 ? "positivo" : "negativo";
    }
}

// Dashboard
function atualizarDashboard() {
    const hoje = new Date();
    const hojeStr = hoje.toISOString().split("T")[0];
    const mesAtual = hoje.getMonth();
    const anoAtual = hoje.getFullYear();
    
    // Data de 30 dias atrás
    const trintaDiasAtras = new Date(hoje);
    trintaDiasAtras.setDate(trintaDiasAtras.getDate() - 30);
    const trintaDiasAtrasStr = trintaDiasAtras.toISOString().split("T")[0];

    // Agendamentos hoje (apenas confirmados e concluídos)
    const agendamentosHojeEl = document.getElementById("agendamentosHoje");
    if (agendamentosHojeEl) {
        const agendamentosHoje = agendamentos.filter(a => 
            normalizarData(a.data) === hojeStr && 
            (a.status === "confirmado" || a.status === "concluido")
        ).length;
        agendamentosHojeEl.textContent = agendamentosHoje;
    }

    // Receita mensal (apenas agendamentos confirmados e concluídos do mês atual)
    const receitaMensalEl = document.getElementById("receitaMensal");
    if (receitaMensalEl) {
        const receitaMensal = agendamentos
            .filter(a => {
                if (a.status !== "confirmado" && a.status !== "concluido") return false;
                const dataNormalizada = normalizarData(a.data);
                const dataAgendamento = new Date(dataNormalizada + 'T00:00:00');
                return dataAgendamento.getMonth() === mesAtual && 
                       dataAgendamento.getFullYear() === anoAtual;
            })
            .reduce((s, a) => s + (Number(a.valorTotal) || 0), 0);
        receitaMensalEl.textContent = formatarMoeda(receitaMensal);
        
        // Atualizar subtítulo
        const subReceitaEl = document.getElementById("subReceitaMensal");
        if (subReceitaEl) {
            const totalAgendamentosMes = agendamentos.filter(a => {
                const dataNormalizada = normalizarData(a.data);
                const dataAgendamento = new Date(dataNormalizada + 'T00:00:00');
                return dataAgendamento.getMonth() === mesAtual && 
                       dataAgendamento.getFullYear() === anoAtual &&
                       (a.status === "confirmado" || a.status === "concluido");
            }).length;
            subReceitaEl.textContent = `${totalAgendamentosMes} agendamentos este mês`;
        }
    }

    // Clientes ativos (últimos 30 dias)
    const clientesAtivosEl = document.getElementById("clientesAtivos");
    if (clientesAtivosEl) {
        const clientesUltimos30Dias = agendamentos
            .filter(a => {
                const dataNormalizada = normalizarData(a.data);
                return dataNormalizada >= trintaDiasAtrasStr &&
                       (a.status === "confirmado" || a.status === "concluido");
            })
            .map(a => a.cliente || a.nome);
        
        const clientesUnicos = new Set(clientesUltimos30Dias);
        clientesAtivosEl.textContent = clientesUnicos.size;
    }
    
    // Atualizar subtítulo de agendamentos hoje
    const subAgendamentosEl = document.getElementById("subAgendamentosHoje");
    if (subAgendamentosEl) {
        const totalAgendamentosHoje = agendamentos.filter(a => normalizarData(a.data) === hojeStr).length;
        subAgendamentosEl.textContent = `${totalAgendamentosHoje} agendamentos no total`;
    }
    
    // Atualizar subtítulo de clientes
    const subClientesEl = document.getElementById("subClientesAtivos");
    if (subClientesEl) {
        subClientesEl.textContent = "Últimos 30 dias";
    }
    
    // Atualizar margem no subtítulo do lucro
    calcularFinanceiro(); // Isso atualiza a margem
}

// Estoque
function atualizarResumoEstoque() {
    const totalProdutosEl = document.getElementById("totalProdutos");
    if (totalProdutosEl) totalProdutosEl.textContent = produtos.length;

    let valorTotal = 0;
    let baixoEstoque = 0;

    produtos.forEach(p => {
        valorTotal += p.custo * p.quantidade;
        if (p.quantidade === 0) baixoEstoque++;
    });

    const valorTotalEstoqueEl = document.getElementById("valorTotalEstoque");
    if (valorTotalEstoqueEl) valorTotalEstoqueEl.textContent = formatarMoeda(valorTotal);

    const baixoEstoqueEl = document.getElementById("baixoEstoque");
    if (baixoEstoqueEl) baixoEstoqueEl.textContent = baixoEstoque;

    renderAlertasEstoque();
}

function preencherSelectProdutos() {
    // Função mantida caso seja necessária no futuro
}

// Marcar produto como acabado (diminui 1 unidade do estoque)
window.marcarProdutoAcabado = async function (produtoId) {
    const produto = produtos.find(p => p.id === produtoId);
    
    if (!produto) {
        alert("Produto não encontrado");
        return;
    }

    if (produto.quantidade <= 0) {
        alert("Produto já está sem estoque");
        return;
    }

    produto.quantidade -= 1;
    
    // Atualizar no Firestore
    try {
        await saveProduto(produto);
    } catch (erro) {
        console.error("Erro ao salvar produto:", erro);
        alert("Erro ao atualizar produto");
        return;
    }
    
    // Atualizar resumo de estoque
    atualizarResumoEstoque();
    
    // Atualizar cálculo financeiro (gastos de estoque mudaram)
    calcularFinanceiro();
    
    // Re-renderizar a tabela (manter filtros se estiverem ativos)
    aplicarFiltros();
};

function renderAlertasEstoque() {
    const alerta = document.getElementById("alertaEstoque");
    if (!alerta) return;
    
    alerta.innerHTML = "";

    const semEstoque = produtos.filter(p => p.quantidade === 0);

    if (semEstoque.length === 0) {
        alerta.innerHTML = "<p>✅ Estoque normal</p>";
        return;
    }

    semEstoque.forEach(p => {
        alerta.innerHTML += `<p>⚠️ ${p.nome} (Sem estoque)</p>`;
    });
}

// Salvar produto
const btnSalvarProduto = document.getElementById("btnSalvarProduto");
if (btnSalvarProduto) {
    btnSalvarProduto.addEventListener("click", async () => {
        const produtoNome = document.getElementById("produtoNome");
        const produtoCategoria = document.getElementById("produtoCategoria");
        const produtoCusto = document.getElementById("produtoCusto");
        const produtoQuantidade = document.getElementById("produtoQuantidade");
        const produtoDescricao = document.getElementById("produtoDescricao");

        if (!produtoNome || !produtoCategoria) return;

        const nome = produtoNome.value.trim();
        const categoria = produtoCategoria.value;
        const custo = Number(produtoCusto?.value) || 0;
        const quantidade = Number(produtoQuantidade?.value) || 0;
        const descricao = produtoDescricao?.value || "";

        if (!nome || !categoria) {
            alert("Preencha os campos obrigatórios");
            return;
        }

        const novoProduto = {
            nome,
            categoria,
            custo,
            quantidade,
            descricao,
            criadoEm: new Date().toISOString()
        };

        try {
            const produtoId = await saveProduto(novoProduto);
            novoProduto.id = produtoId;
            produtos.push(novoProduto);
            await carregarProdutos();
            
            // Limpar formulário
            produtoNome.value = "";
            if (produtoCategoria) produtoCategoria.value = "";
            if (produtoCusto) produtoCusto.value = "";
            if (produtoQuantidade) produtoQuantidade.value = "";
            if (produtoDescricao) produtoDescricao.value = "";

            alert("✅ Produto cadastrado!");
        } catch (erro) {
            console.error("Erro ao salvar produto:", erro);
            alert("❌ Erro ao cadastrar produto");
        }
    });
}

// Popup Financeiro
window.abrirPopupFinanceiro = () => {
    const popup = document.getElementById("popupFinanceiro");
    if (popup) {
        popup.style.display = "flex";
        calcularFinanceiroPopup();
    }
};

window.fecharPopup = () => {
    const popup = document.getElementById("popupFinanceiro");
    if (popup) popup.style.display = "none";
};

function calcularFinanceiroPopup() {
    let faturamento = 0;
    let custos = 0;

    // Calcular apenas agendamentos confirmados e concluídos
    agendamentos.forEach(ag => {
        if (ag.status === "confirmado" || ag.status === "concluido") {
            faturamento += Number(ag.valorTotal) || 0;
            custos += Number(ag.valorProdutos) || 0;
        }
    });

    const lucro = faturamento - custos;
    const margem = faturamento > 0 ? (lucro / faturamento) * 100 : 0;
    
    const popupFaturamento = document.getElementById("popupFaturamento");
    const popupCustos = document.getElementById("popupCustos");
    const popupLucroLiquido = document.getElementById("popupLucroLiquido");
    const popupMargem = document.getElementById("popupMargem");
    
    if (popupFaturamento) popupFaturamento.textContent = formatarMoeda(faturamento);
    if (popupCustos) popupCustos.textContent = formatarMoeda(custos);
    if (popupLucroLiquido) popupLucroLiquido.textContent = formatarMoeda(lucro);
    if (popupMargem) {
        popupMargem.textContent = `${margem.toFixed(1)}%`;
        popupMargem.className = margem >= 0 ? "positivo" : "negativo";
    }
}

// ===== CLIENTES COM PLANOS =====

// Carregar e exibir clientes com planos
async function carregarClientesComPlanos() {
    try {
        const usuarios = await getUsuarios();
        const clientesComPlanos = usuarios.filter(u => u.pacotes && u.pacotes.length > 0);
        
        renderListaClientes(clientesComPlanos);
    } catch (erro) {
        console.error("Erro ao carregar clientes com planos:", erro);
        const container = document.getElementById("listaClientes");
        if (container) {
            container.innerHTML = '<p style="color: #aaa; text-align: center; padding: 20px;">Erro ao carregar clientes</p>';
        }
    }
}

// Renderizar lista de clientes com planos
function renderListaClientes(clientes) {
    const container = document.getElementById("listaClientes");
    if (!container) return;
    
    // Atualizar contadores
    const totalClientesEl = document.getElementById("totalClientesPlanos");
    const totalSessoesEl = document.getElementById("totalSessoesAtivas");
    
    let totalSessoesAtivas = 0;
    clientes.forEach(cliente => {
        if (cliente.pacotes) {
            cliente.pacotes.forEach(pacote => {
                if (pacote.ativo) {
                    totalSessoesAtivas += pacote.sessoesRestantes;
                }
            });
        }
    });
    
    if (totalClientesEl) totalClientesEl.textContent = `${clientes.length} clientes`;
    if (totalSessoesEl) totalSessoesEl.textContent = `${totalSessoesAtivas} sessões ativas`;
    
    if (clientes.length === 0) {
        container.innerHTML = '<p style="color: #aaa; text-align: center; padding: 20px;">Nenhum cliente com plano encontrado</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="clientes-header">
            <div>Cliente</div>
            <div>Contato</div>
            <div>Pacotes</div>
            <div>Sessões Restantes</div>
            <div>Status</div>
            <div>Ações</div>
        </div>
    `;
    
    clientes.forEach(cliente => {
        const pacotesAtivos = cliente.pacotes.filter(p => p.ativo && p.sessoesRestantes > 0);
        const pacotesEsgotados = cliente.pacotes.filter(p => !p.ativo || p.sessoesRestantes === 0);
        
        let totalSessoesRestantes = 0;
        let infoPacotes = '';
        
        if (pacotesAtivos.length > 0) {
            pacotesAtivos.forEach(pacote => {
                totalSessoesRestantes += pacote.sessoesRestantes;
                const porcentagem = ((pacote.sessoesRestantes / pacote.sessoesTotais) * 100).toFixed(0);
                infoPacotes += `
                    <div class="pacote-info-item">
                        <strong>${pacote.nome}</strong>
                        <span class="pacote-sessoes">${pacote.sessoesRestantes}/${pacote.sessoesTotais} sessões (${porcentagem}%)</span>
                    </div>
                `;
            });
        }
        
        if (pacotesEsgotados.length > 0) {
            infoPacotes += `<div class="pacote-info-item esgotado"><small>${pacotesEsgotados.length} pacote(s) esgotado(s)</small></div>`;
        }
        
        const statusClasse = totalSessoesRestantes > 0 ? 'cliente-ativo' : 'cliente-inativo';
        const statusTexto = totalSessoesRestantes > 0 
            ? `<span class="status-badge status-ok">✅ Ativo (${totalSessoesRestantes} sessões)</span>`
            : '<span class="status-badge status-cancelado">❌ Sem sessões</span>';
        
        // Preparar botões de ações para cada pacote ativo
        let botoesAcoes = '';
        if (pacotesAtivos.length > 0) {
            pacotesAtivos.forEach(pacote => {
                botoesAcoes += `
                    <button 
                        onclick="descontarSessaoCliente('${cliente.telefone}', '${pacote.id}')" 
                        class="btn-descontar-sessao"
                        title="Descontar 1 sessão do ${pacote.nome}">
                        ➖ ${pacote.nome} (${pacote.sessoesRestantes} restantes)
                    </button>
                `;
            });
        } else {
            botoesAcoes = '<span style="color: #aaa; font-size: 0.85rem;">Sem pacotes ativos</span>';
        }
        
        container.innerHTML += `
            <div class="cliente-linha">
                <div>
                    <strong>${cliente.nome}</strong>
                    ${cliente.cpf ? `<div class="cliente-cpf">CPF: ${cliente.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}</div>` : ''}
                </div>
                <div>
                    ${cliente.telefone ? cliente.telefone.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3') : 'Não informado'}
                </div>
                <div class="cliente-pacotes">
                    ${infoPacotes || '<span style="color: #aaa;">Nenhum pacote ativo</span>'}
                </div>
                <div class="cliente-sessoes">
                    <strong style="color: #4caf50; font-size: 1.2rem;">${totalSessoesRestantes}</strong>
                    <span style="color: #aaa; font-size: 0.9rem;">sessões disponíveis</span>
                </div>
                <div>
                    ${statusTexto}
                </div>
                <div class="cliente-acoes">
                    ${botoesAcoes}
                </div>
            </div>
        `;
    });
}

// Função para descontar sessão (chamada pelo botão)
window.descontarSessaoCliente = async function(telefone, pacoteId) {
    if (!confirm(`Deseja descontar 1 sessão deste pacote?\n\nEsta ação não pode ser desfeita.`)) {
        return;
    }
    
    try {
        const resultado = await descontarSessaoManual(telefone, pacoteId);
        
        if (resultado.sucesso) {
            alert(`✅ Sessão descontada com sucesso!\n\nRestam ${resultado.pacote.sessoesRestantes} sessões.`);
            await carregarClientesComPlanos();
        } else {
            alert(`❌ ${resultado.erro}`);
        }
    } catch (erro) {
        console.error("Erro ao descontar sessão:", erro);
        alert("❌ Erro ao descontar sessão");
    }
};

// Inicialização
document.addEventListener("DOMContentLoaded", async () => {
    await carregarAgendamentos();
    await carregarProdutos();
    await carregarClientesComPlanos();

    const buscarProduto = document.getElementById("buscarProduto");
    const filtroCategoria = document.getElementById("filtroCategoria");
    const filtroEstoque = document.getElementById("filtroEstoque");
    const filtroMes = document.getElementById("filtroMes");

    if (buscarProduto) buscarProduto.addEventListener("input", aplicarFiltros);
    if (filtroCategoria) filtroCategoria.addEventListener("change", aplicarFiltros);
    if (filtroEstoque) filtroEstoque.addEventListener("change", aplicarFiltros);
    if (filtroMes) filtroMes.addEventListener("change", aplicarFiltroMesAgendamentos);
    
    // Atualizar dashboard periodicamente (a cada 30 segundos)
    setInterval(() => {
        atualizarDashboard();
        calcularFinanceiro();
    }, 30000);
});
