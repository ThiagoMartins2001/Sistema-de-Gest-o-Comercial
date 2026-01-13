import api from './api';

export interface Product {
    id: number;
    nome: string;
    precoVenda: number;
    quantidadeAtual: number;
}

export interface Receita {
    id: number;
    nome: string;
}

export interface Producao {
    id: number;
    quantidadeProduzida: number;
    dataProducao: string;
    receita: Receita;
}

export interface User {
    username: string;
    role: string;
}

export interface DashboardStats {
    totalProducts: number;
    totalStockValue: number;
    totalRecipes: number;
    totalProductions: number;
    totalUsers: number;
    // Novos campos financeiros
    custoTotalProducoes: number;
    receitaTotalVendas: number;
    lucroTotalEstimado: number;
    // Campos de repartição (porções)
    temReparticao: boolean;
    totalPorcoes: number;
    precoPorPorcao: number; // Preço médio por porção
    alertasNaoLidos: number;
}

export const dashboardService = {
    async getStats(): Promise<DashboardStats> {
        const response = await api.get<DashboardStats>('/dashboard/stats');
        return response.data;
    }
};

