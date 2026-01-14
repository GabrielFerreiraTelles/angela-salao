# 💇 Studio Capilar - Sistema de Agendamento Online

Sistema completo de agendamento online para studios capilares, desenvolvido com HTML, CSS, JavaScript e Firebase/Firestore. Permite que clientes agendem serviços, gerenciem pacotes e visualizem seus compromissos, enquanto o administrador tem controle total sobre agendamentos, produtos e configurações.

## ✨ Funcionalidades

### 👥 Área do Cliente
- **Agendamento Online**: Sistema intuitivo para agendar serviços com calendário customizado
- **Autenticação Segura**: Login e cadastro com telefone/CPF e senha (sessões locais por dispositivo)
- **Meus Agendamentos**: Visualização de todos os agendamentos com data, hora e status
- **Cancelamento**: Possibilidade de cancelar agendamentos diretamente pela interface
- **Pacotes e Mensalidades**: 
  - Visualização de pacotes ativos
  - Controle de sessões restantes
  - Agendamento automático usando pacotes
  - 6 tipos de pacotes disponíveis (Essencial, Completo, Premium, Cronogramas)

### ⚙️ Painel Administrativo
- **Gestão de Agendamentos**: Visualização, edição e controle de status
- **Dashboard**: Métricas e estatísticas em tempo real
- **Gestão de Produtos**: Cadastro e controle de produtos utilizados
- **Configuração de Horários**: Definição de horários disponíveis por dia da semana
- **Bloqueio de Datas**: Sistema para bloquear dias ou horários específicos
- **Gestão de Clientes**: Visualização de clientes e seus pacotes

## 🛠️ Tecnologias Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Firebase/Firestore
- **Servidor**: Node.js (HTTP Server simples)
- **Autenticação**: Sistema customizado com localStorage (sessões locais)

## 📋 Pré-requisitos

- Node.js (versão 14 ou superior)
- Conta Firebase com projeto configurado
- Navegador moderno (Chrome, Firefox, Edge, Safari)

## 🚀 Instalação

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/studio-capilar-angela.git
cd studio-capilar-angela
```

2. Instale as dependências:
```bash
npm install
```

3. Configure o Firebase:
   - Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
   - Configure o Firestore Database
   - Copie as credenciais do Firebase para `js/firebase-config.js`
   - Configure as regras de segurança do Firestore (veja `firestore-rules.txt`)

4. Inicie o servidor:
```bash
npm start
```

Ou use o script batch (Windows):
```bash
START-SERVER.bat
```

5. Acesse o sistema:
   - **Agendamento**: `http://localhost:8000/agendamento.html`
   - **Admin**: `http://localhost:8000/admin.html`

## 📁 Estrutura do Projeto

```
studio-capilar-angela/
├── agendamento.html      # Interface do cliente
├── admin.html            # Painel administrativo
├── server.js              # Servidor HTTP local
├── package.json           # Dependências do projeto
├── css/
│   ├── style.css         # Estilos da área do cliente
│   └── admin-style.css   # Estilos do painel admin
├── js/
│   ├── firebase-config.js    # Configuração do Firebase
│   ├── firestore.js          # Funções do Firestore
│   ├── auth.js               # Sistema de autenticação
│   ├── pacotes.js            # Gestão de pacotes
│   ├── config.js             # Configurações gerais
│   ├── config-horarios.js    # Configuração de horários
│   └── admin.js              # Lógica do painel admin
└── README.md
```

## 🗄️ Estrutura do Banco de Dados (Firestore)

### Coleções

- **agendamentos**: Agendamentos de serviços
  - Campos: cliente, tratamento, data, hora, status, valorTotal, telefoneCliente, usarPacote, pacoteId, etc.

- **usuarios**: Cadastro de clientes
  - Campos: nome, telefone, cpf, dataNascimento, senha, pacotes

- **produtos**: Produtos utilizados nos serviços
  - Campos: nome, categoria, custo, quantidade, descricao

- **configuracao**: Configurações do sistema
  - Documento: horarios (horários disponíveis por dia)

- **bloqueios**: Dias/horários bloqueados
  - ID: data (formato YYYY-MM-DD)

## 🔐 Segurança

- Autenticação local por dispositivo (localStorage)
- Senhas armazenadas (em produção, recomenda-se hash)
- Regras de segurança do Firestore configuráveis
- Validação de dados no frontend e backend

## 📱 Responsividade

O sistema é totalmente responsivo e funciona perfeitamente em:
- 💻 Desktops
- 📱 Tablets
- 📱 Smartphones

## 🎨 Serviços Disponíveis

### Combos
- Corte + Tratamento Capilar
- Escova + Corte + Tratamento Capilar
- Coloração Normal com Hidratação
- Spa Color Terapêutico Essencial
- Cronogramas Terapêuticos (4 tipos)

### Serviços Simples
- Corte
- Escova (vários tamanhos)
- Terapia Capilar
- Massagem Craniana
- Avaliação Capilar
- Consultoria

## 💎 Pacotes Disponíveis

1. **Pacote Essencial** - 12 sessões (R$ 2.376,00)
2. **Pacote Completo** - 12 sessões + Kit fitoterápico (R$ 2.590,00)
3. **Pacote Premium** - 12 sessões + Kit + Acompanhamento (R$ 2.790,00)
4. **Cronograma Essência** - 5 sessões (R$ 590,00)
5. **Cronograma Equilíbrio** - 5 sessões + Ativos (R$ 690,00)
6. **Cronograma Imersão** - 5 sessões + Spa Color (R$ 890,00)

## 🔧 Configuração

### Horários de Funcionamento
Configure os horários disponíveis por dia da semana através do painel administrativo ou editando `js/config-horarios.js`.

### Status de Agendamentos
- `pendente`: Aguardando confirmação
- `confirmado`: Agendamento confirmado
- `concluido`: Serviço realizado
- `cancelado`: Agendamento cancelado

## 📝 Licença

Este projeto é proprietário e foi desenvolvido para uso específico.

## 👨‍💻 Desenvolvimento

Para contribuir ou reportar problemas, abra uma issue no repositório.

## 📞 Suporte

Para dúvidas ou suporte, entre em contato através das issues do GitHub.

---

**Desenvolvido com ❤️ para Studio Capilar**
