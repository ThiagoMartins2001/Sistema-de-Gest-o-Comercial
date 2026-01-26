package CodingTechnology.SistemaDeGestao.dashboard.DTO;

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

    // Campos financeiros de produção
    private double custoTotalProducoes;
    private double receitaTotalVendas;
    private double lucroTotalEstimado;

    // Campos de repartição (porções)
    private boolean temReparticao;
    private int totalPorcoes;
    private double precoPorPorcao; // Preço médio por porção

    // Contagem de alertas não lidos
    private long alertasNaoLidos;
}
