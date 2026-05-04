/*package suyog.chatbot20.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import suyog.chatbot20.Repository.ChatMessageRepository;
import suyog.chatbot20.Repository.JavaKnowledgeRepository;
import suyog.chatbot20.Repository.QuestionFrequencyRepository;
import suyog.chatbot20.dto.ChatRequest;
import suyog.chatbot20.dto.ChatResponse;
import suyog.chatbot20.model.ChatMessage;
import suyog.chatbot20.model.JavaKnowledge;
import suyog.chatbot20.model.QuestionFrequency;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatRepo;
    private final JavaKnowledgeRepository knowledgeRepo;
    private final CodeExecutionService codeExecutor;
    private final QuestionFrequencyRepository frequencyRepo;

    @Autowired
    private GroqService groqService;

    public ChatResponse sendMessage(ChatRequest request) {

        // ✅ validation
        if (request == null || request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            return new ChatResponse("Please enter a message.");
        }

        String userQuestion = request.getMessage().trim().toLowerCase();

        // 🔥 STEP 1: UPDATE QUESTION FREQUENCY
        frequencyRepo.findByQuestion(userQuestion)
                .ifPresentOrElse(existing -> {
                    existing.setFrequency(existing.getFrequency() + 1);
                    frequencyRepo.save(existing);
                }, () -> {
                    QuestionFrequency newQ = new QuestionFrequency();
                    newQ.setQuestion(userQuestion);
                    newQ.setFrequency(1);
                    frequencyRepo.save(newQ);
                });

        String aiReply;

        // 🔥 STEP 2: FETCH ANSWER FROM DB
        List<JavaKnowledge> result =
                knowledgeRepo.findByQuestionContainingIgnoreCase(userQuestion);

        if (!result.isEmpty()) {

            JavaKnowledge data = result.get(0);

            aiReply = data.getAnswer();

            if (data.getExampleCode() != null) {
                aiReply += "\n\nExample:\n```java\n"
                        + data.getExampleCode()
                        + "\n```";
            }

        }
        else {
            try {

                if (userQuestion.contains("flowchart")) {

                    aiReply = "Here is your flowchart:\n\n```mermaid\n"
                            + groqService.generateFlowchart(userQuestion)
                            + "\n```";

                } else {

                    aiReply = "🤖 AI Explanation:\n\n"
                            + groqService.generateExplanation(
                            "Explain with Java example: " + userQuestion
                    );
                }

            } catch (Exception e) {
                aiReply = "Sorry, I'm unable to generate a response right now. Please try again in a moment.";
            }
        }

        // 🔥 STEP 3: EXECUTE JAVA CODE IF PROVIDED
        if (request.getMessage().contains("```java")) {
            String code = extractCode(request.getMessage(), "java");

            if (!code.isEmpty()) {
                String output = codeExecutor.runJavaCode(code);
                aiReply += "\n\nJava Output:\n```\n" + output + "\n```";
            }
        }

        // 🔥 STEP 4: SAVE CHAT HISTORY
        ChatMessage chat = new ChatMessage();
        chat.setUserId(request.getUserId());
        chat.setUserMessage(request.getMessage());
        chat.setBotReply(aiReply);
        chat = chatRepo.save(chat);

        return new ChatResponse(aiReply, chat.getId());
    }
    // ✅ 🔥 NEW METHOD: SAVE INTO java_knowledge
    private void saveToKnowledge(String question, String groqResponse) {

        try {
            // ❗ Avoid duplicate save
            List<JavaKnowledge> existing =
                    knowledgeRepo.findByQuestionContainingIgnoreCase(question);

            if (!existing.isEmpty()) return;

            JavaKnowledge knowledge = new JavaKnowledge();
            knowledge.setQuestion(question);

            // ✅ Extract code if exists
            String code = extractCode(groqResponse, "java");

            if (!code.isEmpty()) {
                knowledge.setExampleCode(code);

                // Remove code from answer
                String cleanAnswer = groqResponse.replaceAll("```java[\\s\\S]*?```", "").trim();
                knowledge.setAnswer(cleanAnswer);

            } else {
                knowledge.setAnswer(groqResponse);
            }

            knowledgeRepo.save(knowledge);

        } catch (Exception e) {
            System.out.println("⚠️ Failed to save knowledge: " + e.getMessage());
        }
    }
    // ✅ GET CHAT HISTORY
    public Object getChatHistory(Long userId, int page, int size) {
        return chatRepo.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
    }

    // ✅ CODE EXTRACTOR
    private String extractCode(String message, String lang) {
        String tag = "```" + lang;
        int start = message.indexOf(tag);
        if (start < 0) return "";
        start += tag.length();
        int end = message.indexOf("```", start);
        if (end < 0) return "";
        return message.substring(start, end).trim();
    }
}

*/

package suyog.chatbot20.Service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import suyog.chatbot20.Repository.ChatMessageRepository;
import suyog.chatbot20.Repository.JavaKnowledgeRepository;
import suyog.chatbot20.Repository.QuestionFrequencyRepository;
import suyog.chatbot20.dto.ChatRequest;
import suyog.chatbot20.dto.ChatResponse;
import suyog.chatbot20.model.ChatMessage;
import suyog.chatbot20.model.JavaKnowledge;
import suyog.chatbot20.model.QuestionFrequency;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatMessageRepository chatRepo;
    private final JavaKnowledgeRepository knowledgeRepo;
    private final CodeExecutionService codeExecutor;
    private final QuestionFrequencyRepository frequencyRepo;

    @Autowired
    private GroqService groqService;

    public ChatResponse sendMessage(ChatRequest request) {

        // ✅ validation
        if (request == null || request.getMessage() == null || request.getMessage().trim().isEmpty()) {
            return new ChatResponse("Please enter a message.");
        }

        String userQuestion = request.getMessage().trim().toLowerCase();

        // 🔥 STEP 1: UPDATE QUESTION FREQUENCY
        frequencyRepo.findByQuestion(userQuestion)
                .ifPresentOrElse(existing -> {
                    existing.setFrequency(existing.getFrequency() + 1);
                    frequencyRepo.save(existing);
                }, () -> {
                    QuestionFrequency newQ = new QuestionFrequency();
                    newQ.setQuestion(userQuestion);
                    newQ.setFrequency(1);
                    frequencyRepo.save(newQ);
                });

        String aiReply;

        // 🔥 STEP 2: CHECK DB FIRST
        List<JavaKnowledge> result =
                knowledgeRepo.findByQuestionContainingIgnoreCase(userQuestion);

        if (!result.isEmpty()) {

            JavaKnowledge data = result.get(0);
            aiReply = data.getAnswer();

            if (data.getExampleCode() != null) {
                aiReply += "\n\nExample:\n```java\n"
                        + data.getExampleCode()
                        + "\n```";
            }

        } else {

            // 🔥 STEP 3: CALL GROQ + AUTO SAVE
            try {

                String groqResponse;

                if (userQuestion.contains("flowchart")) {

                    groqResponse = "```mermaid\n"
                            + groqService.generateFlowchart(userQuestion)
                            + "\n```";

                    aiReply = "Here is your flowchart:\n\n" + groqResponse;

                } else {

                    groqResponse = groqService.generateExplanation(
                            "Explain with Java example: " + userQuestion
                    );

                    aiReply = "🤖 AI Explanation:\n\n" + groqResponse;
                }

                // ✅ 🔥 AUTO SAVE TO DB
                saveToKnowledge(userQuestion, groqResponse);

            } catch (Exception e) {
                aiReply = "Sorry, I'm unable to generate a response right now.";
            }
        }

        // 🔥 STEP 4: EXECUTE JAVA CODE IF PROVIDED
        if (request.getMessage().contains("```java")) {
            String code = extractCode(request.getMessage(), "java");

            if (!code.isEmpty()) {
                String output = codeExecutor.runJavaCode(code);
                aiReply += "\n\nJava Output:\n```\n" + output + "\n```";
            }
        }

        // 🔥 STEP 5: SAVE CHAT HISTORY
        ChatMessage chat = new ChatMessage();
        chat.setUserId(request.getUserId());
        chat.setUserMessage(request.getMessage());
        chat.setBotReply(aiReply);
        chat = chatRepo.save(chat);

        return new ChatResponse(aiReply, chat.getId());
    }

    // ✅ 🔥 NEW METHOD: SAVE INTO java_knowledge
    private void saveToKnowledge(String question, String groqResponse) {

        try {
            // ❗ Avoid duplicate save
            List<JavaKnowledge> existing =
                    knowledgeRepo.findByQuestionContainingIgnoreCase(question);

            if (!existing.isEmpty()) return;

            JavaKnowledge knowledge = new JavaKnowledge();
            knowledge.setQuestion(question);

            // ✅ Extract code if exists
            String code = extractCode(groqResponse, "java");

            if (!code.isEmpty()) {
                knowledge.setExampleCode(code);

                // Remove code from answer
                String cleanAnswer = groqResponse.replaceAll("```java[\\s\\S]*?```", "").trim();
                knowledge.setAnswer(cleanAnswer);

            } else {
                knowledge.setAnswer(groqResponse);
            }

            knowledgeRepo.save(knowledge);

        } catch (Exception e) {
            System.out.println("⚠️ Failed to save knowledge: " + e.getMessage());
        }
    }

    // ✅ GET CHAT HISTORY
    public Object getChatHistory(Long userId, int page, int size) {
        return chatRepo.findByUserIdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));
    }

    // ✅ CODE EXTRACTOR
    private String extractCode(String message, String lang) {
        String tag = "```" + lang;
        int start = message.indexOf(tag);
        if (start < 0) return "";
        start += tag.length();
        int end = message.indexOf("```", start);
        if (end < 0) return "";
        return message.substring(start, end).trim();
    }
}