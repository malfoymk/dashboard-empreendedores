-- Script SQL para criar o banco de dados e tabelas
-- Execute no PostgreSQL via DBeaver ou pgAdmin
-- NOTA: No DBeaver, selecione o banco de dados "postgres" antes de executar

-- Criar banco de dados
DROP DATABASE IF EXISTS empreendedores_db;
CREATE DATABASE empreendedores_db;

-- Tabela de usuários (login)
CREATE TABLE usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    nome_completo VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    cargo VARCHAR(50),
    ativo BOOLEAN DEFAULT true,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de empresas/participantes
CREATE TABLE empresas (
    id SERIAL PRIMARY KEY,
    cnpj VARCHAR(20) UNIQUE NOT NULL,
    razao_social VARCHAR(150) NOT NULL,
    nome_fantasia VARCHAR(100) NOT NULL,
    segmento VARCHAR(50) NOT NULL,
    endereco TEXT NOT NULL,
    bairro VARCHAR(100) NOT NULL,
    cidade VARCHAR(100) NOT NULL,
    estado VARCHAR(2) NOT NULL,
    numero_funcionarios INTEGER DEFAULT 1,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de transações/vendas
CREATE TABLE transacoes (
    id SERIAL PRIMARY KEY,
    empresa_id INTEGER REFERENCES empresas(id) ON DELETE CASCADE,
    data DATE NOT NULL,
    semana_inicio DATE NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    servico_produto VARCHAR(150) NOT NULL,
    canal VARCHAR(50) NOT NULL,
    quantidade INTEGER NOT NULL,
    valor_total DECIMAL(10, 2) NOT NULL,
    forma_pagamento VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL,
    valor_concluido DECIMAL(10, 2) DEFAULT 0,
    valor_cancelado DECIMAL(10, 2) DEFAULT 0,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de sessões (para controle de login)
CREATE TABLE sessoes (
    id SERIAL PRIMARY KEY,
    usuario_id INTEGER REFERENCES usuarios(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expira_em TIMESTAMP NOT NULL,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para performance
CREATE INDEX idx_transacoes_empresa ON transacoes(empresa_id);
CREATE INDEX idx_transacoes_data ON transacoes(data);
CREATE INDEX idx_transacoes_semana ON transacoes(semana_inicio);
CREATE INDEX idx_empresas_usuario ON empresas(usuario_id);

-- Inserir dados de exemplo (usuários)
INSERT INTO usuarios (username, password_hash, nome_completo, email, cargo) VALUES
('salao_beleza', '$2b$10$hashed_password_here', 'Ana Paula Souza', 'ana@beleza.com', 'Proprietária'),
('barbearia_barba', '$2b$10$hashed_password_here', 'Carlos Eduardo Oliveira', 'carlos@barbearia.com', 'Proprietário'),
('contabil_vale', '$2b$10$hashed_password_here', 'Roberto Alves', 'roberto@contabil.com', 'Contador-Sócio'),
('estudio_criativo', '$2b$10$hashed_password_here', 'Fernanda Lima', 'fernanda@estudio.com', 'Designer-Proprietária'),
('atelier_maos', '$2b$10$hashed_password_here', 'Juliana Mendes', 'juliana@atelier.com', 'Artesã-Proprietária');

-- Inserir empresas
INSERT INTO empresas (cnpj, razao_social, nome_fantasia, segmento, endereco, bairro, cidade, estado, numero_funcionarios, usuario_id) VALUES
('12.345.678/0001-90', 'Salão Beleza Viva ME', 'Salão Beleza Viva', 'Beleza/Estética', 'Rua das Flores, 123', 'Centro', 'Taubaté', 'SP', 2, 1),
('23.456.789/0001-01', 'Barbearia Barba & Cia ME', 'Barbearia Barba & Cia', 'Barbearia', 'Av. Principal, 456', 'Areão', 'Taubaté', 'SP', 1, 2),
('34.567.890/0001-12', 'Escritório Contábil Vale Norte Ltda', 'Escritório Contábil Vale Norte', 'Contabilidade', 'Rua do Comércio, 789', 'Jardim das Nações', 'Taubaté', 'SP', 4, 3),
('45.678.901/0001-23', 'Estúdio Criativo Taubaté ME', 'Estúdio Criativo Taubaté', 'Design/Social Media', 'Travessa da Arte, 321', 'Independência', 'Taubaté', 'SP', 1, 4),
('56.789.012/0001-34', 'Ateliê Mãos de Ouro ME', 'Ateliê Mãos de Ouro', 'Artesanato/Personalizados', 'Rua dos Artesãos, 654', 'Bonfim', 'Taubaté', 'SP', 2, 5);

-- Inserir transações de exemplo
INSERT INTO transacoes (empresa_id, data, semana_inicio, categoria, servico_produto, canal, quantidade, valor_total, forma_pagamento, status, valor_concluido, valor_cancelado) VALUES
-- Salão Beleza Viva (empresa_id = 1)
(1, '2025-10-01', '2025-09-29', 'Servico', 'Corte feminino', 'WhatsApp', 1, 70.00, 'Pix', 'Concluido', 70.00, 0.00),
(1, '2025-10-02', '2025-09-29', 'Servico', 'Escova', 'Instagram', 1, 60.00, 'Dinheiro', 'Concluido', 60.00, 0.00),
(1, '2025-10-04', '2025-09-29', 'Servico', 'Manicure', 'Presencial', 1, 40.00, 'Cartao', 'Concluido', 40.00, 0.00),
(1, '2025-10-06', '2025-10-06', 'Servico', 'Corte masculino', 'WhatsApp', 1, 50.00, 'Pix', 'Concluido', 50.00, 0.00),
(1, '2025-10-07', '2025-10-06', 'Servico', 'Hidratacao', 'Presencial', 1, 90.00, 'Cartao', 'Concluido', 90.00, 0.00),
(1, '2025-10-11', '2025-10-06', 'Servico', 'Corte feminino', 'WhatsApp', 1, 70.00, 'Pix', 'Concluido', 70.00, 0.00),
(1, '2025-10-14', '2025-10-13', 'Servico', 'Escova', 'Instagram', 1, 60.00, 'Pix', 'Concluido', 60.00, 0.00),
(1, '2025-10-17', '2025-10-13', 'Servico', 'Manicure', 'Presencial', 1, 40.00, 'Cartao', 'Concluido', 40.00, 0.00),

-- Barbearia Barba & Cia (empresa_id = 2)
(2, '2025-10-01', '2025-09-29', 'Servico', 'Corte masculino', 'Presencial', 1, 45.00, 'Cartao', 'Concluido', 45.00, 0.00),
(2, '2025-10-03', '2025-09-29', 'Servico', 'Barba', 'WhatsApp', 1, 35.00, 'Pix', 'Concluido', 35.00, 0.00),
(2, '2025-10-05', '2025-09-29', 'Servico', 'Corte + barba', 'Instagram', 1, 75.00, 'Cartao', 'Concluido', 75.00, 0.00),
(2, '2025-10-07', '2025-10-06', 'Servico', 'Corte infantil', 'Presencial', 1, 35.00, 'Dinheiro', 'Concluido', 35.00, 0.00),
(2, '2025-10-12', '2025-10-06', 'Servico', 'Corte masculino', 'WhatsApp', 1, 45.00, 'Cartao', 'Concluido', 45.00, 0.00),
(2, '2025-10-15', '2025-10-13', 'Servico', 'Barba', 'Presencial', 1, 35.00, 'Dinheiro', 'Concluido', 35.00, 0.00),
(2, '2025-10-19', '2025-10-13', 'Servico', 'Corte + barba', 'Instagram', 1, 75.00, 'Cartao', 'Concluido', 75.00, 0.00),

-- Escritório Contábil Vale Norte (empresa_id = 3)
(3, '2025-10-01', '2025-09-29', 'Servico', 'Mensalidade contabilidade', 'Email', 1, 250.00, 'Boleto', 'Concluido', 250.00, 0.00),
(3, '2025-10-04', '2025-09-29', 'Servico', 'Abertura MEI', 'WhatsApp', 1, 300.00, 'Pix', 'Concluido', 300.00, 0.00),
(3, '2025-10-08', '2025-10-06', 'Servico', 'Regularizacao simples', 'Email', 1, 180.00, 'Boleto', 'Concluido', 180.00, 0.00),
(3, '2025-10-10', '2025-10-06', 'Servico', 'Gestao de perfil (mensal)', 'Email', 1, 350.00, 'Pix', 'Concluido', 350.00, 0.00),
(3, '2025-10-12', '2025-10-06', 'Servico', 'Mensalidade contabilidade', 'Email', 1, 250.00, 'Boleto', 'Concluido', 250.00, 0.00),
(3, '2025-10-16', '2025-10-13', 'Servico', 'Abertura MEI', 'WhatsApp', 1, 300.00, 'Pix', 'Concluido', 300.00, 0.00),

-- Estúdio Criativo Taubaté (empresa_id = 4)
(4, '2025-10-02', '2025-09-29', 'Servico', 'Pacote artes Instagram', 'Instagram', 1, 180.00, 'Pix', 'Concluido', 180.00, 0.00),
(4, '2025-10-05', '2025-09-29', 'Servico', 'Arte para story', 'WhatsApp', 2, 80.00, 'Pix', 'Concluido', 80.00, 0.00),
(4, '2025-10-09', '2025-10-06', 'Servico', 'Gestao de perfil (mensal)', 'Email', 1, 350.00, 'Pix', 'Concluido', 350.00, 0.00),
(4, '2025-10-15', '2025-10-13', 'Servico', 'Pacote artes Instagram', 'Instagram', 1, 180.00, 'Pix', 'Concluido', 180.00, 0.00),
(4, '2025-10-20', '2025-10-20', 'Servico', 'Arte para story', 'WhatsApp', 1, 40.00, 'Pix', 'Concluido', 40.00, 0.00),

-- Ateliê Mãos de Ouro (empresa_id = 5)
(5, '2025-10-03', '2025-09-29', 'Produto', 'Lembrancinhas (kit)', 'WhatsApp', 1, 120.00, 'Pix', 'Concluido', 120.00, 0.00),
(5, '2025-10-06', '2025-10-06', 'Produto', 'Personalizados (unid)', 'WhatsApp', 8, 160.00, 'Pix', 'Concluido', 160.00, 0.00),
(5, '2025-10-09', '2025-10-06', 'Produto', 'Lembrancinhas (kit)', 'Instagram', 1, 140.00, 'Pix', 'Concluido', 140.00, 0.00),
(5, '2025-10-13', '2025-10-13', 'Produto', 'Personalizados (unid)', 'WhatsApp', 6, 120.00, 'Pix', 'Concluido', 120.00, 0.00),
(5, '2025-10-18', '2025-10-13', 'Produto', 'Lembrancinhas (kit)', 'WhatsApp', 1, 120.00, 'Pix', 'Cancelado', 0.00, 120.00);

-- Criar view para KPIs por empresa
CREATE VIEW v_kpis_empresa AS
SELECT 
    e.id AS empresa_id,
    e.nome_fantasia,
    COUNT(t.id) AS total_registros,
    COALESCE(SUM(t.valor_concluido), 0) AS receita_total,
    COALESCE(SUM(t.valor_cancelado), 0) AS receita_cancelada,
    CASE 
        WHEN COUNT(t.id) > 0 THEN COALESCE(SUM(t.valor_concluido), 0) / COUNT(t.id)
        ELSE 0 
    END AS ticket_medio
FROM empresas e
LEFT JOIN transacoes t ON e.id = t.empresa_id
GROUP BY e.id, e.nome_fantasia;

-- Criar view para evolução semanal por empresa
CREATE VIEW v_evolucao_semanal_empresa AS
SELECT 
    e.id AS empresa_id,
    e.nome_fantasia,
    t.semana_inicio,
    COALESCE(SUM(t.valor_concluido), 0) AS receita_concluida,
    COALESCE(SUM(t.valor_cancelado), 0) AS receita_cancelada,
    COUNT(t.id) AS qtde_concluida,
    SUM(CASE WHEN t.status = 'Cancelado' THEN 1 ELSE 0 END) AS qtde_cancelada
FROM empresas e
LEFT JOIN transacoes t ON e.id = t.empresa_id
GROUP BY e.id, e.nome_fantasia, t.semana_inicio
ORDER BY t.semana_inicio;

-- Criar view para canais por empresa
CREATE VIEW v_canais_empresa AS
SELECT 
    e.id AS empresa_id,
    e.nome_fantasia,
    t.canal,
    COALESCE(SUM(t.valor_concluido), 0) AS receita_concluida,
    COUNT(t.id) AS qtde_concluida
FROM empresas e
LEFT JOIN transacoes t ON e.id = t.empresa_id
GROUP BY e.id, e.nome_fantasia, t.canal;

-- Criar view para formas de pagamento por empresa
CREATE VIEW v_pagamentos_empresa AS
SELECT 
    e.id AS empresa_id,
    e.nome_fantasia,
    t.forma_pagamento,
    COALESCE(SUM(t.valor_concluido), 0) AS receita_concluida,
    COUNT(t.id) AS qtde_concluida
FROM empresas e
LEFT JOIN transacoes t ON e.id = t.empresa_id
GROUP BY e.id, e.nome_fantasia, t.forma_pagamento;

-- Grant permissions (ajuste conforme necessário)
-- GRANT ALL PRIVILEGES ON DATABASE empreendedores_db TO seu_usuario;
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO seu_usuario;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO seu_usuario;
