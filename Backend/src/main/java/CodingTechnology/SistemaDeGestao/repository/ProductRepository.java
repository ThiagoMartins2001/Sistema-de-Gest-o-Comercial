package CodingTechnology.SistemaDeGestao.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import CodingTechnology.SistemaDeGestao.model.entity.Product;
import CodingTechnology.SistemaDeGestao.model.entity.User;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    Optional<Product> findByNomeIgnoreCase(String nome);

    List<Product> findAllByNomeIgnoreCase(String nome);

    // Multi-tenancy
    List<Product> findAllByUser(User user);

    Optional<Product> findByIdAndUser(Long id, User user);

    Optional<Product> findByNomeIgnoreCaseAndUser(String nome, User user);
}

