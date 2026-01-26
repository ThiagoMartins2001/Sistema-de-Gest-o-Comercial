package CodingTechnology.SistemaDeGestao.dashboard.service;

import CodingTechnology.SistemaDeGestao.Produtos.model.entities.Product;
import CodingTechnology.SistemaDeGestao.Produtos.repository.ProductRepository;
import CodingTechnology.SistemaDeGestao.producao.model.entities.Producao;
import CodingTechnology.SistemaDeGestao.producao.repository.ProducaoRepository;
import CodingTechnology.SistemaDeGestao.receita.model.entities.Receita;
import CodingTechnology.SistemaDeGestao.receita.repository.ReceitaRepository;
import CodingTechnology.SistemaDeGestao.user.repository.UserRepository;
import CodingTechnology.SistemaDeGestao.alerta.repository.AlertaRepository;
import CodingTechnology.SistemaDeGestao.auth.service.AuthenticatedUserService;
import CodingTechnology.SistemaDeGestao.user.model.entities.User;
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
        private final AuthenticatedUserService authenticatedUserService;

        public DashboardStatsDTO getStats() {
                User currentUser = authenticatedUserService.getCurrentUser();

                List<Product> products = productRepository.findAllByUser(currentUser);
                long totalProducts = products.size();
                double totalStockValue = products.stream()
                                .mapToDouble(p -> (p.getQuantidadeAtual() != null ? p.getQuantidadeAtual() : 0) *
                                                (p.getPrecoCompra() != null ? p.getPrecoCompra() : 0))
                                .sum();

                long totalRecipes = receitaRepository.findAllByUser(currentUser).size();
                long totalProductions = producaoRepository.findAllByUser(currentUser).size();
                long totalUsers = userRepository.count();
                long alertasNaoLidos = alertaRepository.countByUserAndLidoFalse(currentUser);

                List<Producao> producoes = producaoRepository.findAllByUser(currentUser);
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

                                if (Boolean.TRUE.equals(receita.getEmReparticao()) && receita.getPrecoPorParte() != null
                                                && receita.getQuantidadePartes() != null) {
                                        temReparticao = true;
                                        int porcoesDestaProducao = receita.getQuantidadePartes() * lotes;
                                        totalPorcoes += porcoesDestaProducao;
                                        receitaTotalVendas += receita.getPrecoPorParte() * porcoesDestaProducao;
                                        somaPrecoPorPorcao += receita.getPrecoPorParte();
                                        qtdReceitasComReparticao++;
                                } else if (receita.getPrecoVenda() != null) {
                                        receitaTotalVendas += receita.getPrecoVenda() * lotes;
                                }
                        }
                }

                double lucroTotalEstimado = receitaTotalVendas - custoTotalProducoes;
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
