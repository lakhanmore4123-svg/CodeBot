package suyog.chatbot20.model;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "daily_activity",
       uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "activity_date"}))
public class DailyActivity {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "activity_date", nullable = false)
    private LocalDate activityDate;

    // Number of messages sent that day
    @Column(name = "message_count", nullable = false)
    private Integer messageCount = 0;

    // ── Getters & Setters ──────────────────────────────────
    public Long getId()                        { return id; }
    public void setId(Long id)                 { this.id = id; }
    public Long getUserId()                    { return userId; }
    public void setUserId(Long userId)         { this.userId = userId; }
    public LocalDate getActivityDate()         { return activityDate; }
    public void setActivityDate(LocalDate d)   { this.activityDate = d; }
    public Integer getMessageCount()           { return messageCount; }
    public void setMessageCount(Integer c)     { this.messageCount = c; }
}
