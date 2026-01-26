package CodingTechnology.SistemaDeGestao.receita.service;

import CodingTechnology.SistemaDeGestao.Produtos.model.entities.Product;
import CodingTechnology.SistemaDeGestao.Produtos.repository.ProductRepository;
import CodingTechnology.SistemaDeGestao.receita.model.entities.IngredienteDaReceita;
import CodingTechnology.SistemaDeGestao.receita.model.entities.Receita;
import CodingTechnology.SistemaDeGestao.receita.repository.IngredienteDaReceitaRepository;
import CodingTechnology.SistemaDeGestao.receita.repository.ReceitaRepository;
import CodingTechnology.SistemaDeGestao.auth.service.AuthenticatedUserService;
import CodingTechnology.SistemaDeGestao.user.model.entities.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import CodingTechnology.SistemaDeGestao.receita.DTO.CalculoCustoDTO;
import CodingTechnology.SistemaDeGestao.receita.DTO.ItemCalculoDTO;
import CodingTechnology.SistemaDeGestao.receita.DTO.ResultadoCalculoDTO;

@Service
@RequiredArgsConstructor
public class ReceitaService {

    private final ReceitaRepository receitaRepository;
    private final IngredienteDaReceitaRepository ingredienteDaReceitaRepository;
    private final ProductRepository productRepository;
    private final AuthenticatedUserService authenticatedUserService;

    @Transactional
    public Receita salvarReceita(Receita receita) {
        validarReceita(receita);

        User currentUser = authenticatedUserService.getCurrentUser();
        receita.setUser(currentUser);

        if (receita.getId() == null && receitaRepository.existsByNomeIgnoreCase(receita.getNome())) {
            throw new IllegalArgumentException("Já existe uma receita com o nome: " + receita.getNome());
        }

        if (receita.getIngredientes() != null && !receita.getIngredientes().isEmpty()) {
            for (IngredienteDaReceita ingrediente : receita.getIngredientes()) {
                validarIngrediente(ingrediente);
                ingrediente.setReceita(receita);
            }
        }

        return receitaRepository.save(receita);
    }

    public List<Receita> listarTodasReceitas() {
        User currentUser = authenticatedUserService.getCurrentUser();
        return receitaRepository.findAllComIngredientesByUser(currentUser);
    }

    public Optional<Receita> buscarReceitaPorId(Long id) {
        User currentUser = authenticatedUserService.getCurrentUser();
        return receitaRepository.findByIdComIngredientesAndUser(id, currentUser);
    }

    // Busca receitas por nome (busca parcial)
    public List<Receita> buscarReceitasPorNome(String nome) {
        return receitaRepository.findByNomeContainingIgnoreCase(nome);
    }

    @Transactional
    public Receita atualizarReceita(Long id, Receita receitaAtualizada) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Receita receitaExistente = receitaRepository.findByIdAndUser(id, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("Receita não encontrada com ID: " + id));

        validarReceita(receitaAtualizada);

        validatePrecoVenda(receitaAtualizada);

        receitaExistente.setNome(receitaAtualizada.getNome());
        receitaExistente.setDescricao(receitaAtualizada.getDescricao());
        receitaExistente.setQuantidadePadraoProduzida(receitaAtualizada.getQuantidadePadraoProduzida());
        receitaExistente.setPrecoVenda(receitaAtualizada.getPrecoVenda());
        receitaExistente.setMargemLucro(receitaAtualizada.getMargemLucro());
        receitaExistente.setEmReparticao(receitaAtualizada.getEmReparticao());
        receitaExistente.setQuantidadePartes(receitaAtualizada.getQuantidadePartes());
        receitaExistente.setPrecoPorParte(receitaAtualizada.getPrecoPorParte());

        ingredienteDaReceitaRepository.deleteByReceitaId(id);
        receitaExistente.getIngredientes().clear();

        if (receitaAtualizada.getIngredientes() != null) {
            for (IngredienteDaReceita ingrediente : receitaAtualizada.getIngredientes()) {
                validarIngrediente(ingrediente);
                receitaExistente.adicionarIngrediente(ingrediente);
            }
        }

        return receitaRepository.save(receitaExistente);
    }

    @Transactional
    public void excluirReceita(Long id) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Receita receita = receitaRepository.findByIdAndUser(id, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("Receita não encontrada com ID: " + id));
        receitaRepository.delete(receita);
    }

    // Valida os dados básicos de uma receita
    private void validarReceita(Receita receita) {
        if (receita.getNome() == null || receita.getNome().isBlank()) {
            throw new IllegalArgumentException("O nome da receita é obrigatório.");
        }
        if (receita.getQuantidadePadraoProduzida() != null && receita.getQuantidadePadraoProduzida() <= 0) {
            throw new IllegalArgumentException("A quantidade padrão produzida deve ser maior que zero.");
        }
    }

    private void validarIngrediente(IngredienteDaReceita ingrediente) {
        Product produto = null;

        if (ingrediente.getProduto() == null) {
            throw new IllegalArgumentException(
                    "O produto do ingrediente é obrigatório. Informe o ID ou o nome do produto.");
        }

        if (ingrediente.getProduto().getId() != null) {
            produto = productRepository.findById(ingrediente.getProduto().getId())
                    .orElse(null);
        }

        if (produto == null && ingrediente.getProduto().getNome() != null
                && !ingrediente.getProduto().getNome().isBlank()) {
            List<Product> produtosEncontrados = productRepository
                    .findAllByNomeIgnoreCase(ingrediente.getProduto().getNome());

            if (produtosEncontrados.isEmpty()) {
                produto = null;
            } else if (produtosEncontrados.size() == 1) {
                produto = produtosEncontrados.get(0);
            } else {
                throw new IllegalArgumentException(
                        String.format(
                                "Encontrados %d produtos com o nome '%s'. Por favor, use o ID do produto para identificar corretamente. IDs encontrados: %s",
                                produtosEncontrados.size(),
                                ingrediente.getProduto().getNome(),
                                produtosEncontrados.stream()
                                        .map(p -> p.getId().toString())
                                        .collect(Collectors.joining(", "))));
            }
        }

        if (produto == null) {
            String identificador = ingrediente.getProduto().getId() != null
                    ? "ID: " + ingrediente.getProduto().getId()
                    : "nome: " + ingrediente.getProduto().getNome();
            throw new IllegalArgumentException(
                    "Produto não encontrado com " + identificador
                            + ". Verifique se o produto existe na lista de produtos cadastrados.");
        }

        ingrediente.setProduto(produto);

        if (ingrediente.getQuantidadeNecessaria() == null || ingrediente.getQuantidadeNecessaria() <= 0) {
            throw new IllegalArgumentException("A quantidade necessária do ingrediente deve ser maior que zero.");
        }

        if (ingrediente.getUnidadeMedida() == null) {
            throw new IllegalArgumentException("A unidade de medida do ingrediente é obrigatória.");
        }
    }

    private void validatePrecoVenda(Receita receita) {
        if (receita.getPrecoVenda() != null && receita.getPrecoVenda() < 0) {
            throw new IllegalArgumentException("O preço de venda sugerido não pode ser negativo.");
        }
    }

    // Calcula o custo previsto baseado nos ingredientes informados
    public ResultadoCalculoDTO calcularCustoPrevisao(CalculoCustoDTO dto) {
        double custoTotal = 0.0;

        if (dto.getIngredientes() != null) {
            for (ItemCalculoDTO item : dto.getIngredientes()) {
                if (item.getProdutoId() == null || item.getQuantidade() == null || item.getUnidadeMedida() == null) {
                    continue;
                }

                Product produto = productRepository.findById(item.getProdutoId()).orElse(null);

                if (produto != null && produto.getPrecoCompra() != null) {
                    try {
                        double quantidadeConvertida = 0.0;
                        boolean conversionStandardPossible = true;

                        if (item.getUnidadeMedida() != produto.getUnidadeMedida()) {
                            if (item.getUnidadeMedida() == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.UN
                                    || produto
                                            .getUnidadeMedida() == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.UN) {
                                conversionStandardPossible = false;
                            }
                        }

                        if (conversionStandardPossible) {
                            quantidadeConvertida = item.getUnidadeMedida()
                                    .converterPara(produto.getUnidadeMedida(), item.getQuantidade());
                        } else {
                            Double pesoUnitario = produto.getPesoPorUnidade();
                            if (pesoUnitario != null && pesoUnitario > 0) {
                                if (item.getUnidadeMedida() == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.UN) {
                                    quantidadeConvertida = item.getQuantidade() * pesoUnitario;
                                } else if (produto
                                        .getUnidadeMedida() == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.UN) {
                                    double qtdBase = item.getQuantidade();
                                    if (this.isWeight(item.getUnidadeMedida()))
                                        qtdBase = convertToKG(item.getUnidadeMedida(), item.getQuantidade());
                                    else if (this.isVolume(item.getUnidadeMedida()))
                                        qtdBase = convertToL(item.getUnidadeMedida(), item.getQuantidade());

                                    quantidadeConvertida = qtdBase / pesoUnitario;
                                } else {
                                    quantidadeConvertida = item.getQuantidade();
                                }
                            } else {
                                quantidadeConvertida = item.getUnidadeMedida()
                                        .converterPara(produto.getUnidadeMedida(), item.getQuantidade());
                            }
                        }

                        double precoUnitarioReal = produto.getPrecoCompra();
                        if (produto.getPesoPorUnidade() != null && produto.getPesoPorUnidade() > 0) {
                            precoUnitarioReal = produto.getPrecoCompra() / produto.getPesoPorUnidade();
                        }

                        custoTotal += quantidadeConvertida * precoUnitarioReal;
                    } catch (Exception e) {
                        System.err.println("Erro ao converter unidade para cálculo de custo: " + e.getMessage());
                    }
                }
            }
        }

        Double precoSugerido = 0.0;
        if (dto.getMargemLucro() != null) {
            precoSugerido = custoTotal * (1 + (dto.getMargemLucro() / 100));
        }

        Double precoPorParte = 0.0;
        Integer partes = dto.getQuantidadePartes();
        if (partes != null && partes > 0 && precoSugerido > 0) {
            precoPorParte = precoSugerido / partes;
        }

        return new ResultadoCalculoDTO(custoTotal, precoSugerido, precoPorParte);
    }

    private boolean isWeight(CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida u) {
        return u == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.KG ||
                u == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.G ||
                u == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.MG;
    }

    private boolean isVolume(CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida u) {
        return u == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.L ||
                u == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.ML;
    }

    private double convertToKG(CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida u, double val) {
        if (u == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.G)
            return val / 1000;
        if (u == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.MG)
            return val / 1000000;
        return val;
    }

    private double convertToL(CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida u, double val) {
        if (u == CodingTechnology.SistemaDeGestao.Produtos.model.enums.UnidadeMedida.ML)
            return val / 1000;
        return val;
    }
}