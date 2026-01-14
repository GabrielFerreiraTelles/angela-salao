import { configAgendamento } from './config.js';
import { getDiasBloqueados as getDiasBloqueadosFirestore, saveDiaBloqueado as saveDiaBloqueadoFirestore, deleteDiaBloqueado as deleteDiaBloqueadoFirestore } from './firestore.js';

let calendarioDias, mesAtualEl, diaSelecionadoTitulo, btnBloquearDia, btnDesbloquearDia, horariosLista;
let dataSelecionada = null;
let diasBloqueados = new Set();
let dataAtual = new Date();

// --- Carregar dias bloqueados do Firestore ---
async function carregarDiasBloqueados() {
    diasBloqueados.clear();
    try {
        const dias = await getDiasBloqueadosFirestore();
        dias.forEach(dia => diasBloqueados.add(dia));
    } catch (erro) {
        console.error("Erro ao carregar dias bloqueados:", erro);
    }
}

// --- Salvar dias bloqueados no Firestore ---
async function salvarDiasBloqueados() {
    try {
        // Salvar cada dia bloqueado
        const diasArray = Array.from(diasBloqueados);
        for (const dia of diasArray) {
            await saveDiaBloqueadoFirestore(dia, []);
        }
    } catch (erro) {
        console.error("Erro ao salvar dias bloqueados:", erro);
    }
}

// --- Renderizar horários do dia selecionado ---
function renderizarHorarios(data) {
    if (!horariosLista) return;
    
    horariosLista.innerHTML = '<div class="empty-horarios"><span>📅</span><p>Carregando horários...</p></div>';
    
    // Aqui você pode adicionar lógica para carregar horários bloqueados específicos se necessário
    // Por enquanto, apenas mostra que o dia foi selecionado
    setTimeout(() => {
        horariosLista.innerHTML = `
            <div class="empty-horarios">
                <span>✅</span>
                <p>Dia selecionado: ${data}</p>
                <p style="font-size: 0.85rem; margin-top: 10px; color: #888;">
                    Use os botões abaixo para bloquear ou desbloquear este dia
                </p>
            </div>
        `;
    }, 300);
}

// --- Renderizar calendário ---
function renderizarCalendario() {
    if (!calendarioDias || !mesAtualEl) return;
    
    calendarioDias.innerHTML = '';
    const ano = dataAtual.getFullYear();
    const mes = dataAtual.getMonth(); 
    const primeiroDia = new Date(ano, mes, 1).getDay();
    const ultimoDia = new Date(ano, mes + 1, 0).getDate();

    mesAtualEl.textContent = `${configAgendamento.mesesPtBr[String(mes + 1).padStart(2,'0')]} ${ano}`;

    // espaços vazios
    for(let i=0; i<primeiroDia; i++){
        const span = document.createElement('div');
        span.classList.add('dia-vazio');
        calendarioDias.appendChild(span);
    }

    // dias do mês
    for(let dia=1; dia<=ultimoDia; dia++){
        const div = document.createElement('div');
        div.textContent = dia;
        div.classList.add('dia-calendario');

        const dataFormatada = `${ano}-${String(mes+1).padStart(2,'0')}-${String(dia).padStart(2,'0')}`;
        if(diasBloqueados.has(dataFormatada)) div.classList.add('bloqueado');

        div.addEventListener('click', () => selecionarDia(dataFormatada, dia));
        calendarioDias.appendChild(div);
    }
}

// --- Selecionar dia ---
function selecionarDia(data, dia){
    dataSelecionada = data;
    if (diaSelecionadoTitulo) {
        diaSelecionadoTitulo.textContent = `Dia Selecionado: ${dia}/${data.split('-')[1]}/${data.split('-')[0]}`;
    }

    if (btnBloquearDia) {
        btnBloquearDia.disabled = diasBloqueados.has(data);
    }
    if (btnDesbloquearDia) {
        btnDesbloquearDia.disabled = !diasBloqueados.has(data);
    }
    
    // Renderizar horários do dia selecionado
    renderizarHorarios(data);
}

// --- Atualizar calendário ---
async function atualizarCalendario(){
    await carregarDiasBloqueados();
    renderizarCalendario();
    if (dataSelecionada) {
        const dia = parseInt(dataSelecionada.split('-')[2]);
        selecionarDia(dataSelecionada, dia);
    }
}

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    calendarioDias = document.getElementById('calendarioDias');
    mesAtualEl = document.getElementById('mesAtual');
    diaSelecionadoTitulo = document.getElementById('diaSelecionadoTitulo');
    btnBloquearDia = document.getElementById('btnBloquearDia');
    btnDesbloquearDia = document.getElementById('btnDesbloquearDia');
    horariosLista = document.getElementById('horariosLista');
    
    if (!calendarioDias || !mesAtualEl) {
        console.warn('Elementos do calendário não encontrados');
        return;
    }
    
    // --- Bloquear dia ---
    if (btnBloquearDia) {
        btnBloquearDia.addEventListener('click', () => {
            if(!dataSelecionada) return;
            diasBloqueados.add(dataSelecionada);
            salvarDiasBloqueados();
            atualizarCalendario();
        });
    }

    // --- Desbloquear dia ---
    if (btnDesbloquearDia) {
        btnDesbloquearDia.addEventListener('click', () => {
            if(!dataSelecionada) return;
            diasBloqueados.delete(dataSelecionada);
            salvarDiasBloqueados();
            atualizarCalendario();
        });
    }

    // --- Navegação de meses ---
    const prevMonth = document.getElementById('prevMonth');
    const nextMonth = document.getElementById('nextMonth');

    if (prevMonth) {
        prevMonth.addEventListener('click', () => {
            dataAtual.setMonth(dataAtual.getMonth()-1);
            renderizarCalendario();
        });
    }

    if (nextMonth) {
        nextMonth.addEventListener('click', () => {
            dataAtual.setMonth(dataAtual.getMonth()+1);
            renderizarCalendario();
        });
    }
    
    // Inicializar
    (async () => {
        await carregarDiasBloqueados();
        renderizarCalendario();
    })();
});
