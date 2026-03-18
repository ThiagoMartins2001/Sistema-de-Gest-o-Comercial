package CodingTechnology.SistemaDeGestao.controller;

import CodingTechnology.SistemaDeGestao.service.DatabaseService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/db")
@RequiredArgsConstructor
public class DatabaseController {

    private final DatabaseService databaseService;

    // Zera o banco de dados (Apenas ADMIN)
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/reset")
    public ResponseEntity<Void> resetDatabase() {
        databaseService.resetDatabase();
        return ResponseEntity.noContent().build();
    }
}

