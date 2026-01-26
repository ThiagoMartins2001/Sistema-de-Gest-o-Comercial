import api from './api';

export interface Alerta {
    id: number;
    tipo: 'ESTOQUE_BAIXO' | 'ESTOQUE_INSUFICIENTE' | 'PRODUCAO_REGISTRADA';
    mensagem: string;
    produtoId?: number;
    produtoNome?: string;
    dataHora: string;
    lido: boolean;
}

export const alertaService = {
    listarNaoLidos: async (): Promise<Alerta[]> => {
        const response = await api.get('/alertas');
        return response.data;
    },

    contarNaoLidos: async (): Promise<number> => {
        const response = await api.get('/alertas/contagem');
        return response.data.quantidade;
    },

    marcarComoLido: async (id: number): Promise<void> => {
        await api.put(`/alertas/${id}/lido`);
    },

    marcarTodosComoLidos: async (): Promise<void> => {
        await api.put('/alertas/marcar-todos-lidos');
    }
};
