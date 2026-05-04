package suyog.chatbot20.model;

import jakarta.persistence.*;

@Entity
@Table(name = "user_process")
public class UserProcess {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", unique = true)
    private User user;

    private String currentTopic;
    private Integer progressStep = 0;
    private String lastQuestion;

    public Long getId()                    { return id; }
    public void setId(Long id)             { this.id = id; }
    public User getUser()                  { return user; }
    public void setUser(User u)            { this.user = u; }
    public String getCurrentTopic()        { return currentTopic; }
    public void setCurrentTopic(String t)  { this.currentTopic = t; }
    public Integer getProgressStep()       { return progressStep; }
    public void setProgressStep(Integer s) { this.progressStep = s; }
    public String getLastQuestion()        { return lastQuestion; }
    public void setLastQuestion(String q)  { this.lastQuestion = q; }
}
