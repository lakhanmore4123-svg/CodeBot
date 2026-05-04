package suyog.chatbot20.dto;

public class AuthRequest {
    private String email;
    private String password;

    public AuthRequest() {}
    public String getEmail()             { return email; }
    public void setEmail(String email)   { this.email = email; }
    public String getPassword()          { return password; }
    public void setPassword(String p)    { this.password = p; }
}
