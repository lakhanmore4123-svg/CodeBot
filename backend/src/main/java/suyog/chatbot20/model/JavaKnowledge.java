package suyog.chatbot20.model;


import jakarta.persistence.*;

@Entity
@Table(name="java_knowledge")
public class JavaKnowledge {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String question;

    @Column(columnDefinition = "TEXT")
    private String answer;

    @Column(name="example_code", columnDefinition = "TEXT")
    private String exampleCode;

    public Long getId() { return id; }

    public String getQuestion() { return question; }
    public void setQuestion(String question) { this.question = question; }

    public String getAnswer() { return answer; }
    public void setAnswer(String answer) { this.answer = answer; }

    public String getExampleCode() { return exampleCode; }
    public void setExampleCode(String exampleCode) { this.exampleCode = exampleCode; }
}