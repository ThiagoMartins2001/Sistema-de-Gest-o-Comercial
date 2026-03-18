package CodingTechnology.SistemaDeGestao;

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

    public static void main(String[] args) {
        SpringApplication.run(GestaoApplication.class, args);
    }

    @Override
    public void run(String... args) throws Exception {
        // Verifica se o usuÃ¡rio master jÃ¡ existe
        if (userRepository.findByUsername("UserAdmin").isEmpty()) {
            User masterUser = new User();
            masterUser.setUsername("UserAdmin");
            masterUser.setPassword(passwordEncoder.encode("sua_senha_aqui")); // Defina uma senha forte aqui
            masterUser.setRole("ADMIN"); // Define o papel de administrador
            userRepository.save(masterUser);
            System.out.println("UsuÃ¡rio master criado com sucesso!");
        }
    }
}
