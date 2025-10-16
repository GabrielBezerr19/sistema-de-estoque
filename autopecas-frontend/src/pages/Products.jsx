// src/pages/Products.jsx
import React, { useState } from "react";
import { useApp } from "../contexts/ProductContext";

function Products() {
  const { state, actions } = useApp(); // ← CORRETO: usando actions
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    price: "",
    quantity: "",
    minStock: "50",
    category: "",
  });

  const handleSubmit = async (e) => {
    // ← Adicione async aqui
    e.preventDefault();

    const productData = {
      name: formData.name,
      code: formData.code,
      price: parseFloat(formData.price),
      quantity: parseInt(formData.quantity),
      minStock: parseInt(formData.minStock),
      category: formData.category,
    };

    try {
      if (editingProduct) {
        await actions.updateProduct(editingProduct.id, productData); // ← CORRETO
      } else {
        await actions.addProduct(productData); // ← CORRETO
      }

      setFormData({
        name: "",
        code: "",
        price: "",
        quantity: "",
        minStock: "50",
        category: "",
      });
      setEditingProduct(null);
      setShowForm(false);
    } catch (error) {
      alert("Erro ao salvar produto");
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      code: product.code,
      price: product.price.toString(),
      quantity: product.quantity.toString(),
      minStock: product.minStock.toString(),
      category: product.category || "",
    });
    setShowForm(true);
  };

  const handleDelete = async (productId) => {
    // ← Adicione async aqui
    if (window.confirm("Tem certeza que deseja excluir este produto?")) {
      try {
        await actions.deleteProduct(productId); // ← CORRETO
      } catch (error) {
        alert("Erro ao excluir produto");
      }
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1>Gerenciar Produtos</h1>
        <p>Cadastre e gerencie seu estoque de peças</p>
      </div>

      <div className="page-actions">
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Cancelar" : "Novo Produto"}
        </button>
      </div>

      {/* Formulário */}
      {showForm && (
        <div className="form-section">
          <h3>{editingProduct ? "Editar Produto" : "Novo Produto"}</h3>
          <form onSubmit={handleSubmit} className="product-form">
            <div className="form-grid">
              <div className="form-group required" data-icon="📝">
                <label>Nome do Produto</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="Digite o nome do produto"
                  required
                />
              </div>

              <div className="form-group required" data-icon="🔢">
                <label>Código</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) =>
                    setFormData({ ...formData, code: e.target.value })
                  }
                  placeholder="Código único"
                  required
                />
              </div>

              <div className="form-group required" data-icon="💰">
                <label>Preço (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  placeholder="0.00"
                  min="0"
                  required
                />
              </div>

              <div className="form-group required" data-icon="📦">
                <label>Quantidade em Estoque</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  placeholder="0"
                  min="0"
                  required
                />
              </div>

              <div className="form-group required" data-icon="⚠️">
                <label>Estoque Mínimo</label>
                <input
                  type="number"
                  value={formData.minStock}
                  onChange={(e) =>
                    setFormData({ ...formData, minStock: e.target.value })
                  }
                  placeholder="50"
                  min="1"
                  required
                />
              </div>

              <div className="form-group" data-icon="🏷️">
                <label>Categoria</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  placeholder="Ex: Freios, Motor, Elétrica..."
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-form btn-form-primary">
                {editingProduct
                  ? "📝 Atualizar Produto"
                  : "➕ Cadastrar Produto"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Lista de Produtos */}
      <div className="section">
        <h2>Lista de Produtos ({state.products.length})</h2>

        {state.products.length === 0 ? (
          <div className="empty-state">
            <p>
              Nenhum produto cadastrado. Clique em "Novo Produto" para começar.
            </p>
          </div>
        ) : (
          <div className="products-grid">
            {state.products.map((product) => (
              <div
                key={product.id}
                className={`product-card ${
                  product.quantity < product.minStock ? "low-stock" : ""
                }`}
              >
                <div className="product-header">
                  <h4>{product.name}</h4>
                  <span className="product-code">{product.code}</span>
                </div>

                <div className="product-details">
                  <div className="product-info">
                    <span className="price">R$ {product.price.toFixed(2)}</span>
                    <span
                      className={`stock ${
                        product.quantity < product.minStock
                          ? "critical"
                          : "normal"
                      }`}
                    >
                      {product.quantity} unidades
                    </span>
                  </div>

                  <div className="product-meta">
                    <span>Mín: {product.minStock}</span>
                    {product.category && (
                      <span className="category">{product.category}</span>
                    )}
                  </div>
                </div>

                <div className="product-actions">
                  <button
                    className="btn btn-sm btn-outline"
                    onClick={() => handleEdit(product)}
                  >
                    Editar
                  </button>
                  <button
                    className="btn btn-sm btn-danger"
                    onClick={() => handleDelete(product.id)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;
