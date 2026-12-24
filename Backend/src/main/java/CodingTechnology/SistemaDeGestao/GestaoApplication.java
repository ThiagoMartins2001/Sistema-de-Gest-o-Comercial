package CodingTechnology.SistemaDeGestao;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.security.crypto.password.PasswordEncoder;
import lombok.RequiredArgsConstructor;

import CodingTechnology.SistemaDeGestao.model.entity.User;
import CodingTechnology.SistemaDeGestao.repository.UserRepository;

@SpringBootApplication
@RequiredArgsConstructor
public class GestaoApplication implements CommandLineRunner {

    private final UserRepository userRepository;

    private final PasswordEncoder passwordEncoder;

    @Value("${app.master.username:UserAdmin}")
    private String masterUsername;

    @Value("${app.master.password:}")
    private String masterPassword;

    public static void main(String[] args) {
        SpringApplication.run(GestaoApplication.class, args);
    }

    @Override
    public void run(String... args) throws Exception {
        if (masterPassword == null || masterPassword.isBlank()) {
            System.out.println("Senha master nao configurada; usuario administrador nao foi criado.");
            return;
        }

        if (userRepository.findByUsername(masterUsername).isEmpty()) {
            User masterUser = new User();
            masterUser.setUsername(masterUsername);
            masterUser.setPassword(passwordEncoder.encode(masterPassword));
            masterUser.setRole("ADMIN");
            userRepository.save(masterUser);
            System.out.println("Usuario master criado com sucesso!");
        }
    }
}
