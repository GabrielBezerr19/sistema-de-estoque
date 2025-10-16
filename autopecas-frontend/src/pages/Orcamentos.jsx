// src/pages/Orcamentos.jsx
import React, { useState, useEffect } from "react";
import { useApp } from "../contexts/ProductContext";

function Orcamentos() {
  const { state, actions } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    clientName: "",
    clientPhone: "",
    clientEmail: "",
    vehicle: "",
    plate: "",
    observations: "",
    items: [],
  });
  const [currentItem, setCurrentItem] = useState({
    product: "",
    productId: "",
    quantity: 1,
    price: 0,
    searchResults: [],
    isProductSelected: false,
  });
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Buscar produtos quando o usuário digitar
  useEffect(() => {
    if (currentItem.product.length > 1 && !currentItem.isProductSelected) {
      const results = state.products.filter(
        (product) =>
          product.name
            .toLowerCase()
            .includes(currentItem.product.toLowerCase()) ||
          product.code.toLowerCase().includes(currentItem.product.toLowerCase())
      );
      setCurrentItem((prev) => ({ ...prev, searchResults: results }));
      setShowSuggestions(true);
    } else {
      setShowSuggestions(false);
    }
  }, [currentItem.product, currentItem.isProductSelected, state.products]);

  // Selecionar produto da lista
  const selectProduct = (product) => {
    setCurrentItem({
      product: product.name,
      productId: product.id,
      quantity: 1,
      price: product.price,
      searchResults: [],
      isProductSelected: true,
    });
    setShowSuggestions(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.items.length === 0) {
      alert("Adicione pelo menos um item ao orçamento");
      return;
    }

    if (!formData.clientName || !formData.vehicle) {
      alert("Preencha o nome do cliente e o veículo");
      return;
    }

    try {
      const budget = {
        clientName: formData.clientName,
        clientPhone: formData.clientPhone,
        clientEmail: formData.clientEmail,
        vehicle: formData.vehicle,
        plate: formData.plate,
        observations: formData.observations,
        items: formData.items,
        date: new Date().toLocaleDateString("pt-BR"),
        total: formData.items.reduce(
          (sum, item) => sum + (item.subtotal || item.price * item.quantity),
          0
        ),
        status: "Pendente",
      };

      console.log("Criando orçamento:", budget);
      await actions.addBudget(budget);

      // Resetar o formulário
      setFormData({
        clientName: "",
        clientPhone: "",
        clientEmail: "",
        vehicle: "",
        plate: "",
        observations: "",
        items: [],
      });
      setShowForm(false);
      alert("Orçamento criado com sucesso!");
    } catch (error) {
      console.error("Erro ao criar orçamento:", error);
      alert("Erro ao criar orçamento. Tente novamente.");
    }
  };

  const addItem = () => {
    if (!currentItem.productId) {
      alert("Selecione um produto válido da lista de sugestões");
      return;
    }

    if (currentItem.quantity <= 0) {
      alert("A quantidade deve ser maior que zero");
      return;
    }

    const product = state.products.find((p) => p.id === currentItem.productId);

    const newItem = {
      id: Date.now(),
      productId: currentItem.productId,
      name: currentItem.product,
      code: product?.code || "",
      quantity: parseInt(currentItem.quantity),
      price: parseFloat(currentItem.price),
      subtotal: parseInt(currentItem.quantity) * parseFloat(currentItem.price),
    };

    setFormData({
      ...formData,
      items: [...formData.items, newItem],
    });

    // Resetar completamente o estado
    setCurrentItem({
      product: "",
      productId: "",
      quantity: 1,
      price: 0,
      searchResults: [],
      isProductSelected: false,
    });
    setShowSuggestions(false);
  };

  const removeItem = (itemId) => {
    setFormData({
      ...formData,
      items: formData.items.filter((item) => item.id !== itemId),
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Aprovado":
        return "status-approved";
      case "Pendente":
        return "status-pending";
      case "Recusado":
        return "status-rejected";
      default:
        return "status-pending";
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Orçamentos</h1>
        <p>Gerencie orçamentos para seus clientes</p>
      </div>

      <div className="page-actions">
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancelar" : "Novo Orçamento"}
        </button>
      </div>

      {/* Formulário de Novo Orçamento */}
      {showForm && (
        <div className="form-section budget-form-section">
          <div className="budget-header">
            <h3>Novo Orçamento</h3>
            <p>Preencha os dados do cliente e adicione os produtos</p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Dados do Cliente */}
            <div className="budget-section">
              <h4>Dados do Cliente</h4>
              <div className="form-grid">
                <div className="form-group required">
                  <label>Nome do Cliente</label>
                  <input
                    type="text"
                    value={formData.clientName}
                    onChange={(e) =>
                      setFormData({ ...formData, clientName: e.target.value })
                    }
                    placeholder="Digite o nome completo"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Telefone</label>
                  <input
                    type="tel"
                    value={formData.clientPhone}
                    onChange={(e) =>
                      setFormData({ ...formData, clientPhone: e.target.value })
                    }
                    placeholder="(11) 99999-9999"
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.clientEmail}
                    onChange={(e) =>
                      setFormData({ ...formData, clientEmail: e.target.value })
                    }
                    placeholder="cliente@email.com"
                  />
                </div>

                <div className="form-group required">
                  <label>Veículo</label>
                  <input
                    type="text"
                    value={formData.vehicle}
                    onChange={(e) =>
                      setFormData({ ...formData, vehicle: e.target.value })
                    }
                    placeholder="Modelo, ano e versão"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Placa</label>
                  <input
                    type="text"
                    value={formData.plate}
                    onChange={(e) =>
                      setFormData({ ...formData, plate: e.target.value })
                    }
                    placeholder="ABC-1234"
                  />
                </div>
              </div>
            </div>

            {/* Itens do Orçamento */}
            <div className="budget-section">
              <h4>Itens do Orçamento</h4>

              <div className="items-grid">
                <div className="form-group" style={{ position: "relative" }}>
                  <label>Buscar Produto</label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="text"
                      value={currentItem.product}
                      onChange={(e) => {
                        setCurrentItem({
                          ...currentItem,
                          product: e.target.value,
                          productId: "",
                          isProductSelected: false,
                        });
                        setShowSuggestions(true);
                      }}
                      placeholder={
                        currentItem.isProductSelected
                          ? "✅ Produto selecionado - Clique em 'Adicionar'"
                          : "Digite o nome ou código do produto"
                      }
                      style={{
                        background: currentItem.isProductSelected
                          ? "#f0f9ff"
                          : "white",
                        borderColor: currentItem.isProductSelected
                          ? "#28a745"
                          : "#e9ecef",
                        color: currentItem.isProductSelected
                          ? "#28a745"
                          : "#333",
                        fontWeight: currentItem.isProductSelected
                          ? "600"
                          : "normal",
                      }}
                    />

                    {currentItem.isProductSelected && (
                      <div
                        style={{
                          position: "absolute",
                          right: "12px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          background: "#28a745",
                          color: "white",
                          padding: "0.25rem 0.5rem",
                          borderRadius: "4px",
                          fontSize: "0.7rem",
                          fontWeight: "600",
                        }}
                      >
                        ✅ Selecionado
                      </div>
                    )}
                  </div>

                  <small
                    style={{
                      color: "#6c757d",
                      marginTop: "0.5rem",
                      display: "block",
                      fontStyle: "italic",
                    }}
                  >
                    💡 Digite e selecione um produto da lista para adicionar ao
                    orçamento
                  </small>

                  {/* Sugestões */}
                  {showSuggestions &&
                    !currentItem.isProductSelected &&
                    currentItem.product.length > 1 && (
                      <div className="suggestions-dropdown">
                        {currentItem.searchResults.length > 0 ? (
                          currentItem.searchResults.map((product) => (
                            <div
                              key={product.id}
                              className="suggestion-item"
                              onClick={() => selectProduct(product)}
                            >
                              <div className="suggestion-name">
                                {product.name}
                              </div>
                              <div className="suggestion-details">
                                <span className="suggestion-code">
                                  {product.code}
                                </span>
                                <span className="suggestion-price">
                                  R$ {product.price.toFixed(2)}
                                </span>
                                <span className="suggestion-stock">
                                  {product.quantity} em estoque
                                </span>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="suggestion-item no-results">
                            Nenhum produto encontrado para "
                            {currentItem.product}"
                          </div>
                        )}
                      </div>
                    )}
                </div>

                <div className="form-group required">
                  <label>Quantidade</label>
                  <input
                    type="number"
                    value={currentItem.quantity}
                    onChange={(e) =>
                      setCurrentItem({
                        ...currentItem,
                        quantity: e.target.value,
                      })
                    }
                    min="1"
                    required
                  />
                </div>

                <div className="form-group required">
                  <label>Preço Unitário (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={currentItem.price}
                    onChange={(e) =>
                      setCurrentItem({ ...currentItem, price: e.target.value })
                    }
                    min="0"
                    required
                    disabled={currentItem.isProductSelected}
                    style={{
                      background: currentItem.isProductSelected
                        ? "#f8f9fa"
                        : "white",
                      color: currentItem.isProductSelected ? "#495057" : "#333",
                    }}
                  />
                  {currentItem.isProductSelected && (
                    <small
                      style={{
                        color: "#6c757d",
                        marginTop: "0.5rem",
                        display: "block",
                      }}
                    >
                      Preço automático do produto selecionado
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>&nbsp;</label>
                  <button
                    type="button"
                    className="btn btn-primary btn-block"
                    onClick={addItem}
                    style={{ marginTop: "25px", height: "48px" }}
                  >
                    ➕ Adicionar
                  </button>
                </div>
              </div>

              {/* Lista de Itens Adicionados */}
              {formData.items.length > 0 && (
                <div className="items-list">
                  <h5>Itens Adicionados ({formData.items.length})</h5>
                  <div className="table-container">
                    <table className="items-table">
                      <thead>
                        <tr>
                          <th>Produto</th>
                          <th>Código</th>
                          <th>Qtd</th>
                          <th>Preço Unit.</th>
                          <th>Subtotal</th>
                          <th>Ações</th>
                        </tr>
                      </thead>
                      <tbody>
                        {formData.items.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <strong>{item.name}</strong>
                            </td>
                            <td>
                              <span className="product-code">{item.code}</span>
                            </td>
                            <td>{item.quantity}</td>
                            <td>R$ {item.price.toFixed(2)}</td>
                            <td>
                              <strong>R$ {item.subtotal.toFixed(2)}</strong>
                            </td>
                            <td>
                              <button
                                type="button"
                                className="btn btn-sm btn-danger"
                                onClick={() => removeItem(item.id)}
                              >
                                🗑️ Remover
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Total do Orçamento */}
                  <div className="budget-total">
                    <h4>Total do Orçamento</h4>
                    <p className="amount">
                      R${" "}
                      {formData.items
                        .reduce((sum, item) => sum + item.subtotal, 0)
                        .toFixed(2)}
                    </p>
                  </div>
                </div>
              )}

              {formData.items.length === 0 && (
                <div
                  style={{
                    background: "#fff3cd",
                    border: "1px solid #ffeaa7",
                    borderRadius: "8px",
                    padding: "1rem",
                    marginTop: "1rem",
                    textAlign: "center",
                    color: "#856404",
                  }}
                >
                  ⚠️ Adicione pelo menos um item ao orçamento para continuar
                </div>
              )}
            </div>

            {/* Observações */}
            <div className="budget-section observations-section">
              <h4>Observações</h4>
              <div className="form-group">
                <label>Informações Adicionais</label>
                <textarea
                  rows="4"
                  value={formData.observations}
                  onChange={(e) =>
                    setFormData({ ...formData, observations: e.target.value })
                  }
                  placeholder="Observações sobre o serviço, prazo de entrega, garantia, etc."
                />
              </div>
            </div>

            <div className="form-actions">
              <button
                type="submit"
                className="btn btn-form btn-form-primary"
                disabled={
                  formData.items.length === 0 ||
                  !formData.clientName ||
                  !formData.vehicle
                }
              >
                💰 Criar Orçamento
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Orçamentos */}
      <div className="section">
        <h2>Orçamentos ({state.budgets.length})</h2>

        {state.budgets.length === 0 ? (
          <div className="empty-state">
            <p>
              Nenhum orçamento cadastrado. Clique em "Novo Orçamento" para
              começar.
            </p>
          </div>
        ) : (
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Cliente</th>
                  <th>Veículo</th>
                  <th>Data</th>
                  <th>Itens</th>
                  <th>Valor</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {state.budgets.map((budget) => (
                  <tr key={budget.id}>
                    <td>
                      <div>
                        <strong>{budget.clientName}</strong>
                        {budget.clientPhone && <br />}
                        {budget.clientPhone && (
                          <small>{budget.clientPhone}</small>
                        )}
                      </div>
                    </td>
                    <td>
                      <div>
                        {budget.vehicle}
                        {budget.plate && <br />}
                        {budget.plate && <small>{budget.plate}</small>}
                      </div>
                    </td>
                    <td>{budget.date}</td>
                    <td>{budget.items?.length || 0} itens</td>
                    <td>
                      <strong>R$ {budget.total?.toFixed(2) || "0.00"}</strong>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${getStatusColor(
                          budget.status
                        )}`}
                      >
                        {budget.status}
                      </span>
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

export default Orcamentos;
