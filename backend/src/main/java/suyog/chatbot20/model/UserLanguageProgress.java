package suyog.chatbot20.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "user_language_progress")
public class UserLanguageProgress {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    // "java", "python", "c"
    @Column(name = "language", nullable = false, length = 50)
    private String language;

    // 0–100 percent
    @Column(name = "progress_percent", nullable = false)
    private Integer progressPercent = 0;

    @Column(name = "questions_asked", nullable = false)
    private Integer questionsAsked = 0;

    @Column(name = "last_updated")
    private LocalDate lastUpdated = LocalDate.now();

    // ── Getters & Setters ──────────────────────────────────
    public Long getId()                        { return id; }
    public void setId(Long id)                 { this.id = id; }
    public Long getUserId()                    { return userId; }
    public void setUserId(Long userId)         { this.userId = userId; }
    public String getLanguage()                { return language; }
    public void setLanguage(String language)   { this.language = language; }
    public Integer getProgressPercent()        { return progressPercent; }
    public void setProgressPercent(Integer p)  { this.progressPercent = p; }
    public Integer getQuestionsAsked()         { return questionsAsked; }
    public void setQuestionsAsked(Integer q)   { this.questionsAsked = q; }
    public LocalDate getLastUpdated()          { return lastUpdated; }
    public void setLastUpdated(LocalDate d)    { this.lastUpdated = d; }
}
