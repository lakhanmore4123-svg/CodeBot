package suyog.chatbot20.Service;

import suyog.chatbot20.dto.AuthRequest;
import suyog.chatbot20.dto.AuthResponse;
import suyog.chatbot20.dto.RegisterRequest;
import suyog.chatbot20.model.User;
import suyog.chatbot20.Repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthResponse register(RegisterRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return new AuthResponse("Email already exists! Please login instead.");
        }
        User user = new User();
        user.setUsername(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user = userRepository.save(user);
        return new AuthResponse("Registration successful!", user.getId(), user.getUsername(), user.getEmail());
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found. Please register first."));
        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Incorrect password. Please try again.");
        }
        return new AuthResponse("Login successful!", user.getId(), user.getUsername(), user.getEmail());
    }
}
