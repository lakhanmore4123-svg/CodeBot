package suyog.chatbot20.model;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    private String password;

    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private UserProcess process;

    public Long getId()                   { return id; }
    public void setId(Long id)            { this.id = id; }
    public String getUsername()           { return username; }
    public void setUsername(String u)     { this.username = u; }
    public String getEmail()              { return email; }
    public void setEmail(String e)        { this.email = e; }
    public String getPassword()           { return password; }
    public void setPassword(String p)     { this.password = p; }
    public UserProcess getProcess()       { return process; }
    public void setProcess(UserProcess p) { this.process = p; }
}
