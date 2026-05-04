package suyog.chatbot20.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "chat_messages")
public class ChatMessage {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(columnDefinition = "TEXT")
    private String userMessage;

    @Column(columnDefinition = "TEXT")
    private String botReply;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Long getId()                       { return id; }
    public void setId(Long id)                { this.id = id; }
    public Long getUserId()                   { return userId; }
    public void setUserId(Long userId)        { this.userId = userId; }
    public String getUserMessage()            { return userMessage; }
    public void setUserMessage(String m)      { this.userMessage = m; }
    public String getBotReply()               { return botReply; }
    public void setBotReply(String r)         { this.botReply = r; }
    public LocalDateTime getCreatedAt()       { return createdAt; }
    public void setCreatedAt(LocalDateTime t) { this.createdAt = t; }
}
