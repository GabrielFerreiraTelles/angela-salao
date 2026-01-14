// admin-horarios.js - Interface de configuração de horários no admin
import { 
    carregarConfigHorarios, 
    salvarConfigHorarios, 
    getConfigPadrao,
    SERVICOS_DISPONIVEIS
} from './config-horarios.js';

const diasSemana = [
    { key: 'segunda', label: 'Segunda-feira' },
    { key: 'terca', label: 'Terça-feira' },
    { key: 'quarta', label: 'Quarta-feira' },
    { key: 'quinta', label: 'Quinta-feira' },
    { key: 'sexta', label: 'Sexta-feira' },
    { key: 'sabado', label: 'Sábado' },
    { key: 'domingo', label: 'Domingo' }
];

let configAtual = {};

// Inicializar interface
async function inicializarInterface() {
    configAtual = await carregarConfigHorarios();
    renderizarDias();
}

// Renderizar configurações por dia
function renderizarDias() {
    const container = document.querySelector('.config-dias-grid');
    if (!container) return;
    
    container.innerHTML = '';
    
    diasSemana.forEach(dia => {
        const config = configAtual[dia.key] || { 
            ativo: false, 
            inicio: '08:00', 
            fim: '18:00', 
            duracao: 60,
            almocoInicio: '12:00',
            almocoDuracao: 60,
            servicosDisponiveis: SERVICOS_DISPONIVEIS.map(s => s.id)
        };
        
        // Garantir que servicosDisponiveis existe e é um array
        const servicosSelecionados = config.servicosDisponiveis || SERVICOS_DISPONIVEIS.map(s => s.id);
        
        const diaCard = document.createElement('div');
        diaCard.className = 'config-dia-card';
        diaCard.innerHTML = `
            <div class="dia-header">
                <label class="switch">
                    <input type="checkbox" id="ativo_${dia.key}" ${config.ativo ? 'checked' : ''}>
                    <span class="slider"></span>
                </label>
                <h3>${dia.label}</h3>
            </div>
            <div class="dia-config ${config.ativo ? '' : 'disabled'}">
                <div class="config-row">
                    <div class="config-group">
                        <label for="inicio_${dia.key}">Horário Inicial:</label>
                        <input type="time" id="inicio_${dia.key}" value="${config.inicio || '08:00'}" ${!config.ativo ? 'disabled' : ''}>
                    </div>
                    <div class="config-group">
                        <label for="fim_${dia.key}">Horário Final:</label>
                        <input type="time" id="fim_${dia.key}" value="${config.fim || '18:00'}" ${!config.ativo ? 'disabled' : ''}>
                    </div>
                    <div class="config-group">
                        <label for="duracao_${dia.key}">Duração (minutos):</label>
                        <input type="number" id="duracao_${dia.key}" value="${config.duracao || 60}" min="15" step="15" ${!config.ativo ? 'disabled' : ''}>
                    </div>
                </div>
                <div class="config-row">
                    <div class="config-group">
                        <label for="almocoInicio_${dia.key}">Horário de Almoço:</label>
                        <input type="time" id="almocoInicio_${dia.key}" value="${config.almocoInicio || '12:00'}" ${!config.ativo ? 'disabled' : ''}>
                    </div>
                    <div class="config-group">
                        <label for="almocoDuracao_${dia.key}">Duração do Almoço (minutos):</label>
                        <input type="number" id="almocoDuracao_${dia.key}" value="${config.almocoDuracao || 60}" min="15" step="15" ${!config.ativo ? 'disabled' : ''}>
                    </div>
                </div>
                <div class="config-group servicos-group">
                    <label>Serviços e Planos Disponíveis neste dia:</label>
                    <div class="servicos-checkboxes" id="servicos_${dia.key}">
                        ${SERVICOS_DISPONIVEIS.filter(s => s.tipo === 'servico').map(servico => `
                            <label class="servico-checkbox-label">
                                <input type="checkbox" 
                                       class="servico-checkbox" 
                                       data-servico-id="${servico.id}"
                                       ${servicosSelecionados.includes(servico.id) ? 'checked' : ''}
                                       ${!config.ativo ? 'disabled' : ''}>
                                <span>${servico.nome} - R$ ${servico.valor.toFixed(2)}</span>
                            </label>
                        `).join('')}
                        <div class="servicos-divider"></div>
                        <div class="servicos-section-title">💎 Planos/Pacotes:</div>
                        ${SERVICOS_DISPONIVEIS.filter(s => s.tipo === 'pacote').map(servico => `
                            <label class="servico-checkbox-label">
                                <input type="checkbox" 
                                       class="servico-checkbox" 
                                       data-servico-id="${servico.id}"
                                       ${servicosSelecionados.includes(servico.id) ? 'checked' : ''}
                                       ${!config.ativo ? 'disabled' : ''}>
                                <span>${servico.nome} - R$ ${servico.valor.toFixed(2)}</span>
                            </label>
                        `).join('')}
                    </div>
                </div>
            </div>
        `;
        
        container.appendChild(diaCard);
        
        // Adicionar listener para ativar/desativar dia
        const checkbox = diaCard.querySelector(`#ativo_${dia.key}`);
        const configDiv = diaCard.querySelector('.dia-config');
        const inputs = diaCard.querySelectorAll('input[type="time"], input[type="number"], input[type="checkbox"]');
        
        checkbox.addEventListener('change', () => {
            const ativo = checkbox.checked;
            configDiv.classList.toggle('disabled', !ativo);
            inputs.forEach(input => {
                if (input !== checkbox) {
                    input.disabled = !ativo;
                }
            });
        });
    });
}

// Salvar configurações
async function salvarConfiguracoes() {
    const novaConfig = {};
    
    diasSemana.forEach(dia => {
        const ativoCheckbox = document.getElementById(`ativo_${dia.key}`);
        const inicioInput = document.getElementById(`inicio_${dia.key}`);
        const fimInput = document.getElementById(`fim_${dia.key}`);
        const duracaoInput = document.getElementById(`duracao_${dia.key}`);
        const almocoInicioInput = document.getElementById(`almocoInicio_${dia.key}`);
        const almocoDuracaoInput = document.getElementById(`almocoDuracao_${dia.key}`);
        const servicosCheckboxes = document.querySelectorAll(`#servicos_${dia.key} .servico-checkbox:checked`);
        
        if (ativoCheckbox && inicioInput && fimInput && duracaoInput) {
            // Coletar serviços selecionados
            const servicosSelecionados = Array.from(servicosCheckboxes).map(cb => cb.getAttribute('data-servico-id'));
            
            novaConfig[dia.key] = {
                ativo: ativoCheckbox.checked,
                inicio: inicioInput.value || '08:00',
                fim: fimInput.value || '18:00',
                duracao: parseInt(duracaoInput.value) || 60,
                almocoInicio: almocoInicioInput ? (almocoInicioInput.value || '12:00') : '12:00',
                almocoDuracao: almocoDuracaoInput ? (parseInt(almocoDuracaoInput.value) || 60) : 60,
                servicosDisponiveis: servicosSelecionados.length > 0 ? servicosSelecionados : SERVICOS_DISPONIVEIS.map(s => s.id)
            };
        }
    });
    
    const sucesso = await salvarConfigHorarios(novaConfig);
    if (sucesso) {
        configAtual = novaConfig;
        alert('✅ Configurações salvas com sucesso!');
    } else {
        alert('❌ Erro ao salvar configurações. Tente novamente.');
    }
}

// Restaurar configuração padrão
async function restaurarPadrao() {
    if (!confirm('Deseja restaurar as configurações padrão? Isso substituirá todas as configurações atuais.')) {
        return;
    }
    
    configAtual = getConfigPadrao();
    const sucesso = await salvarConfigHorarios(configAtual);
    
    if (sucesso) {
        renderizarDias();
        alert('✅ Configurações padrão restauradas!');
    } else {
        alert('❌ Erro ao restaurar configurações. Tente novamente.');
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    const btnSalvar = document.getElementById('btnSalvarHorarios');
    const btnRestaurar = document.getElementById('btnRestaurarPadrao');
    
    if (btnSalvar) {
        btnSalvar.addEventListener('click', salvarConfiguracoes);
    }
    
    if (btnRestaurar) {
        btnRestaurar.addEventListener('click', restaurarPadrao);
    }
    
    inicializarInterface();
});

