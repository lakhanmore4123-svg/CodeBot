package suyog.chatbot20.Controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import suyog.chatbot20.Service.ChatService;
import suyog.chatbot20.dto.ChatRequest;
import suyog.chatbot20.dto.ChatResponse;
import suyog.chatbot20.model.ChatMessage;
import suyog.chatbot20.Repository.ChatMessageRepository;
import suyog.chatbot20.Repository.UserRepository;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final ChatMessageRepository chatRepository;
    private final UserRepository userRepository;

    // ─── MAIN CHAT ENDPOINT ──────────────────────────────────────
    @PostMapping("/ask")
    public ResponseEntity<ChatResponse> ask(@RequestBody Map<String, Object> body) {
        String message = (String) body.get("message");

        // Resolve userId — frontend may send userId (Long) or email (String)
        Long userId = resolveUserId(body);

        ChatRequest req  = new ChatRequest(userId, message, "java");
        ChatResponse resp = chatService.sendMessage(req);
        return ResponseEntity.ok(resp);
    }

    // ─── GET HISTORY ─────────────────────────────────────────────
    @GetMapping("/history")
    public ResponseEntity<List<ChatMessage>> getHistory(
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String email) {

        if (userId == null && email != null) {
            userId = userRepository.findByEmail(email).map(u -> u.getId()).orElse(null);
        }
        if (userId == null) return ResponseEntity.ok(List.of());
        return ResponseEntity.ok(chatRepository.findByUserIdOrderByCreatedAtDesc(userId));
    }

    // ─── SAVE SESSION ────────────────────────────────────────────
    @PostMapping("/save-session")
    public ResponseEntity<?> saveSession(@RequestBody Map<String, Object> body) {
        Long userId = resolveUserId(body);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> messages = (List<Map<String, Object>>) body.get("messages");

        if (messages != null && messages.size() >= 2) {
            String userMsg = (String) messages.get(0).get("text");
            String botMsg  = (String) messages.get(1).get("text");

            ChatMessage chat = new ChatMessage();
            chat.setUserId(userId);
            chat.setUserMessage(userMsg);
            chat.setBotReply(botMsg);
            chatRepository.save(chat);
            return ResponseEntity.ok(Map.of("saved", true));
        }
        return ResponseEntity.ok(Map.of("saved", false));
    }

    // ─── DELETE ──────────────────────────────────────────────────
    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteChat(@PathVariable Long id) {
        chatRepository.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    // ─── HELPER ──────────────────────────────────────────────────
    private Long resolveUserId(Map<String, Object> body) {
        Object uid = body.get("userId");
        if (uid != null) {
            try { return Long.parseLong(uid.toString()); } catch (Exception ignored) {}
        }
        String email = (String) body.get("email");
        if (email != null) {
            return userRepository.findByEmail(email).map(u -> u.getId()).orElse(null);
        }
        return null;
    }
}
