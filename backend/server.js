require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Conexão com PostgreSQL
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'empreendedores_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
});

// Testar conexão
pool.connect((err, client, release) => {
    if (err) {
        console.error('Erro ao conectar ao PostgreSQL:', err);
        return;
    }
    console.log('✅ Conectado ao PostgreSQL com sucesso!');
    release();
});

// Middleware de autenticação
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ error: 'Token não fornecido' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({ error: 'Token inválido' });
        }
        req.user = user;
        next();
    });
};

// Rota de Login
app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        const result = await pool.query(
            'SELECT * FROM usuarios WHERE username = $1 AND ativo = true',
            [username]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Usuário ou senha inválidos' });
        }

        const user = result.rows[0];

        // Em produção, use bcrypt.compare(password, user.password_hash)
        // Para demo, vamos aceitar qualquer senha
        const validPassword = true; // await bcrypt.compare(password, user.password_hash);

        if (!validPassword) {
            return res.status(401).json({ error: 'Usuário ou senha inválidos' });
        }

        // Buscar empresa do usuário
        const empresaResult = await pool.query(
            'SELECT * FROM empresas WHERE usuario_id = $1',
            [user.id]
        );

        const empresa = empresaResult.rows[0] || null;

        const token = jwt.sign(
            { 
                userId: user.id, 
                username: user.username,
                empresaId: empresa ? empresa.id : null
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        res.json({
            token,
            user: {
                id: user.id,
                username: user.username,
                nome: user.nome_completo,
                email: user.email,
                cargo: user.cargo
            },
            empresa: empresa ? {
                id: empresa.id,
                nome: empresa.nome_fantasia,
                cnpj: empresa.cnpj,
                segmento: empresa.segmento
            } : null
        });
    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Rota para obter KPIs da empresa do usuário
app.get('/api/kpis', authenticateToken, async (req, res) => {
    try {
        const { empresaId } = req.user;

        if (!empresaId) {
            return res.status(404).json({ error: 'Empresa não encontrada para este usuário' });
        }

        const result = await pool.query(
            'SELECT * FROM v_kpis_empresa WHERE empresa_id = $1',
            [empresaId]
        );

        res.json(result.rows[0] || {});
    } catch (error) {
        console.error('Erro ao buscar KPIs:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Rota para obter evolução semanal
app.get('/api/evolucao-semanal', authenticateToken, async (req, res) => {
    try {
        const { empresaId } = req.user;

        if (!empresaId) {
            return res.status(404).json({ error: 'Empresa não encontrada para este usuário' });
        }

        const result = await pool.query(
            'SELECT * FROM v_evolucao_semanal_empresa WHERE empresa_id = $1 ORDER BY semana_inicio',
            [empresaId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar evolução semanal:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Rota para obter canais de venda
app.get('/api/canais', authenticateToken, async (req, res) => {
    try {
        const { empresaId } = req.user;

        if (!empresaId) {
            return res.status(404).json({ error: 'Empresa não encontrada para este usuário' });
        }

        const result = await pool.query(
            'SELECT * FROM v_canais_empresa WHERE empresa_id = $1',
            [empresaId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar canais:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Rota para obter formas de pagamento
app.get('/api/pagamentos', authenticateToken, async (req, res) => {
    try {
        const { empresaId } = req.user;

        if (!empresaId) {
            return res.status(404).json({ error: 'Empresa não encontrada para este usuário' });
        }

        const result = await pool.query(
            'SELECT * FROM v_pagamentos_empresa WHERE empresa_id = $1',
            [empresaId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar pagamentos:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Rota para obter transações da empresa
app.get('/api/transacoes', authenticateToken, async (req, res) => {
    try {
        const { empresaId } = req.user;

        if (!empresaId) {
            return res.status(404).json({ error: 'Empresa não encontrada para este usuário' });
        }

        const result = await pool.query(
            `SELECT t.*, e.nome_fantasia 
             FROM transacoes t 
             JOIN empresas e ON t.empresa_id = e.id 
             WHERE t.empresa_id = $1 
             ORDER BY t.data DESC`,
            [empresaId]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar transações:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Rota para obter informações da empresa
app.get('/api/empresa', authenticateToken, async (req, res) => {
    try {
        const { empresaId } = req.user;

        if (!empresaId) {
            return res.status(404).json({ error: 'Empresa não encontrada para este usuário' });
        }

        const result = await pool.query(
            'SELECT * FROM empresas WHERE id = $1',
            [empresaId]
        );

        res.json(result.rows[0] || {});
    } catch (error) {
        console.error('Erro ao buscar empresa:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// Rota de health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Iniciar servidor
app.listen(port, () => {
    console.log(`🚀 Servidor rodando na porta ${port}`);
    console.log(`📊 API disponível em http://localhost:${port}/api`);
});
