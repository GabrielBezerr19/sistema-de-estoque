// src/components/Header.jsx
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useApp } from "../contexts/ProductContext";

function Header() {
  const location = useLocation();
  const { state } = useApp();

  const isActive = (path) => location.pathname === path;

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <h1>AutoPeças</h1>
        </div>

        <nav className="nav">
          <Link to="/" className={`nav-link ${isActive("/") ? "active" : ""}`}>
            Dashboard
          </Link>
          <Link
            to="/products"
            className={`nav-link ${isActive("/products") ? "active" : ""}`}
          >
            Produtos
          </Link>
          <Link
            to="/orcamentos"
            className={`nav-link ${isActive("/orcamentos") ? "active" : ""}`}
          >
            Orçamentos
          </Link>
          <Link
            to="/usuarios"
            className={`nav-link ${isActive("/usuarios") ? "active" : ""}`}
          >
            Usuários
          </Link>
          <Link
            to="/perfil"
            className={`nav-link ${isActive("/perfil") ? "active" : ""}`}
          >
            Perfil
          </Link>
        </nav>

        <div className="user-info">
          <span>Bem-vindo, {state.user?.name || "Usuário"}</span>
        </div>
      </div>
    </header>
  );
}

export default Header;
