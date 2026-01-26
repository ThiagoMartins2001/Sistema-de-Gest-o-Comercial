package CodingTechnology.SistemaDeGestao.auth.security;

import CodingTechnology.SistemaDeGestao.auth.service.JwtService;
import CodingTechnology.SistemaDeGestao.user.model.entities.User;
import CodingTechnology.SistemaDeGestao.user.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    private final UserRepository userRepository;
    private final JwtService jwtService;

    @Value("${app.frontend.url:http://localhost:3000}")
    private String frontendUrl;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {

        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();

        String email = oAuth2User.getAttribute("email");
        String googleId = oAuth2User.getAttribute("sub");
        String nome = oAuth2User.getAttribute("name");
        String avatarUrl = oAuth2User.getAttribute("picture");

        // Buscar ou criar usuário
        User user = userRepository.findByEmail(email)
                .orElseGet(() -> {
                    User newUser = User.builder()
                            .username(email)
                            .email(email)
                            .googleId(googleId)
                            .nome(nome)
                            .avatarUrl(avatarUrl)
                            .provider("GOOGLE")
                            .role("USER")
                            .build();
                    return userRepository.save(newUser);
                });

        // Atualizar dados do Google (pode ter mudado)
        user.setGoogleId(googleId);
        user.setNome(nome);
        user.setAvatarUrl(avatarUrl);
        userRepository.save(user);

        // Gerar JWT
        String token = jwtService.generateToken(user);

        // Redirecionar para frontend com token
        String redirectUrl = frontendUrl + "/auth/callback?token=" + token;
        getRedirectStrategy().sendRedirect(request, response, redirectUrl);
    }
}
