package CodingTechnology.SistemaDeGestao.receita.model.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import CodingTechnology.SistemaDeGestao.user.model.entities.User;

@Entity
@Table(name = "receitas")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Receita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "quantidade_padrao_produzida")
    private Integer quantidadePadraoProduzida;

    @Column(name = "preco_venda_sugerido")
    private Double precoVenda;

    @Column(name = "margem_lucro")
    private Double margemLucro;

    @Column(name = "em_reparticao")
    private Boolean emReparticao;

    @Column(name = "quantidade_partes")
    private Integer quantidadePartes;

    @Column(name = "preco_por_parte")
    private Double precoPorParte;

    @Column(name = "data_criacao", nullable = false, updatable = false)
    private LocalDateTime dataCriacao;

    @Column(name = "data_atualizacao")
    private LocalDateTime dataAtualizacao;

    @OneToMany(mappedBy = "receita", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    private List<IngredienteDaReceita> ingredientes = new ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public void adicionarIngrediente(IngredienteDaReceita ingrediente) {
        ingredientes.add(ingrediente);
        ingrediente.setReceita(this);
    }

    public void removerIngrediente(IngredienteDaReceita ingrediente) {
        ingredientes.remove(ingrediente);
        ingrediente.setReceita(null);
    }

    @PrePersist
    protected void onCreate() {
        dataCriacao = LocalDateTime.now();
        dataAtualizacao = LocalDateTime.now();
    }

    @PreUpdate
    protected void onUpdate() {
        dataAtualizacao = LocalDateTime.now();
    }
}
