const API_URL = 'http://localhost:3000/api';

// Variáveis globais para os gráficos
let evolucaoSemanalChart, canaisChart, pagamentoChart, servicosChart;
let transacoesData = [];

// Verificar autenticação ao carregar
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html';
    } else {
        loadDashboard();
    }
});

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('empresa');
    window.location.href = 'login.html';
}

// Carregar dashboard
async function loadDashboard() {
    const user = JSON.parse(localStorage.getItem('user'));
    const empresa = JSON.parse(localStorage.getItem('empresa'));

    // Atualizar header
    document.getElementById('userName').textContent = user.nome;
    document.getElementById('userRole').textContent = user.cargo;
    document.getElementById('empresaSubtitle').textContent = empresa ? empresa.nome : 'Carregando...';

    try {
        // Carregar dados em paralelo
        const [kpis, evolucao, canais, pagamentos, transacoes] = await Promise.all([
            fetchWithAuth('/kpis'),
            fetchWithAuth('/evolucao-semanal'),
            fetchWithAuth('/canais'),
            fetchWithAuth('/pagamentos'),
            fetchWithAuth('/transacoes')
        ]);

        // Atualizar KPIs
        document.getElementById('receitaTotal').textContent = formatCurrency(kpis.receita_total || 0);
        document.getElementById('ticketMedio').textContent = formatCurrency(kpis.ticket_medio || 0);
        document.getElementById('totalRegistros').textContent = kpis.total_registros || 0;
        document.getElementById('cancelamentos').textContent = formatCurrency(kpis.receita_cancelada || 0);

        // Salvar transações para exportação
        transacoesData = transacoes;

        // Carregar tabelas
        loadDataTable(transacoes);

        // Carregar gráficos
        loadCharts(evolucao, canais, pagamentos, transacoes);

        // Esconder loading e mostrar dashboard
        document.getElementById('loading').style.display = 'none';
        document.getElementById('mainDashboard').style.display = 'block';
    } catch (error) {
        console.error('Erro ao carregar dashboard:', error);
        alert('Erro ao carregar dados. Tente fazer login novamente.');
        logout();
    }
}

// Fetch com autenticação
async function fetchWithAuth(endpoint) {
    const token = localStorage.getItem('token');
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    });

    if (!response.ok) {
        throw new Error('Erro na requisição');
    }

    return response.json();
}

// Formatar moeda
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

// Formatar data
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR');
}

// Carregar tabela de dados
function loadDataTable(transacoes) {
    const tbody = document.getElementById('dataTableBody');
    tbody.innerHTML = '';

    transacoes.forEach(transacao => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${formatDate(transacao.data)}</td>
            <td>${transacao.servico_produto}</td>
            <td>${transacao.categoria}</td>
            <td>${transacao.canal}</td>
            <td>${formatCurrency(transacao.valor_total)}</td>
            <td>${transacao.forma_pagamento}</td>
            <td><span class="status-badge ${transacao.status.toLowerCase()}">${transacao.status}</span></td>
        `;
        tbody.appendChild(row);
    });
}

// Filtrar tabela
function filterTable() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const tbody = document.getElementById('dataTableBody');
    const rows = tbody.getElementsByTagName('tr');

    for (let row of rows) {
        const text = row.textContent.toLowerCase();
        row.style.display = text.includes(searchTerm) ? '' : 'none';
    }
}

// Exportar CSV
function exportCSV() {
    let csv = 'Data,Serviço,Categoria,Canal,Valor,Forma Pagamento,Status\n';

    transacoesData.forEach(transacao => {
        csv += `${formatDate(transacao.data)},${transacao.servico_produto},${transacao.categoria},${transacao.canal},${transacao.valor_total},${transacao.forma_pagamento},${transacao.status}\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dashboard_export.csv';
    a.click();
    window.URL.revokeObjectURL(url);
}

// Carregar gráficos
function loadCharts(evolucao, canais, pagamentos, transacoes) {
    // Destruir gráficos existentes
    if (evolucaoSemanalChart) evolucaoSemanalChart.destroy();
    if (canaisChart) canaisChart.destroy();
    if (pagamentoChart) pagamentoChart.destroy();
    if (servicosChart) servicosChart.destroy();

    // Gráfico de Evolução Semanal
    const ctx1 = document.getElementById('evolucaoSemanalChart').getContext('2d');
    evolucaoSemanalChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: evolucao.map(e => formatDate(e.semana_inicio)),
            datasets: [{
                label: 'Receita (R$)',
                data: evolucao.map(e => parseFloat(e.receita_concluida)),
                borderColor: 'rgba(102, 126, 234, 1)',
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });

    // Gráfico de Canais
    const ctx2 = document.getElementById('canaisChart').getContext('2d');
    canaisChart = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: canais.map(c => c.canal),
            datasets: [{
                data: canais.map(c => parseFloat(c.receita_concluida)),
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(118, 75, 162, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)'
                ],
                borderColor: [
                    'rgba(102, 126, 234, 1)',
                    'rgba(118, 75, 162, 1)',
                    'rgba(16, 185, 129, 1)',
                    'rgba(245, 158, 11, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    // Gráfico de Formas de Pagamento
    const ctx3 = document.getElementById('pagamentoChart').getContext('2d');
    pagamentoChart = new Chart(ctx3, {
        type: 'pie',
        data: {
            labels: pagamentos.map(p => p.forma_pagamento),
            datasets: [{
                data: pagamentos.map(p => parseFloat(p.receita_concluida)),
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(239, 68, 68, 0.8)'
                ],
                borderColor: [
                    'rgba(16, 185, 129, 1)',
                    'rgba(59, 130, 246, 1)',
                    'rgba(245, 158, 11, 1)',
                    'rgba(239, 68, 68, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });

    // Gráfico de Serviços Mais Vendidos
    const servicosCount = {};
    transacoes.forEach(t => {
        if (t.status === 'Concluido') {
            servicosCount[t.servico_produto] = (servicosCount[t.servico_produto] || 0) + 1;
        }
    });

    const sortedServicos = Object.entries(servicosCount)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5);

    const ctx4 = document.getElementById('servicosChart').getContext('2d');
    servicosChart = new Chart(ctx4, {
        type: 'bar',
        data: {
            labels: sortedServicos.map(s => s[0]),
            datasets: [{
                label: 'Quantidade',
                data: sortedServicos.map(s => s[1]),
                backgroundColor: 'rgba(102, 126, 234, 0.8)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true
                }
            }
        }
    });
}
