package CodingTechnology.SistemaDeGestao.controller;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import lombok.RequiredArgsConstructor;

import CodingTechnology.SistemaDeGestao.model.dto.RegisterUserDTO;
import CodingTechnology.SistemaDeGestao.model.entity.User;
import CodingTechnology.SistemaDeGestao.service.UserService;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // Lista todos os usuÃ¡rios cadastrados
    @GetMapping("/listAll")
    public ResponseEntity<List<User>> listAllUsers() {
        List<User> users = userService.findAllUsers();
        return new ResponseEntity<>(users, HttpStatus.OK);
    }

    // Cria um novo usuÃ¡rio (apenas ADMIN)
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/create")
    public ResponseEntity<String> createUser(@RequestBody RegisterUserDTO data) {
        if (userService.findByUsername(data.getUsername()).isPresent()) {
            return new ResponseEntity<>("Name already in use:", HttpStatus.CONFLICT);
        }
        User user = new User();
        user.setUsername(data.getUsername());
        user.setPassword(data.getPassword());
        user.setRole(data.getRole());
        userService.saveUser(user);
        return new ResponseEntity<>("User created successfully:", HttpStatus.CREATED);
    }

    // Exclui um usuÃ¡rio por username (apenas ADMIN)
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/delete/{username}")
    public ResponseEntity<String> deleteUser(@PathVariable String username) {
        if (userService.findByUsername(username).isEmpty()) {
            return new ResponseEntity<>("User not found", HttpStatus.NOT_FOUND);
        }
        userService.deleteByUsername(username);
        return new ResponseEntity<>("User deleted successfully!", HttpStatus.OK);
    }
}
