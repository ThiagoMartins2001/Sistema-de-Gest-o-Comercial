package CodingTechnology.SistemaDeGestao.alerta.service;

import CodingTechnology.SistemaDeGestao.alerta.model.entities.Alerta;
import CodingTechnology.SistemaDeGestao.alerta.model.entities.Alerta.TipoAlerta;
import CodingTechnology.SistemaDeGestao.alerta.repository.AlertaRepository;
import CodingTechnology.SistemaDeGestao.auth.service.AuthenticatedUserService;
import CodingTechnology.SistemaDeGestao.user.model.entities.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AlertaService {

    private final AlertaRepository alertaRepository;
    private final AuthenticatedUserService authenticatedUserService;

    public List<Alerta> listarNaoLidos() {
        User currentUser = authenticatedUserService.getCurrentUser();
        return alertaRepository.findByUserAndLidoFalseOrderByDataHoraDesc(currentUser);
    }

    public long contarNaoLidos() {
        User currentUser = authenticatedUserService.getCurrentUser();
        return alertaRepository.countByUserAndLidoFalse(currentUser);
    }

    @Transactional
    public Alerta criarAlertaEstoqueBaixo(Long produtoId, String produtoNome, String mensagem) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Alerta alerta = Alerta.builder()
                .tipo(TipoAlerta.ESTOQUE_BAIXO)
                .produtoId(produtoId)
                .produtoNome(produtoNome)
                .mensagem(mensagem)
                .lido(false)
                .user(currentUser)
                .build();
        return alertaRepository.save(alerta);
    }

    @Transactional
    public Alerta criarAlertaEstoqueInsuficiente(Long produtoId, String produtoNome, String mensagem) {
        User currentUser = authenticatedUserService.getCurrentUser();
        Alerta alerta = Alerta.builder()
                .tipo(TipoAlerta.ESTOQUE_INSUFICIENTE)
                .produtoId(produtoId)
                .produtoNome(produtoNome)
                .mensagem(mensagem)
                .lido(false)
                .user(currentUser)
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
        User currentUser = authenticatedUserService.getCurrentUser();
        List<Alerta> naoLidos = alertaRepository.findByUserAndLidoFalseOrderByDataHoraDesc(currentUser);
        naoLidos.forEach(alerta -> alerta.setLido(true));
        alertaRepository.saveAll(naoLidos);
    }
}
