// firestore.js - Serviços auxiliares para Firestore
import { 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy,
  onSnapshot,
  writeBatch
} from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";
import { db } from "./firebase-config.js";

// ===== AGENDAMENTOS =====
export async function getAgendamentos() {
  try {
    const agendamentosRef = collection(db, "agendamentos");
    const snapshot = await getDocs(agendamentosRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Erro ao buscar agendamentos:", error);
    throw error;
  }
}

export async function getAgendamentosPorTelefone(telefone) {
  try {
    const agendamentosRef = collection(db, "agendamentos");
    const q = query(agendamentosRef, where("telefoneCliente", "==", telefone));
    const snapshot = await getDocs(q);
    const agendamentos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    
    // Ordenar por data e hora no JavaScript (caso não tenha índice no Firestore)
    agendamentos.sort((a, b) => {
      const dataA = new Date(a.data + ' ' + (a.hora || '00:00'));
      const dataB = new Date(b.data + ' ' + (b.hora || '00:00'));
      return dataA - dataB;
    });
    
    return agendamentos;
  } catch (error) {
    console.error("Erro ao buscar agendamentos do cliente:", error);
    throw error;
  }
}

export async function saveAgendamento(agendamento) {
  try {
    const { id, ...dadosAgendamento } = agendamento;
    if (id) {
      // Atualizar agendamento existente
      const docRef = doc(db, "agendamentos", id);
      await updateDoc(docRef, {
        ...dadosAgendamento,
        atualizadoEm: new Date().toISOString()
      });
      return id;
    } else {
      // Criar novo agendamento
      const agendamentosRef = collection(db, "agendamentos");
      const docRef = await addDoc(agendamentosRef, {
        ...dadosAgendamento,
        criadoEm: new Date().toISOString(),
        atualizadoEm: new Date().toISOString()
      });
      return docRef.id;
    }
  } catch (error) {
    console.error("Erro ao salvar agendamento:", error);
    throw error;
  }
}

export async function updateAgendamento(id, dados) {
  try {
    const docRef = doc(db, "agendamentos", id);
    await updateDoc(docRef, {
      ...dados,
      atualizadoEm: new Date().toISOString()
    });
  } catch (error) {
    console.error("Erro ao atualizar agendamento:", error);
    throw error;
  }
}

// ===== PRODUTOS =====
export async function getProdutos() {
  try {
    const produtosRef = collection(db, "produtos");
    const snapshot = await getDocs(produtosRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Erro ao buscar produtos:", error);
    throw error;
  }
}

export async function saveProduto(produto) {
  try {
    const { id, ...dadosProduto } = produto;
    if (id) {
      const docRef = doc(db, "produtos", id);
      await updateDoc(docRef, dadosProduto);
      return id;
    } else {
      const produtosRef = collection(db, "produtos");
      const docRef = await addDoc(produtosRef, dadosProduto);
      return docRef.id;
    }
  } catch (error) {
    console.error("Erro ao salvar produto:", error);
    throw error;
  }
}

export async function deleteProduto(id) {
  try {
    const docRef = doc(db, "produtos", id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error("Erro ao deletar produto:", error);
    throw error;
  }
}

// ===== USUÁRIOS =====
export async function getUsuarios() {
  try {
    const usuariosRef = collection(db, "usuarios");
    const snapshot = await getDocs(usuariosRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Erro ao buscar usuários:", error);
    throw error;
  }
}

export async function getUsuarioByTelefone(telefone) {
  try {
    const usuariosRef = collection(db, "usuarios");
    const q = query(usuariosRef, where("telefone", "==", telefone));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error("Erro ao buscar usuário:", error);
    throw error;
  }
}

export async function getUsuarioByCpf(cpf) {
  try {
    const usuariosRef = collection(db, "usuarios");
    const q = query(usuariosRef, where("cpf", "==", cpf));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const doc = snapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }
    return null;
  } catch (error) {
    console.error("Erro ao buscar usuário por CPF:", error);
    throw error;
  }
}

export async function saveUsuario(usuario) {
  try {
    const { id, ...dadosUsuario } = usuario;
    if (id) {
      const docRef = doc(db, "usuarios", id);
      await updateDoc(docRef, dadosUsuario);
      return id;
    } else {
      const usuariosRef = collection(db, "usuarios");
      const docRef = await addDoc(usuariosRef, {
        ...dadosUsuario,
        criadoEm: new Date().toISOString()
      });
      return docRef.id;
    }
  } catch (error) {
    console.error("Erro ao salvar usuário:", error);
    throw error;
  }
}

// ===== SESSÃO =====
// Usando localStorage para sessões locais por dispositivo (não compartilhadas)
export async function getSessao() {
  try {
    const sessaoData = localStorage.getItem('sessao_usuario');
    if (sessaoData) {
      return JSON.parse(sessaoData);
    }
    return null;
  } catch (error) {
    console.error("Erro ao buscar sessão:", error);
    return null;
  }
}

export async function saveSessao(sessao) {
  try {
    localStorage.setItem('sessao_usuario', JSON.stringify(sessao));
  } catch (error) {
    console.error("Erro ao salvar sessão:", error);
    throw error;
  }
}

export async function deleteSessao() {
  try {
    localStorage.removeItem('sessao_usuario');
  } catch (error) {
    console.error("Erro ao deletar sessão:", error);
    throw error;
  }
}

// ===== CONFIGURAÇÕES DE HORÁRIOS =====
export async function getConfigHorarios() {
  try {
    const configRef = doc(db, "configuracao", "horarios");
    const docSnap = await getDoc(configRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
    return null;
  } catch (error) {
    console.error("Erro ao buscar configuração de horários:", error);
    return null;
  }
}

export async function saveConfigHorarios(config) {
  try {
    const configRef = doc(db, "configuracao", "horarios");
    await setDoc(configRef, config);
  } catch (error) {
    console.error("Erro ao salvar configuração de horários:", error);
    throw error;
  }
}

// ===== DIAS BLOQUEADOS =====
export async function getDiasBloqueados() {
  try {
    const bloqueiosRef = collection(db, "bloqueios");
    const snapshot = await getDocs(bloqueiosRef);
    return snapshot.docs.map(doc => doc.id); // IDs são as datas
  } catch (error) {
    console.error("Erro ao buscar dias bloqueados:", error);
    return [];
  }
}

export async function saveDiaBloqueado(data, horarios) {
  try {
    const bloqueioRef = doc(db, "bloqueios", data);
    await setDoc(bloqueioRef, { horarios: horarios || [] });
  } catch (error) {
    console.error("Erro ao salvar dia bloqueado:", error);
    throw error;
  }
}

export async function deleteDiaBloqueado(data) {
  try {
    const bloqueioRef = doc(db, "bloqueios", data);
    await deleteDoc(bloqueioRef);
  } catch (error) {
    console.error("Erro ao deletar dia bloqueado:", error);
    throw error;
  }
}
