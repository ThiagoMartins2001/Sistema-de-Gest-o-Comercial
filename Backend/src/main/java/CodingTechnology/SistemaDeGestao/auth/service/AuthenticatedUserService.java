package CodingTechnology.SistemaDeGestao.auth.service;

import CodingTechnology.SistemaDeGestao.user.model.entities.User;
import CodingTechnology.SistemaDeGestao.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthenticatedUserService {

    private final UserRepository userRepository;

    /**
     * Retorna o usuário atualmente autenticado.
     * 
     * @return User logado
     * @throws IllegalStateException se não houver usuário autenticado
     */
    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !authentication.isAuthenticated()) {
            throw new IllegalStateException("Nenhum usuário autenticado encontrado.");
        }

        String username = authentication.getName();

        return userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(username))
                .orElseThrow(
                        () -> new IllegalStateException("Usuário autenticado não encontrado no banco: " + username));
    }

    /**
     * Retorna o ID do usuário atualmente autenticado.
     */
    public Long getCurrentUserId() {
        return getCurrentUser().getId();
    }
}
