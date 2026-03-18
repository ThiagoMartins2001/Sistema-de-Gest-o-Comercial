package CodingTechnology.SistemaDeGestao.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import CodingTechnology.SistemaDeGestao.model.dto.AuthRequest;
import CodingTechnology.SistemaDeGestao.service.AuthenticatedUserService;
import CodingTechnology.SistemaDeGestao.service.JwtService;
import CodingTechnology.SistemaDeGestao.model.entity.User;
import lombok.RequiredArgsConstructor;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.HashMap;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthenticationManager authenticationManager;

    private final JwtService jwtService;

    private final AuthenticatedUserService authenticatedUserService;

    private static final Logger log = LoggerFactory.getLogger(AuthController.class);

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> authenticateAndGetToken(@RequestBody AuthRequest authRequest) {
        log.debug("Login attempt for username={}", authRequest.getUsername());

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(authRequest.getUsername(), authRequest.getPassword()));

        if (authentication.isAuthenticated()) {
            UserDetails userDetails = (UserDetails) authentication.getPrincipal();
            String token = jwtService.generateToken(userDetails);
            log.debug("Token generated for user {} (len={})", userDetails.getUsername(),
                    token != null ? token.length() : 0);
            Map<String, String> response = new HashMap<>();
            response.put("token", token);
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid credentials"));
        }
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        Map<String, Object> response = new HashMap<>();

        // Verificar se nÃ£o Ã© usuÃ¡rio anÃ´nimo
        if (authentication != null && authentication.isAuthenticated()
                && !"anonymousUser".equals(authentication.getPrincipal())) {
            String username = authentication.getName();

            response.put("authenticated", true);
            response.put("username", username);
            response.put("authorities", authentication.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toList()));

            try {
                User user = authenticatedUserService.getCurrentUser();
                response.put("nome", user.getNome() != null ? user.getNome() : username);
                response.put("avatarUrl", user.getAvatarUrl());
                response.put("email", user.getEmail());
                response.put("provider", user.getProvider());
            } catch (IllegalStateException ex) {
                response.put("nome", username);
                response.put("avatarUrl", null);
            }
        } else {
            response.put("authenticated", false);
            response.put("message", "No authentication found");
        }

        return ResponseEntity.ok(response);
    }
}

