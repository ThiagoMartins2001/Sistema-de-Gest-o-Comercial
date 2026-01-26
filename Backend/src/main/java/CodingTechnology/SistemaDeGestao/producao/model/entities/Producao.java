package CodingTechnology.SistemaDeGestao.producao.model.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

import CodingTechnology.SistemaDeGestao.receita.model.entities.Receita;
import CodingTechnology.SistemaDeGestao.user.model.entities.User;

@Entity
@Table(name = "producoes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Producao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "receita_id", nullable = false)
    private Receita receita;

    @Column(name = "quantidade_produzida", nullable = false)
    private Integer quantidadeProduzida;

    @Column(name = "quantidade_lotes", nullable = false)
    private Integer quantidadeLotes;

    @Column(name = "custo_total")
    private Double custoTotal;

    @Column(name = "lucro_estimado")
    private Double lucroEstimado;

    @com.fasterxml.jackson.annotation.JsonFormat(shape = com.fasterxml.jackson.annotation.JsonFormat.Shape.STRING, pattern = "yyyy-MM-dd'T'HH:mm:ss")
    @Column(name = "data_producao", nullable = false)
    private LocalDateTime dataProducao;

    @Column(columnDefinition = "TEXT")
    private String observacoes;

    @Column(name = "estoque_descontado", nullable = false)
    @Builder.Default
    private Boolean estoqueDescontado = false;

    @OneToMany(mappedBy = "producao", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @Builder.Default
    @ToString.Exclude
    private java.util.List<ProducaoResultado> resultados = new java.util.ArrayList<>();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    public void adicionarResultado(ProducaoResultado resultado) {
        resultados.add(resultado);
        resultado.setProducao(this);
    }

    public void removerResultado(ProducaoResultado resultado) {
        resultados.remove(resultado);
        resultado.setProducao(null);
    }

    @PrePersist
    protected void onCreate() {
        if (dataProducao == null) {
            dataProducao = LocalDateTime.now();
        }
        if (estoqueDescontado == null) {
            estoqueDescontado = false;
        }
    }
}
