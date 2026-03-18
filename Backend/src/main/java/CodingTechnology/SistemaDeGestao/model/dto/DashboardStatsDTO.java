package CodingTechnology.SistemaDeGestao.model.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class DashboardStatsDTO {
    private long totalProducts;
    private double totalStockValue;
    private long totalRecipes;
    private long totalProductions;
    private long totalUsers;

    // Campos financeiros de produÃ§Ã£o
    private double custoTotalProducoes;
    private double receitaTotalVendas;
    private double lucroTotalEstimado;

    // Campos de repartiÃ§Ã£o (porÃ§Ãµes)
    private boolean temReparticao;
    private int totalPorcoes;
    private double precoPorPorcao; // PreÃ§o mÃ©dio por porÃ§Ã£o

    // Contagem de alertas nÃ£o lidos
    private long alertasNaoLidos;
}

