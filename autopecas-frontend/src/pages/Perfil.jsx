// src/pages/Perfil.jsx
import React, { useState } from 'react';
import { useApp } from '../contexts/ProductContext';

function Perfil() {
  const { state, dispatch } = useApp();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: state.user?.name || '',
    email: state.user?.email || '',
    phone: state.user?.phone || '',
    company: state.user?.company || ''
  });

  const handleSave = (e) => {
    e.preventDefault();
    
    const userData = {
      ...state.user,
      ...formData,
      id: state.user?.id || Date.now()
    };

    dispatch({ type: 'SET_USER', payload: userData });
    setEditing(false);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Meu Perfil</h1>
        <p>Gerencie suas informações pessoais</p>
      </div>

      <div className="profile-section">
        <div className="profile-card">
          <div className="profile-header">
            <h2>Informações Pessoais</h2>
            <button 
              className="btn btn-outline"
              onClick={() => setEditing(!editing)}
            >
              {editing ? 'Cancelar' : 'Editar'}
            </button>
          </div>

          {editing ? (
            <form onSubmit={handleSave} className="profile-form">
              <div className="form-group">
                <label>Nome Completo</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  required
                />
              </div>
              
              <div className="form-group">
                <label>Telefone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({...formData, phone: e.target.value})}
                />
              </div>
              
              <div className="form-group">
                <label>Empresa</label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({...formData, company: e.target.value})}
                />
              </div>
              
              <button type="submit" className="btn btn-primary">
                Salvar Alterações
              </button>
            </form>
          ) : (
            <div className="profile-info">
              <div className="info-item">
                <label>Nome:</label>
                <span>{state.user?.name || 'Não informado'}</span>
              </div>
              <div className="info-item">
                <label>Email:</label>
                <span>{state.user?.email || 'Não informado'}</span>
              </div>
              <div className="info-item">
                <label>Telefone:</label>
                <span>{state.user?.phone || 'Não informado'}</span>
              </div>
              <div className="info-item">
                <label>Empresa:</label>
                <span>{state.user?.company || 'Não informado'}</span>
              </div>
            </div>
          )}
        </div>

        <div className="stats-card">
          <h3>Estatísticas</h3>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-number">{state.products.length}</span>
              <span className="stat-label">Produtos Cadastrados</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">{state.budgets.length}</span>
              <span className="stat-label">Orçamentos</span>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {state.products.filter(p => p.quantity < p.minStock).length}
              </span>
              <span className="stat-label">Estoques Baixos</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Perfil;