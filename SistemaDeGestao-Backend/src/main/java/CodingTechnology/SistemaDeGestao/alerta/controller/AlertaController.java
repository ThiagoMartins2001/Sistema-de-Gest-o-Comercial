package CodingTechnology.SistemaDeGestao.alerta.controller;

import CodingTechnology.SistemaDeGestao.alerta.model.entities.Alerta;
import CodingTechnology.SistemaDeGestao.alerta.service.AlertaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/alertas")
@RequiredArgsConstructor
public class AlertaController {

    private final AlertaService alertaService;

    @GetMapping
    public ResponseEntity<List<Alerta>> listarNaoLidos() {
        return ResponseEntity.ok(alertaService.listarNaoLidos());
    }

    @GetMapping("/contagem")
    public ResponseEntity<Map<String, Long>> contarNaoLidos() {
        long count = alertaService.contarNaoLidos();
        return ResponseEntity.ok(Map.of("quantidade", count));
    }

    @PutMapping("/{id}/lido")
    public ResponseEntity<Void> marcarComoLido(@PathVariable Long id) {
        alertaService.marcarComoLido(id);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/marcar-todos-lidos")
    public ResponseEntity<Void> marcarTodosComoLidos() {
        alertaService.marcarTodosComoLidos();
        return ResponseEntity.ok().build();
    }
}
