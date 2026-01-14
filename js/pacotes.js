// pacotes.js - Gerenciamento de pacotes de sessões (usando Firestore)
import { getUsuarioByTelefone, saveUsuario } from "./firestore.js";

// Obter pacotes ativos de um cliente (usa telefone como identificador)
export async function getPacotesAtivos(telefone) {
    try {
        const usuario = await getUsuarioByTelefone(telefone);
        
        if (!usuario || !usuario.pacotes) {
            return [];
        }
        
        return usuario.pacotes.filter(p => p.ativo && p.sessoesRestantes > 0);
    } catch (erro) {
        console.error("Erro ao obter pacotes ativos:", erro);
        return [];
    }
}

// Adicionar pacote a um cliente (usa telefone como identificador)
export async function adicionarPacote(telefone, tipoPacote, estruturaPacotes, precosPacotes) {
    try {
        const usuario = await getUsuarioByTelefone(telefone);
        
        if (!usuario) {
            return { sucesso: false, erro: 'Usuário não encontrado' };
        }
        
        const pacoteInfo = estruturaPacotes[tipoPacote];
        
        if (!pacoteInfo) {
            return { sucesso: false, erro: 'Tipo de pacote inválido' };
        }
        
        const novoPacote = {
            id: Date.now().toString(),
            tipo: tipoPacote,
            nome: pacoteInfo.nome,
            sessoesTotais: pacoteInfo.sessoes,
            sessoesUsadas: 0,
            sessoesRestantes: pacoteInfo.sessoes,
            valor: precosPacotes[tipoPacote],
            compradoEm: new Date().toISOString(),
            ativo: true,
            agendamentos: []
        };
        
        if (!usuario.pacotes) {
            usuario.pacotes = [];
        }
        
        usuario.pacotes.push(novoPacote);
        
        // Atualizar usuário no Firestore
        await saveUsuario(usuario);
        
        return { sucesso: true, pacote: novoPacote };
    } catch (erro) {
        console.error("Erro ao adicionar pacote:", erro);
        return { sucesso: false, erro: 'Erro ao adicionar pacote' };
    }
}

// Usar sessão de um pacote (chamado ao agendar) - usa telefone como identificador
export async function usarSessaoPacote(telefone, pacoteId, agendamentoId) {
    try {
        const usuario = await getUsuarioByTelefone(telefone);
        
        if (!usuario || !usuario.pacotes) {
            return { sucesso: false, erro: 'Pacote não encontrado' };
        }
        
        const pacote = usuario.pacotes.find(p => p.id === pacoteId);
        
        if (!pacote || !pacote.ativo) {
            return { sucesso: false, erro: 'Pacote não encontrado ou inativo' };
        }
        
        if (pacote.sessoesRestantes <= 0) {
            return { sucesso: false, erro: 'Pacote sem sessões disponíveis' };
        }
        
        // Descontar sessão
        pacote.sessoesUsadas += 1;
        pacote.sessoesRestantes -= 1;
        pacote.agendamentos.push(agendamentoId);
        
        // Se acabou as sessões, desativar pacote
        if (pacote.sessoesRestantes <= 0) {
            pacote.ativo = false;
        }
        
        // Atualizar usuário no Firestore
        await saveUsuario(usuario);
        
        return { sucesso: true, pacote };
    } catch (erro) {
        console.error("Erro ao usar sessão do pacote:", erro);
        return { sucesso: false, erro: 'Erro ao usar sessão' };
    }
}

// Obter informações do pacote (usa telefone como identificador)
export async function getInfoPacote(telefone, pacoteId) {
    try {
        const usuario = await getUsuarioByTelefone(telefone);
        
        if (!usuario || !usuario.pacotes) {
            return null;
        }
        
        return usuario.pacotes.find(p => p.id === pacoteId) || null;
    } catch (erro) {
        console.error("Erro ao obter info do pacote:", erro);
        return null;
    }
}

// Descontar sessão manualmente (para admin) - usa telefone como identificador
export async function descontarSessaoManual(telefone, pacoteId) {
    try {
        const usuario = await getUsuarioByTelefone(telefone);
        
        if (!usuario || !usuario.pacotes) {
            return { sucesso: false, erro: 'Pacote não encontrado' };
        }
        
        const pacote = usuario.pacotes.find(p => p.id === pacoteId);
        
        if (!pacote || !pacote.ativo) {
            return { sucesso: false, erro: 'Pacote não encontrado ou inativo' };
        }
        
        if (pacote.sessoesRestantes <= 0) {
            return { sucesso: false, erro: 'Pacote sem sessões disponíveis' };
        }
        
        // Descontar sessão
        pacote.sessoesUsadas += 1;
        pacote.sessoesRestantes -= 1;
        
        // Se acabou as sessões, desativar pacote
        if (pacote.sessoesRestantes <= 0) {
            pacote.ativo = false;
        }
        
        // Atualizar usuário no Firestore
        await saveUsuario(usuario);
        
        return { sucesso: true, pacote };
    } catch (erro) {
        console.error("Erro ao descontar sessão manual:", erro);
        return { sucesso: false, erro: 'Erro ao descontar sessão' };
    }
}
