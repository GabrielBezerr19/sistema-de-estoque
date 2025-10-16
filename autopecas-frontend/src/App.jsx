// src/App.jsx
import React from "react";
import Usuarios from "./pages/Usuarios";
import { AppProvider } from "./contexts/ProductContext";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Orcamentos from "./pages/Orcamentos";
import Perfil from "./pages/Perfil";
import Login from "./pages/Login";
import "./styles/globals.css"; // ← Verifique se esta linha existe

function App() {
  return (
    <AppProvider>
      <Router>
        <div className="app">
          <Header />
          <main className="main-content">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/orcamentos" element={<Orcamentos />} />
              <Route path="/perfil" element={<Perfil />} />
              <Route path="/usuarios" element={<Usuarios />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
