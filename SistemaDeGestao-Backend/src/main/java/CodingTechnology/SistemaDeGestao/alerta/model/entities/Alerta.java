package CodingTechnology.SistemaDeGestao.alerta.model.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

import CodingTechnology.SistemaDeGestao.user.model.entities.User;

@Entity
@Table(name = "alertas")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Alerta {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private TipoAlerta tipo;

    @Column(nullable = false, length = 500)
    private String mensagem;

    @Column(name = "produto_id")
    private Long produtoId;

    @Column(name = "produto_nome")
    private String produtoNome;

    @Column(name = "data_hora", nullable = false)
    private LocalDateTime dataHora;

    @Column(nullable = false)
    @Builder.Default
    private Boolean lido = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @PrePersist
    protected void onCreate() {
        if (dataHora == null) {
            dataHora = LocalDateTime.now();
        }
    }

    public enum TipoAlerta {
        ESTOQUE_BAIXO,
        ESTOQUE_INSUFICIENTE,
        PRODUCAO_REGISTRADA
    }
}
