package suyog.chatbot20.Controller;

import suyog.chatbot20.dto.AuthRequest;
import suyog.chatbot20.dto.AuthResponse;
import suyog.chatbot20.dto.RegisterRequest;
import suyog.chatbot20.Service.AuthService;
import suyog.chatbot20.Repository.UserRepository;
import suyog.chatbot20.model.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class AuthController {
    private final AuthService authService;
    private final UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request) {
        try {
            return ResponseEntity.ok(authService.login(request));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(new AuthResponse(e.getMessage()));
        }
    }

    // Used by frontend to fetch user profile by email
    @GetMapping("/profile")
    public ResponseEntity<AuthResponse> getProfile(@RequestParam String email) {
        Optional<User> optUser = userRepository.findByEmail(email);
        if (optUser.isEmpty()) return ResponseEntity.notFound().build();
        User u = optUser.get();
        return ResponseEntity.ok(new AuthResponse("ok", u.getId(), u.getUsername(), u.getEmail()));
    }
}
