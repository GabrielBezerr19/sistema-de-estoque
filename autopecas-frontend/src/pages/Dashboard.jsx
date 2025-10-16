// src/pages/Dashboard.jsx
import React from 'react';
import { useApp } from '../contexts/ProductContext';

function Dashboard() {
  const { state } = useApp();

  // Calcular métricas
  const totalProducts = state.products.length;
  const lowStockProducts = state.products.filter(product => 
    product.quantity < (product.minStock || 50)
  );
  const totalBudgets = state.budgets.length;
  
  const totalRevenue = state.budgets.reduce((sum, budget) => 
    sum + (budget.total || 0), 0
  );

  const monthlyRevenue = state.budgets
    .filter(budget => {
      const budgetDate = new Date(budget.date);
      const currentMonth = new Date().getMonth();
      return budgetDate.getMonth() === currentMonth;
    })
    .reduce((sum, budget) => sum + (budget.total || 0), 0);

  return (
    <div className="dashboard">
      <div className="page-header">
        <h1>Dashboard</h1>
        <p>Visão geral do seu negócio</p>
      </div>

      {/* Métricas */}
      <div className="metrics-grid">
        <div className="metric-card">
          <div className="metric-icon">📦</div>
          <div className="metric-info">
            <h3>Total de Produtos</h3>
            <p className="metric-value">{totalProducts}</p>
            <p className="metric-change positive">+12% vs último mês</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">💰</div>
          <div className="metric-info">
            <h3>Orçamentos</h3>
            <p className="metric-value">{totalBudgets}</p>
            <p className="metric-change positive">+8% vs último mês</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">⚠️</div>
          <div className="metric-info">
            <h3>Estoque Baixo</h3>
            <p className="metric-value">{lowStockProducts.length}</p>
            <p className="metric-change negative">Atenção necessária</p>
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-icon">💵</div>
          <div className="metric-info">
            <h3>Faturamento Mensal</h3>
            <p className="metric-value">R$ {monthlyRevenue.toLocaleString('pt-BR')}</p>
            <p className="metric-change positive">+15% vs último mês</p>
          </div>
        </div>
      </div>

      {/* Alertas de Estoque */}
      <div className="section">
        <h2>Alertas de Estoque</h2>
        <div className="alerts-grid">
          {lowStockProducts.length > 0 ? (
            lowStockProducts.slice(0, 5).map(product => (
              <div key={product.id} className="alert-card warning">
                <div className="alert-content">
                  <h4>{product.name}</h4>
                  <p>Código: {product.code}</p>
                </div>
                <div className="alert-stock">
                  <span className="stock-critical">{product.quantity} unidades</span>
                  <p>Mínimo: {product.minStock || 50}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="alert-card success">
              <p>Nenhum produto com estoque crítico</p>
            </div>
          )}
        </div>
      </div>

      {/* Últimos Orçamentos */}
      <div className="section">
        <h2>Últimos Orçamentos</h2>
        <div className="budgets-list">
          {state.budgets.slice(0, 5).map(budget => (
            <div key={budget.id} className="budget-card">
              <div className="budget-info">
                <h4>{budget.clientName}</h4>
                <p>{budget.date}</p>
              </div>
              <div className="budget-value">
                R$ {budget.total?.toFixed(2) || '0.00'}
              </div>
            </div>
          ))}
          {state.budgets.length === 0 && (
            <p className="no-data">Nenhum orçamento cadastrado</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;