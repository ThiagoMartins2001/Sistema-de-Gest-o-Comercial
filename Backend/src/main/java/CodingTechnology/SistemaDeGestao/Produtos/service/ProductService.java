package CodingTechnology.SistemaDeGestao.Produtos.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import CodingTechnology.SistemaDeGestao.Produtos.model.entities.Product;
import CodingTechnology.SistemaDeGestao.Produtos.repository.ProductRepository;
import CodingTechnology.SistemaDeGestao.auth.service.AuthenticatedUserService;
import CodingTechnology.SistemaDeGestao.user.model.entities.User;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public Product saveProduct(Product product) {
        if (product.getNome() == null || product.getNome().isBlank()) {
            throw new IllegalArgumentException("O nome do produto é obrigatório.");
        }

        if (product.getUnidadeMedida() == null) {
            throw new IllegalArgumentException("A unidade de medida é obrigatória.");
        }

        // Associa ao usuário logado
        User currentUser = authenticatedUserService.getCurrentUser();
        product.setUser(currentUser);

        return productRepository.save(product);
    }

    public List<Product> getAllProducts() {
        User currentUser = authenticatedUserService.getCurrentUser();
        return productRepository.findAllByUser(currentUser);
    }

    public Optional<Product> getProductById(Long id) {
        User currentUser = authenticatedUserService.getCurrentUser();
        return productRepository.findByIdAndUser(id, currentUser);
    }

    public void deleteProductById(Long id) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Product product = productRepository.findByIdAndUser(id, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com ID: " + id));
        productRepository.delete(product);
    }

    public void deleteAllProductsAndResetId() {
        User currentUser = authenticatedUserService.getCurrentUser();
        List<Product> userProducts = productRepository.findAllByUser(currentUser);
        productRepository.deleteAll(userProducts);
    }

    @Transactional
    public void descontarEstoque(Long produtoId, Double quantidadeDescontar) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Product produto = productRepository.findByIdAndUser(produtoId, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com ID: " + produtoId));

        if (produto.getQuantidadeAtual() == null) {
            produto.setQuantidadeAtual(0.0);
        }

        if (quantidadeDescontar <= 0) {
            throw new IllegalArgumentException("A quantidade a descontar deve ser maior que zero.");
        }

        double novaQuantidade = produto.getQuantidadeAtual() - quantidadeDescontar;

        if (novaQuantidade < 0) {
            throw new IllegalArgumentException(
                    String.format("Estoque insuficiente. Disponível: %.2f %s, Necessário: %.2f %s",
                            produto.getQuantidadeAtual(),
                            produto.getUnidadeMedida(),
                            quantidadeDescontar,
                            produto.getUnidadeMedida()));
        }

        produto.setQuantidadeAtual(novaQuantidade);
        productRepository.save(produto);
    }

    @Transactional
    public void adicionarEstoque(Long produtoId, Double quantidadeAdicionar) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Product produto = productRepository.findByIdAndUser(produtoId, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com ID: " + produtoId));

        if (produto.getQuantidadeAtual() == null) {
            produto.setQuantidadeAtual(0.0);
        }

        if (quantidadeAdicionar <= 0) {
            throw new IllegalArgumentException("A quantidade a adicionar deve ser maior que zero.");
        }

        produto.setQuantidadeAtual(produto.getQuantidadeAtual() + quantidadeAdicionar);
        productRepository.save(produto);
    }

    public Product updateProduct(Long id, Product updatedProduct) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Product existingProduct = productRepository.findByIdAndUser(id, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("Produto não encontrado com ID: " + id));

        existingProduct.setNome(updatedProduct.getNome());
        existingProduct.setUnidadeMedida(updatedProduct.getUnidadeMedida());
        existingProduct.setPrecoCompra(updatedProduct.getPrecoCompra());
        existingProduct.setPrecoVenda(updatedProduct.getPrecoVenda());
        existingProduct.setPesoPorUnidade(updatedProduct.getPesoPorUnidade());

        if (updatedProduct.getQuantidadeAtual() != null) {
            existingProduct.setQuantidadeAtual(updatedProduct.getQuantidadeAtual());
        }

        return productRepository.save(existingProduct);
    }
}
