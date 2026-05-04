package suyog.chatbot20.Controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import suyog.chatbot20.Service.DashboardService;
import suyog.chatbot20.Service.UploadService;
import suyog.chatbot20.model.DailyActivity;
import suyog.chatbot20.model.UserLanguageProgress;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:3000", "http://127.0.0.1:5173"})
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final UploadService    uploadService;

    /** Language progress bars for C / Java / Python */
    @GetMapping("/progress/{userId}")
    public ResponseEntity<List<UserLanguageProgress>> getProgress(@PathVariable Long userId) {
        return ResponseEntity.ok(dashboardService.getLanguageProgress(userId));
    }

    /** Heatmap — last 365 days of activity */
    @GetMapping("/heatmap/{userId}")
    public ResponseEntity<List<DailyActivity>> getHeatmap(@PathVariable Long userId) {
        return ResponseEntity.ok(dashboardService.getHeatmap(userId));
    }

    /** PDF upload — extracts text and returns it */
    @PostMapping("/upload/pdf")
    public ResponseEntity<Map<String, String>> uploadPdf(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "userId", required = false) Long userId) {
        String text = uploadService.extractPdfText(file);
        return ResponseEntity.ok(Map.of(
                "filename", file.getOriginalFilename(),
                "text",     text,
                "status",   "ok"
        ));
    }

    /** Audio upload — acknowledges receipt (transcription hook-ready) */
    @PostMapping("/upload/audio")
    public ResponseEntity<Map<String, String>> uploadAudio(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "userId", required = false) Long userId) {
        String result = uploadService.handleAudio(file);
        return ResponseEntity.ok(Map.of(
                "filename", file.getOriginalFilename(),
                "message",  result,
                "status",   "ok"
        ));
    }
}
