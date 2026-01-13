package CodingTechnology.SistemaDeGestao.dashboard.service;

import CodingTechnology.SistemaDeGestao.Produtos.model.entities.Product;
import CodingTechnology.SistemaDeGestao.Produtos.repository.ProductRepository;
import CodingTechnology.SistemaDeGestao.producao.model.entities.Producao;
import CodingTechnology.SistemaDeGestao.producao.repository.ProducaoRepository;
import CodingTechnology.SistemaDeGestao.receita.model.entities.Receita;
import CodingTechnology.SistemaDeGestao.receita.repository.ReceitaRepository;
import CodingTechnology.SistemaDeGestao.user.repository.UserRepository;
import CodingTechnology.SistemaDeGestao.alerta.repository.AlertaRepository;
import CodingTechnology.SistemaDeGestao.dashboard.DTO.DashboardStatsDTO;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;
import java.util.List;

@Service
@RequiredArgsConstructor
public class DashboardService {
        private final ProductRepository productRepository;
        private final ReceitaRepository receitaRepository;
        private final ProducaoRepository producaoRepository;
        private final UserRepository userRepository;
        private final AlertaRepository alertaRepository;

        public DashboardStatsDTO getStats() {
                List<Product> products = productRepository.findAll();
                long totalProducts = products.size();
                double totalStockValue = products.stream()
                                .mapToDouble(p -> (p.getQuantidadeAtual() != null ? p.getQuantidadeAtual() : 0) *
                                                (p.getPrecoCompra() != null ? p.getPrecoCompra() : 0))
                                .sum();

                long totalRecipes = receitaRepository.count();
                long totalProductions = producaoRepository.count();
                long totalUsers = userRepository.count();
                long alertasNaoLidos = alertaRepository.countByLidoFalse();

                // Calcular totais financeiros das produções
                List<Producao> producoes = producaoRepository.findAll();
                double custoTotalProducoes = 0.0;
                double receitaTotalVendas = 0.0;
                boolean temReparticao = false;
                int totalPorcoes = 0;
                double somaPrecoPorPorcao = 0.0;
                int qtdReceitasComReparticao = 0;

                for (Producao producao : producoes) {
                        if (producao.getCustoTotal() != null) {
                                custoTotalProducoes += producao.getCustoTotal();
                        }

                        Receita receita = producao.getReceita();
                        if (receita != null && producao.getQuantidadeLotes() != null) {
                                int lotes = producao.getQuantidadeLotes();

                                // Se tem repartição, usar precoPorParte * quantidadePartes * lotes
                                if (Boolean.TRUE.equals(receita.getEmReparticao()) && receita.getPrecoPorParte() != null
                                                && receita.getQuantidadePartes() != null) {
                                        temReparticao = true;
                                        int porcoesDestaProducao = receita.getQuantidadePartes() * lotes;
                                        totalPorcoes += porcoesDestaProducao;
                                        receitaTotalVendas += receita.getPrecoPorParte() * porcoesDestaProducao;
                                        // Acumular preço por porção para média
                                        somaPrecoPorPorcao += receita.getPrecoPorParte();
                                        qtdReceitasComReparticao++;
                                } else if (receita.getPrecoVenda() != null) {
                                        // Preço de venda normal * lotes
                                        receitaTotalVendas += receita.getPrecoVenda() * lotes;
                                }
                        }
                }

                double lucroTotalEstimado = receitaTotalVendas - custoTotalProducoes;
                // Preço médio por porção (se houver repartição)
                double precoPorPorcao = qtdReceitasComReparticao > 0 ? somaPrecoPorPorcao / qtdReceitasComReparticao
                                : 0.0;

                return DashboardStatsDTO.builder()
                                .totalProducts(totalProducts)
                                .totalStockValue(totalStockValue)
                                .totalRecipes(totalRecipes)
                                .totalProductions(totalProductions)
                                .totalUsers(totalUsers)
                                .custoTotalProducoes(custoTotalProducoes)
                                .receitaTotalVendas(receitaTotalVendas)
                                .lucroTotalEstimado(lucroTotalEstimado)
                                .temReparticao(temReparticao)
                                .totalPorcoes(totalPorcoes)
                                .precoPorPorcao(precoPorPorcao)
                                .alertasNaoLidos(alertasNaoLidos)
                                .build();
        }
}
