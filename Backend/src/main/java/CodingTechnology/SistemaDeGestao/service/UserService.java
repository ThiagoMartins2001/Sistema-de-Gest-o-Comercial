package CodingTechnology.SistemaDeGestao.service;

import java.util.List;
import java.util.Optional;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

import CodingTechnology.SistemaDeGestao.model.entity.User;
import CodingTechnology.SistemaDeGestao.repository.UserRepository;
import jakarta.transaction.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    // Salva um novo usuÃ¡rio com senha criptografada
    public User saveUser(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        return userRepository.save(user);
    }

    // Busca um usuÃ¡rio por username
    public Optional<User> findByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    // Lista todos os usuÃ¡rios cadastrados
    public List<User> findAllUsers() {
        return userRepository.findAll();
    }

    // Exclui um usuÃ¡rio por username
    @Transactional
    public void deleteByUsername(String username) {
        userRepository.deleteByUsername(username);
    }
}

