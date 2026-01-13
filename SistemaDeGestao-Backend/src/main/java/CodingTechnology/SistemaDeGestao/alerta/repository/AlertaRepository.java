package CodingTechnology.SistemaDeGestao.alerta.repository;

import CodingTechnology.SistemaDeGestao.alerta.model.entities.Alerta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertaRepository extends JpaRepository<Alerta, Long> {

    List<Alerta> findByLidoFalseOrderByDataHoraDesc();

    long countByLidoFalse();
}
