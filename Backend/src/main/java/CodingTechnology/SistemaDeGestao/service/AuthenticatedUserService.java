package CodingTechnology.SistemaDeGestao.service;

import CodingTechnology.SistemaDeGestao.model.entity.User;
import CodingTechnology.SistemaDeGestao.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthenticatedUserService {

    private final UserRepository userRepository;

    /**
     * Retorna o usuÃ¡rio atualmente autenticado.
     * 
     * @return User logado
     * @throws IllegalStateException se nÃ£o houver usuÃ¡rio autenticado
     */
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("Nenhum usuÃ¡rio autenticado encontrado.");
        }

        String username = authentication.getName();

        return userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(
                        () -> new IllegalStateException("UsuÃ¡rio autenticado nÃ£o encontrado no banco: " + username));
    }

    /**
     * Retorna o ID do usuÃ¡rio atualmente autenticado.
     */
    public Long getCurrentUserId() {
        return getCurrentUser().getId();
    }
}

