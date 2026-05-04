package suyog.chatbot20.Service;

import org.springframework.stereotype.Service;

@Service
public class AIService {

    private final GroqService groqService;

    public AIService(GroqService groqService) {
        this.groqService = groqService;
    }

    public String generateFlowchart(String query) {

        // 🔥 Direct flowchart method call
        String response = groqService.generateFlowchart(query);

        return extractMermaid(response);
    }

    private String extractMermaid(String response) {

        String cleaned = response
                .replace("```mermaid", "")
                .replace("```", "")
                .trim();

        // keep only from 'graph'
        int start = cleaned.indexOf("graph");
        if (start != -1) {
            cleaned = cleaned.substring(start);
        }

        return cleaned.trim();
    }
}