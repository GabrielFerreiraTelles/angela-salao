// config-horarios.js - Gerenciamento de configurações de horários de atendimento (usando Firestore)
import { getConfigHorarios, saveConfigHorarios as salvarConfigFirestore } from "./firestore.js";

// Lista de serviços disponíveis
export const SERVICOS_DISPONIVEIS = [
    // Serviços avulsos
    { id: 'corte-tratamento', nome: 'Corte + Tratamento Capilar', valor: 99, tipo: 'servico' },
    { id: 'escova-corte-tratamento', nome: 'Escova + Corte + Tratamento Capilar', valor: 99, tipo: 'servico' },
    { id: 'coloracao-hidratacao', nome: 'Coloração Normal com Hidratação', valor: 99, tipo: 'servico' },
    { id: 'corte', nome: 'Corte', valor: 65, tipo: 'servico' },
    { id: 'escova-curto', nome: 'Escova Curto (P)', valor: 45, tipo: 'servico' },
    { id: 'escova-medio', nome: 'Escova Médio (M - ombro)', valor: 55, tipo: 'servico' },
    { id: 'escova-grande', nome: 'Escova Grande (G - abaixo ombro)', valor: 65, tipo: 'servico' },
    { id: 'escova-extra-grande', nome: 'Escova Extra Grande (abaixo dos ombros)', valor: 80, tipo: 'servico' },
    { id: 'spa-color-terapeutico-essencial', nome: 'Spa Color Terapêutico Essencial', valor: 90, tipo: 'servico' },
    { id: 'cronograma-reposicao-lipidica-nutritiva', nome: '1 sessão cronograma terapêutica reposição lipídica nutritiva', valor: 118, tipo: 'servico' },
    { id: 'cronograma-reconstrucao-proteinas', nome: '1 sessão cronograma terapêutica reconstrução de proteínas', valor: 138, tipo: 'servico' },
    { id: 'cronograma-reposicao-hidratacao', nome: '1 sessão cronograma terapêutica reposição e hidratação', valor: 118, tipo: 'servico' },
    { id: 'cronograma-sob-avaliacao', nome: '1 sessão cronograma terapêutica sob avaliação', valor: 178, tipo: 'servico' },
    { id: 'terapia-capilar-detox-capilar', nome: 'Terapia capilar detox capilar', valor: 120, tipo: 'servico' },
    { id: 'massagem-craniana-capilar', nome: 'Massagem craniana capilar', valor: 150, tipo: 'servico' },
    { id: 'avaliacao-capilar-anamnese', nome: 'Avaliação Capilar e anamnese', valor: 90, tipo: 'servico' },
    { id: 'consultoria-protocolos-casa', nome: 'Consultoria para ensinar cuidar do cabelos levando um protocolos pra casa', valor: 200, tipo: 'servico' },
    // Planos/Pacotes
    { id: 'pacote-essencial', nome: 'Pacote Essencial (12 sessões)', valor: 2376, tipo: 'pacote' },
    { id: 'pacote-completo', nome: 'Pacote Completo (12 sessões)', valor: 2590, tipo: 'pacote' },
    { id: 'pacote-premium', nome: 'Pacote Premium (12 sessões)', valor: 2790, tipo: 'pacote' },
    { id: 'cronograma-essencia', nome: 'Cronograma Terapêutico Essência (5 sessões)', valor: 590, tipo: 'pacote' },
    { id: 'cronograma-equilibrio', nome: 'Cronograma Terapêutico Equilíbrio (5 sessões)', valor: 690, tipo: 'pacote' },
    { id: 'cronograma-imersao', nome: 'Cronograma Terapêutico Imersão (5 sessões)', valor: 890, tipo: 'pacote' }
];

// Configuração padrão
const configPadrao = {
    segunda: { 
        ativo: false, 
        inicio: '08:00', 
        fim: '18:00', 
        duracao: 60,
        almocoInicio: '12:00',
        almocoDuracao: 60,
        servicosDisponiveis: SERVICOS_DISPONIVEIS.map(s => s.id) // Todos os serviços por padrão
    },
    terca: { 
        ativo: false, 
        inicio: '08:00', 
        fim: '18:00', 
        duracao: 60,
        almocoInicio: '12:00',
        almocoDuracao: 60,
        servicosDisponiveis: SERVICOS_DISPONIVEIS.map(s => s.id)
    },
    quarta: { 
        ativo: false, 
        inicio: '08:00', 
        fim: '18:00', 
        duracao: 60,
        almocoInicio: '12:00',
        almocoDuracao: 60,
        servicosDisponiveis: SERVICOS_DISPONIVEIS.map(s => s.id)
    },
    quinta: { 
        ativo: false, 
        inicio: '08:00', 
        fim: '18:00', 
        duracao: 60,
        almocoInicio: '12:00',
        almocoDuracao: 60,
        servicosDisponiveis: SERVICOS_DISPONIVEIS.map(s => s.id)
    },
    sexta: { 
        ativo: false, 
        inicio: '08:00', 
        fim: '18:00', 
        duracao: 60,
        almocoInicio: '12:00',
        almocoDuracao: 60,
        servicosDisponiveis: SERVICOS_DISPONIVEIS.map(s => s.id)
    },
    sabado: { 
        ativo: false, 
        inicio: '08:00', 
        fim: '18:00', 
        duracao: 60,
        almocoInicio: '12:00',
        almocoDuracao: 60,
        servicosDisponiveis: SERVICOS_DISPONIVEIS.map(s => s.id)
    },
    domingo: { 
        ativo: false, 
        inicio: '08:00', 
        fim: '18:00', 
        duracao: 60,
        almocoInicio: '12:00',
        almocoDuracao: 60,
        servicosDisponiveis: SERVICOS_DISPONIVEIS.map(s => s.id)
    }
};

// Carregar configurações do Firestore
export async function carregarConfigHorarios() {
    try {
        const config = await getConfigHorarios();
        if (config) {
            return config;
        } else {
            // Criar configuração padrão se não existir
            await salvarConfigHorarios(configPadrao);
            return configPadrao;
        }
    } catch (erro) {
        console.error("Erro ao carregar configurações:", erro);
        return configPadrao;
    }
}

// Salvar configurações no Firestore
export async function salvarConfigHorarios(config) {
    try {
        await salvarConfigFirestore(config);
        return true;
    } catch (erro) {
        console.error("Erro ao salvar configurações:", erro);
        return false;
    }
}

// Gerar lista de horários disponíveis para um dia específico
export function gerarHorariosDisponiveis(configDia, duracao = null) {
    if (!configDia || !configDia.ativo) {
        return [];
    }
    
    const duracaoMinutos = duracao || configDia.duracao || 60;
    const horarios = [];
    
    // Converter horários para minutos do dia
    const [horaInicio, minInicio] = configDia.inicio.split(':').map(Number);
    const [horaFim, minFim] = configDia.fim.split(':').map(Number);
    
    const inicioMinutos = horaInicio * 60 + minInicio;
    const fimMinutos = horaFim * 60 + minFim;
    
    // Configuração de almoço
    const almocoInicio = configDia.almocoInicio || '12:00';
    const almocoDuracao = configDia.almocoDuracao || 60;
    const [almocoHora, almocoMin] = almocoInicio.split(':').map(Number);
    const almocoInicioMinutos = almocoHora * 60 + almocoMin;
    const almocoFimMinutos = almocoInicioMinutos + almocoDuracao;
    
    // Gerar horários com intervalo de duracaoMinutos, excluindo horário de almoço
    for (let minutos = inicioMinutos; minutos < fimMinutos; minutos += duracaoMinutos) {
        // Verificar se o horário está dentro do período de almoço
        const horarioFimMinutos = minutos + duracaoMinutos;
        if (minutos < almocoFimMinutos && horarioFimMinutos > almocoInicioMinutos) {
            continue; // Pular horários que se sobrepõem ao almoço
        }
        
        const horas = Math.floor(minutos / 60);
        const mins = minutos % 60;
        const horario = `${String(horas).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
        horarios.push(horario);
    }
    
    return horarios;
}

// Verificar se um horário está dentro do período de atendimento
export function isHorarioValido(configDia, horario) {
    if (!configDia || !configDia.ativo) {
        return false;
    }
    
    const [hora, min] = horario.split(':').map(Number);
    const horarioMinutos = hora * 60 + min;
    
    const [horaInicio, minInicio] = configDia.inicio.split(':').map(Number);
    const [horaFim, minFim] = configDia.fim.split(':').map(Number);
    
    const inicioMinutos = horaInicio * 60 + minInicio;
    const fimMinutos = horaFim * 60 + minFim;
    
    return horarioMinutos >= inicioMinutos && horarioMinutos < fimMinutos;
}

// Obter configuração padrão
export function getConfigPadrao() {
    return { ...configPadrao };
}
