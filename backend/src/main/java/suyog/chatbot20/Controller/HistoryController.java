package suyog.chatbot20.Controller;

import suyog.chatbot20.Service.ChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/history")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class HistoryController {
    private final ChatService chatService;

    @GetMapping("/{userId}")
    public ResponseEntity<?> getUserChatHistory(
            @PathVariable Long userId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(chatService.getChatHistory(userId, page, size));
    }
}
