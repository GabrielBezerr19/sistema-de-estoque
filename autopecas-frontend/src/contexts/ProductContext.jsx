// src/contexts/ProductContext.jsx
import React, { createContext, useContext, useReducer, useEffect } from "react";

const ProductContext = createContext();

const initialState = {
  products: [],
  budgets: [],
  users: [], // ← NOVO: Array de usuários
  loading: false,
  error: null,
  user: null, // usuário logado atualmente
};

const appReducer = (state, action) => {
  switch (action.type) {
    case "SET_LOADING":
      return { ...state, loading: action.payload };

    case "SET_PRODUCTS":
      return {
        ...state,
        products: action.payload,
        loading: false,
      };

    case "ADD_PRODUCT":
      const newProducts = [...state.products, action.payload];
      return {
        ...state,
        products: newProducts,
      };

    case "UPDATE_PRODUCT":
      return {
        ...state,
        products: state.products.map((product) =>
          product.id === action.payload.id ? action.payload : product
        ),
      };

    case "DELETE_PRODUCT":
      return {
        ...state,
        products: state.products.filter(
          (product) => product.id !== action.payload
        ),
      };

    case "SET_BUDGETS":
      return { ...state, budgets: action.payload };

    case "ADD_BUDGET":
      const newBudgets = [...state.budgets, action.payload];
      return {
        ...state,
        budgets: newBudgets,
      };

    // NOVOS CASOS PARA USUÁRIOS
    case "SET_USERS":
      return { ...state, users: action.payload };

    case "ADD_USER":
      const newUsers = [...state.users, action.payload];
      return {
        ...state,
        users: newUsers,
      };

    case "UPDATE_USER":
      return {
        ...state,
        users: state.users.map((user) =>
          user.id === action.payload.id ? action.payload : user
        ),
      };

    case "TOGGLE_USER_STATUS":
      return {
        ...state,
        users: state.users.map((user) =>
          user.id === action.payload
            ? { ...user, status: user.status === "ativo" ? "inativo" : "ativo" }
            : user
        ),
      };

    case "SET_USER":
      return {
        ...state,
        user: action.payload,
      };

    case "SET_ERROR":
      return {
        ...state,
        error: action.payload,
        loading: false,
      };

    default:
      return state;
  }
};

export const AppProvider = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // ✅ CARREGAR DADOS DO LOCALSTORAGE AO INICIAR
  useEffect(() => {
    console.log("Carregando dados do localStorage...");

    const savedProducts = localStorage.getItem("autopecas-products");
    const savedBudgets = localStorage.getItem("autopecas-budgets");
    const savedUsers = localStorage.getItem("autopecas-users"); // ← NOVO
    const savedUser = localStorage.getItem("autopecas-user");

    if (savedProducts) {
      console.log(
        "Produtos encontrados no localStorage:",
        JSON.parse(savedProducts).length
      );
      dispatch({ type: "SET_PRODUCTS", payload: JSON.parse(savedProducts) });
    } else {
      console.log("Nenhum produto encontrado no localStorage");
    }

    if (savedBudgets) {
      console.log(
        "Orçamentos encontrados no localStorage:",
        JSON.parse(savedBudgets).length
      );
      dispatch({ type: "SET_BUDGETS", payload: JSON.parse(savedBudgets) });
    }

    if (savedUsers) {
      // ← NOVO
      console.log(
        "Usuários encontrados no localStorage:",
        JSON.parse(savedUsers).length
      );
      dispatch({ type: "SET_USERS", payload: JSON.parse(savedUsers) });
    }

    if (savedUser) {
      console.log("Usuário logado encontrado no localStorage");
      dispatch({ type: "SET_USER", payload: JSON.parse(savedUser) });
    }
  }, []);

  // ✅ SALVAR PRODUTOS NO LOCALSTORAGE
  useEffect(() => {
    console.log("Salvando produtos no localStorage:", state.products.length);
    localStorage.setItem("autopecas-products", JSON.stringify(state.products));
  }, [state.products]);

  // ✅ SALVAR ORÇAMENTOS NO LOCALSTORAGE
  useEffect(() => {
    console.log("Salvando orçamentos no localStorage:", state.budgets.length);
    localStorage.setItem("autopecas-budgets", JSON.stringify(state.budgets));
  }, [state.budgets]);

  // ✅ SALVAR USUÁRIOS NO LOCALSTORAGE - NOVO
  useEffect(() => {
    console.log("Salvando usuários no localStorage:", state.users.length);
    localStorage.setItem("autopecas-users", JSON.stringify(state.users));
  }, [state.users]);

  // ✅ SALVAR USUÁRIO LOGADO NO LOCALSTORAGE
  useEffect(() => {
    if (state.user) {
      console.log("Salvando usuário logado no localStorage");
      localStorage.setItem("autopecas-user", JSON.stringify(state.user));
    }
  }, [state.user]);

  // Ações
  const actions = {
    // Produtos
    async addProduct(productData) {
      try {
        const newProduct = {
          ...productData,
          id: Date.now(),
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: "ADD_PRODUCT", payload: newProduct });
        console.log("Produto adicionado:", newProduct);
        return newProduct;
      } catch (error) {
        console.error("Erro em addProduct:", error);
        dispatch({ type: "SET_ERROR", payload: "Erro ao adicionar produto" });
        throw error;
      }
    },

    async updateProduct(id, productData) {
      try {
        const updatedProduct = { ...productData, id };
        dispatch({ type: "UPDATE_PRODUCT", payload: updatedProduct });
        console.log("Produto atualizado:", updatedProduct);
        return updatedProduct;
      } catch (error) {
        console.error("Erro em updateProduct:", error);
        dispatch({ type: "SET_ERROR", payload: "Erro ao atualizar produto" });
        throw error;
      }
    },

    async deleteProduct(id) {
      try {
        dispatch({ type: "DELETE_PRODUCT", payload: id });
        console.log("Produto deletado:", id);
      } catch (error) {
        console.error("Erro em deleteProduct:", error);
        dispatch({ type: "SET_ERROR", payload: "Erro ao deletar produto" });
        throw error;
      }
    },

    // Orçamentos
    async addBudget(budgetData) {
      try {
        const newBudget = {
          ...budgetData,
          id: Date.now(),
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: "ADD_BUDGET", payload: newBudget });
        console.log("Orçamento adicionado:", newBudget);
        return newBudget;
      } catch (error) {
        console.error("Erro em addBudget:", error);
        dispatch({ type: "SET_ERROR", payload: "Erro ao criar orçamento" });
        throw error;
      }
    },

    // NOVAS AÇÕES PARA USUÁRIOS
    async addUser(userData) {
      try {
        // Verificar se email já existe
        const existingUser = state.users.find(
          (user) => user.email === userData.email
        );
        if (existingUser) {
          throw new Error("Já existe um usuário com este email");
        }

        const newUser = {
          ...userData,
          id: Date.now(),
          createdAt: new Date().toISOString(),
        };
        dispatch({ type: "ADD_USER", payload: newUser });
        console.log("Usuário adicionado:", newUser);
        return newUser;
      } catch (error) {
        console.error("Erro em addUser:", error);
        dispatch({ type: "SET_ERROR", payload: error.message });
        throw error;
      }
    },

    async updateUser(id, userData) {
      try {
        const updatedUser = { ...userData, id };
        dispatch({ type: "UPDATE_USER", payload: updatedUser });
        console.log("Usuário atualizado:", updatedUser);
        return updatedUser;
      } catch (error) {
        console.error("Erro em updateUser:", error);
        dispatch({ type: "SET_ERROR", payload: "Erro ao atualizar usuário" });
        throw error;
      }
    },

    async toggleUserStatus(userId) {
      try {
        dispatch({ type: "TOGGLE_USER_STATUS", payload: userId });
        console.log("Status do usuário alterado:", userId);
      } catch (error) {
        console.error("Erro em toggleUserStatus:", error);
        dispatch({
          type: "SET_ERROR",
          payload: "Erro ao alterar status do usuário",
        });
        throw error;
      }
    },

    // Autenticação
    async login(credentials) {
      try {
        // Simulação de login - em um sistema real, isso viria de uma API
        const user = {
          id: 1,
          name: "Administrador",
          email: credentials.email,
          company: "AutoPeças Ltda",
          role: "admin", // ← NOVO: Adicionado role
          status: "ativo",
        };
        dispatch({ type: "SET_USER", payload: user });
        console.log("Usuário logado:", user);
        return { user };
      } catch (error) {
        console.error("Erro em login:", error);
        dispatch({ type: "SET_ERROR", payload: "Erro no login" });
        throw error;
      }
    },

    logout() {
      dispatch({ type: "SET_USER", payload: null });
      dispatch({ type: "SET_PRODUCTS", payload: [] });
      dispatch({ type: "SET_BUDGETS", payload: [] });
      dispatch({ type: "SET_USERS", payload: [] }); // ← NOVO
      localStorage.removeItem("autopecas-user");
      localStorage.removeItem("autopecas-products");
      localStorage.removeItem("autopecas-budgets");
      localStorage.removeItem("autopecas-users"); // ← NOVO
      console.log("Usuário deslogado");
    },
  };

  return (
    <ProductContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </ProductContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(ProductContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
