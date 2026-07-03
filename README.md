# Dashboard de Análise de Dados - Empreendedores Locais

Sistema completo de dashboard com autenticação e banco de dados PostgreSQL para visualização e análise de dados de empreendedores de Taubaté-SP.

## 🚀 Instalação

### Pré-requisitos

- **PostgreSQL** instalado e rodando
- **Node.js** (v14 ou superior)
- **npm** ou **yarn**

### 1. Configurar Banco de Dados PostgreSQL

1. Abra o DBeaver ou pgAdmin
2. Execute o script SQL em `database/schema.sql`
3. Verifique se o banco `empreendedores_db` foi criado com sucesso

```bash
# Ou via linha de comando
psql -U postgres -f database/schema.sql
```

### 2. Configurar Backend

1. Navegue até a pasta `backend`:
```bash
cd backend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure o arquivo `.env`:
```bash
cp .env.example .env
```

4. Edite o arquivo `.env` com suas credenciais do PostgreSQL:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=empreendedores_db
DB_USER=postgres
DB_PASSWORD=sua_senha_aqui
PORT=3000
JWT_SECRET=segredo_jwt_muito_seguro_aqui_mude_em_producao
NODE_ENV=development
```

5. Inicie o servidor:
```bash
npm start
```

O backend estará rodando em `http://localhost:3000`

### 3. Abrir Frontend

1. Abra o arquivo `login.html` no navegador
2. Use as credenciais de demonstração para fazer login

## 🔐 Credenciais de Demonstração

| Empresa | Usuário | Senha |
|---------|---------|-------|
| Salão Beleza Viva | `salao_beleza` | qualquer valor |
| Barbearia Barba & Cia | `barbearia_barba` | qualquer valor |
| Contábil Vale Norte | `contabil_vale` | qualquer valor |
| Estúdio Criativo | `estudio_criativo` | qualquer valor |
| Ateliê Mãos de Ouro | `atelier_maos` | qualquer valor |

## 📊 Funcionalidades

### Sistema de Login
- Autenticação por usuário e senha
- Cada usuário vê apenas os dados da sua empresa
- Sessão mantida com JWT token

### KPIs (Indicadores)
- Receita total da empresa
- Ticket médio por atendimento
- Total de registros/transações
- Valor de cancelamentos

### Gráficos Interativos
- **Evolução Semanal**: Gráfico de linha com a evolução da receita
- **Canais de Venda**: Gráfico de rosca mostrando distribuição por canal
- **Formas de Pagamento**: Gráfico de pizza com métodos de pagamento
- **Serviços Mais Vendidos**: Gráfico de barras horizontal

### Tabelas
- **Histórico de Transações**: Lista completa com busca
- Exportação para CSV
- Filtros em tempo real

## 🛠️ Tecnologias Utilizadas

### Frontend
- **HTML5**: Estrutura
- **CSS3**: Estilização moderna e responsiva
- **JavaScript (Vanilla)**: Lógica de interação
- **Chart.js**: Gráficos interativos

### Backend
- **Node.js**: Runtime
- **Express**: Framework web
- **pg**: Driver PostgreSQL
- **jsonwebtoken**: Autenticação JWT
- **bcrypt**: Hash de senhas
- **cors**: Cross-Origin Resource Sharing

### Banco de Dados
- **PostgreSQL**: Banco de dados relacional
- **Views**: Para consultas otimizadas

## 📁 Estrutura de Arquivos

```
dashboard/
├── database/
│   └── schema.sql              # Script SQL para criar banco e tabelas
├── backend/
│   ├── package.json            # Dependências do Node.js
│   ├── server.js               # API REST com Express
│   └── .env.example            # Exemplo de configuração
├── login.html                  # Página de login
├── index.html                  # Dashboard principal
├── styles.css                  # Estilos
├── script.js                   # Lógica JavaScript
└── README.md                   # Este arquivo
```

## 🔧 Personalização

### Adicionar Novos Usuários

No PostgreSQL:
```sql
INSERT INTO usuarios (username, password_hash, nome_completo, email, cargo)
VALUES ('novo_usuario', '$2b$10$hashed_password', 'Nome Completo', 'email@exemplo.com', 'Cargo');
```

### Adicionar Nova Empresa

```sql
INSERT INTO empresas (cnpj, razao_social, nome_fantasia, segmento, endereco, bairro, cidade, estado, numero_funcionarios, usuario_id)
VALUES ('00.000.000/0001-00', 'Razão Social Ltda', 'Nome Fantasia', 'Segmento', 'Endereço', 'Bairro', 'Cidade', 'SP', 1, 1);
```

### Adicionar Transações

```sql
INSERT INTO transacoes (empresa_id, data, semana_inicio, categoria, servico_produto, canal, quantidade, valor_total, forma_pagamento, status, valor_concluido, valor_cancelado)
VALUES (1, '2025-10-01', '2025-09-29', 'Servico', 'Nome do Serviço', 'WhatsApp', 1, 100.00, 'Pix', 'Concluido', 100.00, 0.00);
```

## 📱 Responsividade

O dashboard é totalmente responsivo:
- **Desktop**: Layout com múltiplas colunas
- **Tablet**: Layout adaptado
- **Mobile**: Layout em coluna única

## 🔌 API Endpoints

### Autenticação
- `POST /api/login` - Fazer login

### Dados (requer autenticação)
- `GET /api/kpis` - Obter KPIs da empresa
- `GET /api/evolucao-semanal` - Evolução semanal
- `GET /api/canais` - Canais de venda
- `GET /api/pagamentos` - Formas de pagamento
- `GET /api/transacoes` - Todas as transações
- `GET /api/empresa` - Informações da empresa
- `GET /api/health` - Health check

## 📝 Notas Importantes

- As senhas no banco estão em hash (para produção, use bcrypt.compare)
- O JWT secret deve ser alterado em produção
- Em produção, use HTTPS
- Considere implementar rate limiting
- Adicione validação de dados mais robusta

## 👤 Autor

**Patrick Lopes dos Santos**  
RA: 202406052912  
Projeto de Extensão - Análise de Dados V2 (288)
