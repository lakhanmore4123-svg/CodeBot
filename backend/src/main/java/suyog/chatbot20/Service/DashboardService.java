package suyog.chatbot20.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import suyog.chatbot20.Repository.DailyActivityRepository;
import suyog.chatbot20.Repository.UserLanguageProgressRepository;
import suyog.chatbot20.model.DailyActivity;
import suyog.chatbot20.model.UserLanguageProgress;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserLanguageProgressRepository langProgressRepo;
    private final DailyActivityRepository dailyActivityRepo;

    // ── Called by ChatService on every incoming message ──────
    public void recordActivity(Long userId, String detectedLanguage) {
        if (userId == null) return;

        // 1. Update daily heatmap counter
        LocalDate today = LocalDate.now();
        DailyActivity day = dailyActivityRepo
                .findByUserIdAndActivityDate(userId, today)
                .orElseGet(() -> {
                    DailyActivity d = new DailyActivity();
                    d.setUserId(userId);
                    d.setActivityDate(today);
                    d.setMessageCount(0);
                    return d;
                });
        day.setMessageCount(day.getMessageCount() + 1);
        dailyActivityRepo.save(day);

        // 2. Update per-language progress
        if (detectedLanguage != null && !detectedLanguage.isBlank()) {
            String lang = detectedLanguage.toLowerCase();
            UserLanguageProgress lp = langProgressRepo
                    .findByUserIdAndLanguage(userId, lang)
                    .orElseGet(() -> {
                        UserLanguageProgress p = new UserLanguageProgress();
                        p.setUserId(userId);
                        p.setLanguage(lang);
                        p.setProgressPercent(0);
                        p.setQuestionsAsked(0);
                        return p;
                    });

            int asked = lp.getQuestionsAsked() + 1;
            lp.setQuestionsAsked(asked);
            // Progress grows up to 100%, every 5 questions = +10%
            int pct = Math.min(100, (asked / 5) * 10 + Math.min(asked % 5 * 2, 10));
            lp.setProgressPercent(pct);
            lp.setLastUpdated(today);
            langProgressRepo.save(lp);
        }
    }

    // ── REST: language progress for a user ───────────────────
    public List<UserLanguageProgress> getLanguageProgress(Long userId) {
        List<UserLanguageProgress> existing = langProgressRepo.findByUserId(userId);

        // Ensure all three languages always exist in the response (even at 0%)
        List<String> langs = List.of("java", "python", "c");
        for (String lang : langs) {
            boolean found = existing.stream().anyMatch(p -> p.getLanguage().equals(lang));
            if (!found) {
                UserLanguageProgress empty = new UserLanguageProgress();
                empty.setUserId(userId);
                empty.setLanguage(lang);
                empty.setProgressPercent(0);
                empty.setQuestionsAsked(0);
                empty.setLastUpdated(LocalDate.now());
                existing.add(empty);
            }
        }
        return existing;
    }

    // ── REST: heatmap data (last 365 days) ───────────────────
    public List<DailyActivity> getHeatmap(Long userId) {
        LocalDate to   = LocalDate.now();
        LocalDate from = to.minusDays(364);
        return dailyActivityRepo
                .findByUserIdAndActivityDateBetweenOrderByActivityDateAsc(userId, from, to);
    }

    // ── Detect language from message text ────────────────────
    public static String detectLanguage(String message) {
        if (message == null) return "java";
        String m = message.toLowerCase();

        if (m.contains("python") || m.contains("def ") || m.contains("pip ")
                || m.contains("django") || m.contains("flask") || m.contains("pandas"))
            return "python";

        if (m.contains(" c ") || m.contains("c programming") || m.contains("printf")
                || m.contains("malloc") || m.contains("pointer") || m.contains("#include")
                || m.contains("c language") || m.contains("in c"))
            return "c";

        // Default: java (this chatbot is java-focused)
        return "java";
    }
}
