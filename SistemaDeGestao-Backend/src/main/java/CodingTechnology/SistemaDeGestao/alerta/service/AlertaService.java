package CodingTechnology.SistemaDeGestao.alerta.service;

import CodingTechnology.SistemaDeGestao.alerta.model.entities.Alerta;
import CodingTechnology.SistemaDeGestao.alerta.model.entities.Alerta.TipoAlerta;
import CodingTechnology.SistemaDeGestao.alerta.repository.AlertaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AlertaService {

    private final AlertaRepository alertaRepository;

    public List<Alerta> listarNaoLidos() {
        return alertaRepository.findByLidoFalseOrderByDataHoraDesc();
    }

    public long contarNaoLidos() {
        return alertaRepository.countByLidoFalse();
    }

    @Transactional
    public Alerta criarAlertaEstoqueBaixo(Long produtoId, String produtoNome, String mensagem) {
        Alerta alerta = Alerta.builder()
                .tipo(TipoAlerta.ESTOQUE_BAIXO)
                .produtoId(produtoId)
                .produtoNome(produtoNome)
                .mensagem(mensagem)
                .lido(false)
                .build();
        return alertaRepository.save(alerta);
    }

    @Transactional
    public Alerta criarAlertaEstoqueInsuficiente(Long produtoId, String produtoNome, String mensagem) {
        Alerta alerta = Alerta.builder()
                .tipo(TipoAlerta.ESTOQUE_INSUFICIENTE)
                .produtoId(produtoId)
                .produtoNome(produtoNome)
                .mensagem(mensagem)
                .lido(false)
                .build();
        return alertaRepository.save(alerta);
    }

    @Transactional
    public void marcarComoLido(Long id) {
        alertaRepository.findById(id).ifPresent(alerta -> {
            alerta.setLido(true);
            alertaRepository.save(alerta);
        });
    }

    @Transactional
    public void marcarTodosComoLidos() {
        List<Alerta> naoLidos = alertaRepository.findByLidoFalseOrderByDataHoraDesc();
        naoLidos.forEach(alerta -> alerta.setLido(true));
        alertaRepository.saveAll(naoLidos);
    }
}