package CodingTechnology.SistemaDeGestao.controller;

import CodingTechnology.SistemaDeGestao.model.entity.Producao;
import CodingTechnology.SistemaDeGestao.service.ProducaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/producoes")
@RequiredArgsConstructor
public class ProducaoController {

    private final ProducaoService producaoService;

    // Registra uma nova produÃ§Ã£o e desconta automaticamente o estoque
    @PostMapping("/registrar")
    public ResponseEntity<?> registrarProducao(@RequestBody Producao producao) {
        try {
            Producao producaoRegistrada = producaoService.registrarProducao(producao);
            return ResponseEntity.status(HttpStatus.CREATED).body(producaoRegistrada);
        } catch (IllegalArgumentException e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    // Lista todas as produÃ§Ãµes ordenadas por data (mais recentes primeiro)
    @GetMapping("/listar")
    public ResponseEntity<List<Producao>> listarProducoes() {
        List<Producao> producoes = producaoService.listarTodasProducoes();
        return ResponseEntity.ok(producoes);
    }

    // Busca uma produÃ§Ã£o por ID
    @GetMapping("/buscar/{id}")
    public ResponseEntity<Producao> buscarProducaoPorId(@PathVariable Long id) {
        return producaoService.buscarProducaoPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // Busca todas as produÃ§Ãµes de uma receita especÃ­fica
    @GetMapping("/buscar-por-receita/{receitaId}")
    public ResponseEntity<List<Producao>> buscarProducoesPorReceita(@PathVariable Long receitaId) {
        List<Producao> producoes = producaoService.buscarProducoesPorReceita(receitaId);
        return ResponseEntity.ok(producoes);
    }
}
