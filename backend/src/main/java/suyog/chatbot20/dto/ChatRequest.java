package suyog.chatbot20.dto;

public class ChatRequest {
    private Long userId;
    private String message;
    private String language = "java";

    public ChatRequest() {}

    public ChatRequest(Long userId, String message, String language) {
        this.userId   = userId;
        this.message  = message;
        this.language = language;
    }

    public Long getUserId()              { return userId; }
    public void setUserId(Long id)       { this.userId = id; }
    public String getMessage()           { return message; }
    public void setMessage(String m)     { this.message = m; }
    public String getLanguage()          { return language; }
    public void setLanguage(String l)    { this.language = l; }
}
