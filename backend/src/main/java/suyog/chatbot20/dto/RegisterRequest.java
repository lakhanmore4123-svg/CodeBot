package suyog.chatbot20.dto;

public class RegisterRequest {
    private String name;
    private String email;
    private String password;

    public RegisterRequest() {}
    public String getName()            { return name; }
    public void setName(String name)   { this.name = name; }
    public String getEmail()           { return email; }
    public void setEmail(String e)     { this.email = e; }
    public String getPassword()        { return password; }
    public void setPassword(String p)  { this.password = p; }
}
