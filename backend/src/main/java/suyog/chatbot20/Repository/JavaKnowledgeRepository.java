package suyog.chatbot20.Repository;
import org.springframework.data.jpa.repository.JpaRepository;
import suyog.chatbot20.model.JavaKnowledge;

import java.util.List;

public interface JavaKnowledgeRepository
        extends JpaRepository<JavaKnowledge, Long> {

    List<JavaKnowledge> findByQuestionContainingIgnoreCase(String question);
}