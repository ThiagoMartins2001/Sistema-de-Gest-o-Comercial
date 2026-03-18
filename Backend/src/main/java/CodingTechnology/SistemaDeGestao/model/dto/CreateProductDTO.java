package CodingTechnology.SistemaDeGestao.model.dto;

import lombok.Data;

import CodingTechnology.SistemaDeGestao.model.enums.UnidadeMedida;

@Data
public class CreateProductDTO {
    private String nome;

    private UnidadeMedida unidadeMedida;
    private Double quantidadeInicial;
    private Double quantidadeAtual;
    private Double precoCompra;
    private Double precoVenda;
    private Double pesoPorUnidade;
}

