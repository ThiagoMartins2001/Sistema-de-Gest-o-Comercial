package CodingTechnology.SistemaDeGestao.model.dto;

import lombok.Data;
import java.util.List;

@Data
public class CalculoCustoDTO {
    private List<ItemCalculoDTO> ingredientes;
    private Double margemLucro; // Porcentagem opcional para simulaÃ§Ã£o
    private Integer quantidadePartes; // Opcional, para cÃ¡lculo de porÃ§Ãµes
}

