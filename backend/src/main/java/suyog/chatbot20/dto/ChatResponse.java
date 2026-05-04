package suyog.chatbot20.dto;

public class ChatResponse {
    private String reply;
    private Long id;

    public ChatResponse(String reply) {
        this.reply = reply;
    }

    public ChatResponse(String reply, Long id) {
        this.reply = reply;
        this.id    = id;
    }

    public String getReply()      { return reply; }
    public void setReply(String r){ this.reply = r; }
    public Long getId()           { return id; }
    public void setId(Long id)    { this.id = id; }
}
