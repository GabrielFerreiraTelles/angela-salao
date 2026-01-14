// produtos.js - Gerenciamento de produtos
export const produtos = [
    {
        id: 1,
        nome: "Shampoo Anti-queda Professional",
        preco: 45.90,
        quantidade: 1,
        categoria: "Limpeza",
        descricao: "Limpeza profunda com ativos anti-queda"
    },
    {
        id: 2,
        nome: "Condicionador Fortalecedor Premium",
        preco: 52.50,
        quantidade: 1,
        categoria: "Condicionamento",
        descricao: "Fortalecimento e reconstrução dos fios"
    },
    {
        id: 3,
        nome: "Sérum Capilar Revitalizante",
        preco: 89.90,
        quantidade: 1,
        categoria: "Tratamento",
        descricao: "Sérum com vitaminas e minerais"
    },
    {
        id: 4,
        nome: "Máscara de Hidratação Intensa",
        preco: 67.80,
        quantidade: 1,
        categoria: "Tratamento",
        descricao: "Hidratação profunda por 15 minutos"
    },
    {
        id: 5,
        nome: "Tônico Crescimento Capilar",
        preco: 120.00,
        quantidade: 1,
        categoria: "Estímulo",
        descricao: "Estimula crescimento e fortalece raízes"
    },
    {
        id: 6,
        nome: "Óleo Reparador de Pontas",
        preco: 38.50,
        quantidade: 1,
        categoria: "Finalização",
        descricao: "Proteção térmica e brilho intenso"
    }
];

export const tratamentosComProdutos = {
    "Consulta e Avaliação Capilar": [1, 2],
    "Limpeza Profunda do Couro Cabeludo": [1, 2, 4],
    "Hidratação Profunda Terapêutica": [2, 3, 4],
    "Terapia com Laser de Baixa Intensidade": [3],
    "Terapia com Jato de Plasma / Dermapen Capilar": [3, 5],
    "Tratamento Anti-queda Capilar": [1, 2, 5],
    "Nutrição e Fortalecimento dos Fios": [2, 4],
    "Tratamento Antiqueda com Tônicos e Séruns": [1, 5],
    "Terapia Capilar Detox": [1, 4],
    "Cronograma Capilar Personalizado": [1, 2, 3, 4, 6],
    "Massagem Capilar Terapêutica": [3],
    "Tratamentos para Caspa / Dermatites": [1]
};

export function calcularTotalProdutos(idsProdutos) {
    let total = 0;
    idsProdutos.forEach(id => {
        const produto = produtos.find(p => p.id === id);
        if (produto) total += produto.preco;
    });
    return total;
}

export function getProdutosPorTratamento(nomeTratamento) {
    const ids = tratamentosComProdutos[nomeTratamento] || [];
    return produtos.filter(produto => ids.includes(produto.id));
}