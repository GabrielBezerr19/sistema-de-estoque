// src/services/budgetService.js
import api from "./api";

export const budgetService = {
  async getAll() {
    try {
      const response = await api.get("/budgets");
      return response.data;
    } catch (error) {
      console.error("Erro ao buscar orçamentos:", error);
      throw error;
    }
  },

  async create(budgetData) {
    try {
      const response = await api.post("/budgets", budgetData);
      return response.data;
    } catch (error) {
      console.error("Erro ao criar orçamento:", error);
      throw error;
    }
  },

  async update(id, budgetData) {
    try {
      const response = await api.put(`/budgets/${id}`, budgetData);
      return response.data;
    } catch (error) {
      console.error("Erro ao atualizar orçamento:", error);
      throw error;
    }
  },
};
