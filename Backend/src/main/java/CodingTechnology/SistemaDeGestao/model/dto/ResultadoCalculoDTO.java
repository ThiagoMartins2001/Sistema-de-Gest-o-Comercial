package CodingTechnology.SistemaDeGestao.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class ResultadoCalculoDTO {
    private Double custoTotal;
    private Double precoSugerido;
    private Double precoPorParte;
}

