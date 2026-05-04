package suyog.chatbot20.Service;

import com.google.gson.*;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import suyog.chatbot20.config.GroqConfig;

@Service
public class GroqService {

    private final GroqConfig config;
    private final RestTemplate restTemplate = new RestTemplate();

    public GroqService(GroqConfig config) {
        this.config = config;
    }

    // 🔥 COMMON API CALL METHOD
    private String callGroq(String systemPrompt, String userPrompt) {

        try {
            String body = """
            {
              "model": "%s",
              "messages": [
                {
                  "role": "system",
                  "content": "%s"
                },
                {
                  "role": "user",
                  "content": "%s"
                }
              ],
              "temperature": 0.7,
              "max_tokens": 800
            }
            """.formatted(
                    config.getModel(),
                    escapeJson(systemPrompt),
                    escapeJson(userPrompt)
            );

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + config.getApiKey());

            HttpEntity<String> entity = new HttpEntity<>(body, headers);

            ResponseEntity<String> response =
                    restTemplate.postForEntity(config.getApiUrl(), entity, String.class);

            if (response.getBody() == null) {
                return "Error: Empty response";
            }

            JsonObject json = JsonParser.parseString(response.getBody()).getAsJsonObject();
            JsonArray choices = json.getAsJsonArray("choices");

            if (choices == null || choices.size() == 0) {
                return "Error: No response";
            }

            return choices.get(0).getAsJsonObject()
                    .getAsJsonObject("message")
                    .get("content").getAsString();

        } catch (Exception e) {
            return "Error: " + e.getMessage();
        }
    }



    public String generateFlowchart(String question) {

        String systemPrompt = """
    You are a strict Mermaid flowchart generator.

    Rules:
    1. Output ONLY valid Mermaid code.
    2. MUST start with 'graph TD'.
    3. Use simple node format: A[Start], B[Process], C{Decision}
    4. Use ONLY '-->' arrows.
    5. For decisions use: {Condition?}
    6. DO NOT use | | symbols.
    7. DO NOT use special characters.
    8. DO NOT explain anything.

    Example:
    graph TD
    A[Start] --> B{Condition?}
    B --> Yes[Do Task]
    Yes --> B
    B --> No[End]
    """;

        String response = callGroq(systemPrompt, question);

        return validateMermaid(cleanMermaid(response));
    }


    private String validateMermaid(String code) {

        if (code == null || !code.contains("graph")) {
            return getFallbackDiagram();
        }

        // ❌ Remove dangerous symbols
        code = code.replace("|", "");

        // ❌ Remove empty lines
        code = code.replaceAll("(?m)^\\s*$\\n", "");

        // ✅ Basic structure check
        if (!code.startsWith("graph")) {
            return getFallbackDiagram();
        }

        return code.trim();
    }

    private String getFallbackDiagram() {
        return """
    graph TD
    A[Start] --> B{Condition?}
    B --> Yes[Process]
    Yes --> B
    B --> No[End]
    """;
    }

    // 🔥 STRICT PROGRAMMING EXPLANATION
    public String generateExplanation(String question) {

        String systemPrompt = """
        You are a STRICT programming assistant.

        Rules:
        1. Answer ONLY programming questions (Java, Python, C++).
        2. If the question is NOT related to programming, reply ONLY:
           "Invalid Input"
        3. Explain in simple English.
        4. Provide Java example code.
        5. Keep answer structured.
        6. Do NOT add extra text.
        """;

        String result = callGroq(systemPrompt, question);

        // 🔥 Safety fallback
        if (result == null || result.trim().isEmpty()) {
            return "Error: Empty response";
        }

        if (result.toLowerCase().contains("invalid input")) {
            return "❌ Invalid Input: Only programming questions allowed.";
        }

        return result;
    }


    // 🔥 CLEAN MERMAID RESPONSE
    private String cleanMermaid(String response) {

        String cleaned = response
                .replace("```mermaid", "")
                .replace("```", "")
                .trim();

        int start = cleaned.indexOf("graph");
        if (start != -1) {
            cleaned = cleaned.substring(start);
        }

        return cleaned.trim();
    }

    // 🔥 JSON ESCAPE
    private String escapeJson(String text) {
        if (text == null) return "";
        return text
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}