package suyog.chatbot20.Controller;

import suyog.chatbot20.model.UserProcess;
import suyog.chatbot20.Service.ProcessService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/process")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000"})
@RequiredArgsConstructor
public class ProcessController {
    private final ProcessService processService;

    @PostMapping("/update")
    public ResponseEntity<UserProcess> updateProcess(@RequestBody UserProcess process) {
        return ResponseEntity.ok(processService.updateUserProcess(process));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<UserProcess> getProcess(@PathVariable Long userId) {
        return ResponseEntity.ok(processService.getUserProcess(userId));
    }
}
