package CodingTechnology.SistemaDeGestao.service;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DatabaseService {

    @PersistenceContext
    private EntityManager entityManager;

    @Transactional
    public void resetDatabase() {
        // Desativar verificaÃ§Ã£o de chaves estrangeiras
        entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 0").executeUpdate();

        // Obter todas as tabelas do esquema atual
        List<String> tableNames = entityManager.createNativeQuery(
                "SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE()").getResultList();

        // Truncar cada tabela
        for (String tableName : tableNames) {
            entityManager.createNativeQuery("TRUNCATE TABLE " + tableName).executeUpdate();
        }

        // Reativar verificaÃ§Ã£o de chaves estrangeiras
        entityManager.createNativeQuery("SET FOREIGN_KEY_CHECKS = 1").executeUpdate();
    }
}

