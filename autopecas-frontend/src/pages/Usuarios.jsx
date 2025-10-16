// src/pages/Usuarios.jsx
import React, { useState } from "react";
import { useApp } from "../contexts/ProductContext";

function Usuarios() {
  const { state, actions } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "funcionario",
    password: "",
    confirmPassword: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      alert("As senhas não coincidem!");
      return;
    }

    if (formData.password.length < 6) {
      alert("A senha deve ter pelo menos 6 caracteres!");
      return;
    }

    try {
      const userData = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        status: "ativo",
        createdAt: new Date().toISOString(),
      };

      if (editingUser) {
        await actions.updateUser(editingUser.id, userData);
      } else {
        await actions.addUser({ ...userData, password: formData.password });
      }

      setFormData({
        name: "",
        email: "",
        phone: "",
        role: "funcionario",
        password: "",
        confirmPassword: "",
      });
      setEditingUser(null);
      setShowForm(false);
      alert(
        editingUser
          ? "Usuário atualizado com sucesso!"
          : "Usuário criado com sucesso!"
      );
    } catch (error) {
      alert("Erro ao salvar usuário");
    }
  };

  const handleEdit = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      role: user.role,
      password: "",
      confirmPassword: "",
    });
    setShowForm(true);
  };

  const handleToggleStatus = async (userId, currentStatus) => {
    if (
      window.confirm(
        `Deseja ${
          currentStatus === "ativo" ? "desativar" : "ativar"
        } este usuário?`
      )
    ) {
      try {
        await actions.toggleUserStatus(userId);
      } catch (error) {
        alert("Erro ao alterar status do usuário");
      }
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "admin":
        return "role-admin";
      case "funcionario":
        return "role-funcionario";
      case "gerente":
        return "role-gerente";
      default:
        return "role-funcionario";
    }
  };

  const getStatusColor = (status) => {
    return status === "ativo" ? "status-active" : "status-inactive";
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Gerenciar Usuários</h1>
        <p>Cadastre e gerencie os acessos dos funcionários</p>
      </div>

      <div className="page-actions">
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancelar" : "Novo Usuário"}
        </button>
      </div>

      {/* Formulário de Usuário */}
      {showForm && (
        <div className="form-section">
          <h3>{editingUser ? "Editar Usuário" : "Novo Usuário"}</h3>
          <form onSubmit={handleSubmit} className="user-form">
            <div className="form-grid">
              <div className="form-group required">
                <label>Nome Completo</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Digite o nome completo"
                  required
                />
              </div>

              <div className="form-group required">
                <label>Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="usuario@empresa.com"
                  required
                />
              </div>

              <div className="form-group">
                <label>Telefone</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
                  placeholder="(11) 99999-9999"
                />
              </div>

              <div className="form-group required">
                <label>Cargo</label>
                <select
                  value={formData.role}
                  onChange={(e) =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  required
                >
                  <option value="funcionario">Funcionário</option>
                  <option value="gerente">Gerente</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>

              {!editingUser && (
                <>
                  <div className="form-group required">
                    <label>Senha</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      placeholder="Mínimo 6 caracteres"
                      required={!editingUser}
                      minLength="6"
                    />
                  </div>

                  <div className="form-group required">
                    <label>Confirmar Senha</label>
                    <input
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confirmPassword: e.target.value,
                        })
                      }
                      placeholder="Digite a senha novamente"
                      required={!editingUser}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-form btn-form-primary">
                {editingUser ? "Atualizar Usuário" : "Criar Usuário"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Usuários */}
      <div className="section">
        <h2>Usuários Cadastrados ({state.users?.length || 0})</h2>

        {!state.users || state.users.length === 0 ? (
          <div className="empty-state">
            <p>
              Nenhum usuário cadastrado. Clique em "Novo Usuário" para começar.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Cargo</th>
                  <th>Status</th>
                  <th>Data de Cadastro</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {state.users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div>
                        <strong>{user.name}</strong>
                        {user.phone && <br />}
                        {user.phone && <small>{user.phone}</small>}
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${getRoleColor(user.role)}`}>
                        {user.role === "admin"}
                        {user.role === "gerente"}
                        {user.role === "funcionario"}
                        {user.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${getStatusColor(
                          user.status
                        )}`}
                      >
                        {user.status === "ativo" ? "Ativo" : "Inativo"}
                      </span>
                    </td>
                    <td>
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("pt-BR")
                        : "--/--/----"}
                    </td>
                    <td>
                      <div className="user-actions">
                        <button
                          className="btn btn-sm btn-outline"
                          onClick={() => handleEdit(user)}
                        >
                          Editar
                        </button>
                        <button
                          className={`btn btn-sm ${
                            user.status === "ativo"
                              ? "btn-warning"
                              : "btn-success"
                          }`}
                          onClick={() =>
                            handleToggleStatus(user.id, user.status)
                          }
                        >
                          {user.status === "ativo" ? "Desativar" : "Ativar"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default Usuarios;
