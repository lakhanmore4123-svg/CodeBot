package suyog.chatbot20.Service;

import org.springframework.stereotype.Component;

@Component
public class LlmClient {

    private final GroqService groqService;

    public LlmClient(GroqService groqService) {
        this.groqService = groqService;
    }

    public String askModel(String prompt, String language) {

        System.out.println("LLM Prompt: " + prompt);

        String reply;

        try {
            if (prompt.toLowerCase().contains("flowchart")
                    || prompt.toLowerCase().contains("loop")
                    || prompt.toLowerCase().contains("algorithm")) {

                reply = groqService.generateFlowchart(prompt);
            }

            else {
                reply = groqService.generateExplanation(prompt);
            }

            if (reply == null || reply.trim().isEmpty()) {
                reply = "I couldn't generate a response. Please try again.";
            }

        } catch (Exception e) {
            reply = "⚠️ Sorry, I'm unable to respond right now. Please try again later.";
        }

        System.out.println("LLM Reply length: " + reply.length());
        return reply;
    }
}