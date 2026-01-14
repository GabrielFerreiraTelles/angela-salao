// auth.js - Sistema de autenticação de clientes (usando Firestore)
import { getUsuarioByTelefone, getUsuarioByCpf, saveUsuario, getSessao, saveSessao, deleteSessao } from "./firestore.js";

// Definir preços dos pacotes
export const PRECOS_PACOTES = {
    essencial: 2376.00,
    completo: 2590.00,
    premium: 2790.00,
    cronograma_essencia: 590.00,
    cronograma_equilibrio: 690.00,
    cronograma_imersao: 890.00
};

// Estrutura dos pacotes
export const ESTRUTURA_PACOTES = {
    essencial: {
        nome: 'Pacote Essencial',
        sessoes: 12,
        valor: 2376.00,
        descricao: '12 sessões de terapia capilar com tratamento por etapas',
        fitoterapicos: false
    },
    completo: {
        nome: 'Pacote Completo',
        sessoes: 12,
        valor: 2590.00,
        descricao: '12 sessões + Kit fitoterápico Grandha incluso',
        fitoterapicos: true
    },
    premium: {
        nome: 'Pacote Premium',
        sessoes: 12,
        valor: 2790.00,
        descricao: '12 sessões + Kit Grandha + Acompanhamento personalizado',
        fitoterapicos: true
    },
    cronograma_essencia: {
        nome: 'Cronograma Terapêutico Essência',
        sessoes: 5,
        valor: 590.00,
        descricao: '4 sessões de tratamento capilar + 1 sessão final com massagem craniana + blend de óleos',
        fitoterapicos: false
    },
    cronograma_equilibrio: {
        nome: 'Cronograma Terapêutico Equilíbrio',
        sessoes: 5,
        valor: 690.00,
        descricao: '4 sessões de tratamento capilar + 1 sessão final com escalda-pés + massagem craniana + Ativos Grandha',
        fitoterapicos: true
    },
    cronograma_imersao: {
        nome: 'Cronograma Terapêutico Imersão',
        sessoes: 5,
        valor: 890.00,
        descricao: '4 sessões de tratamento capilar + 1 sessão Spa Color (coloração terapêutica) + escalda-pés',
        fitoterapicos: false
    }
};

// Obter usuário logado
export async function getUsuarioLogado() {
    try {
        const sessaoData = await getSessao();
        if (!sessaoData || !sessaoData.identificador) return null;
        
        // Buscar por telefone (identificador padrão)
        const usuario = await getUsuarioByTelefone(sessaoData.identificador);
        return usuario;
    } catch (erro) {
        console.error("Erro ao obter usuário logado:", erro);
        return null;
    }
}

// Fazer login (aceita telefone ou CPF)
export async function fazerLogin(identificador, senha) {
    try {
        // Buscar por telefone ou CPF
        let usuario = await getUsuarioByTelefone(identificador);
        if (!usuario) {
            usuario = await getUsuarioByCpf(identificador);
        }
        
        if (usuario && usuario.senha === senha) {
            // Criar sessão usando o identificador (telefone ou CPF)
            const sessao = {
                identificador: usuario.telefone, // Usar telefone como identificador padrão
                loginEm: new Date().toISOString()
            };
            await saveSessao(sessao);
            return { sucesso: true, usuario };
        } else {
            return { sucesso: false, erro: 'Telefone/CPF ou senha incorretos' };
        }
    } catch (erro) {
        console.error("Erro ao fazer login:", erro);
        return { sucesso: false, erro: 'Erro ao fazer login' };
    }
}

// Fazer logout
export async function fazerLogout() {
    try {
        await deleteSessao();
    } catch (erro) {
        console.error("Erro ao fazer logout:", erro);
    }
}

// Cadastrar novo usuário
export async function cadastrarUsuario(nome, telefone, cpf, dataNascimento, senha) {
    try {
        // Limpar CPF (remover pontos e traços)
        const cpfLimpo = cpf.replace(/[.\-]/g, '');
        // Limpar telefone (remover parênteses, espaços, traços)
        const telefoneLimpo = telefone.replace(/[()\s\-]/g, '');
        
        // Verificar se telefone já existe
        const usuarioTelefone = await getUsuarioByTelefone(telefoneLimpo);
        if (usuarioTelefone) {
            return { sucesso: false, erro: 'Este telefone já está cadastrado' };
        }
        
        // Verificar se CPF já existe
        const usuarioCpf = await getUsuarioByCpf(cpfLimpo);
        if (usuarioCpf) {
            return { sucesso: false, erro: 'Este CPF já está cadastrado' };
        }
        
        const novoUsuario = {
            nome,
            telefone: telefoneLimpo, // Armazenar sem formatação
            cpf: cpfLimpo, // Armazenar sem formatação
            dataNascimento,
            senha, // Em produção, senha deve ser hasheada
            pacotes: []
        };
        
        const usuarioId = await saveUsuario(novoUsuario);
        novoUsuario.id = usuarioId;
        
        // Fazer login automaticamente após cadastro
        await fazerLogin(telefoneLimpo, senha);
        
        return { sucesso: true, usuario: novoUsuario };
    } catch (erro) {
        console.error("Erro ao cadastrar usuário:", erro);
        return { sucesso: false, erro: 'Erro ao cadastrar usuário' };
    }
}

// Verificar se está logado
export async function estaLogado() {
    const usuario = await getUsuarioLogado();
    return usuario !== null;
}
