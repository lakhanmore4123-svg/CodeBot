package suyog.chatbot20.dto;

public class AuthResponse {
    private String message;
    private Long userId;
    private String name;
    private String email;

    public AuthResponse() {}

    public AuthResponse(String message) {
        this.message = message;
    }

    public AuthResponse(String message, Long userId, String name, String email) {
        this.message = message;
        this.userId  = userId;
        this.name    = name;
        this.email   = email;
    }

    public String getMessage()           { return message; }
    public void setMessage(String m)     { this.message = m; }
    public Long getUserId()              { return userId; }
    public void setUserId(Long id)       { this.userId = id; }
    public String getName()              { return name; }
    public void setName(String n)        { this.name = n; }
    public String getEmail()             { return email; }
    public void setEmail(String e)       { this.email = e; }
}
