package suyog.chatbot20.Repository;



import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import suyog.chatbot20.model.QuestionFrequency;

import java.util.List;
import java.util.Optional;

@Repository
public interface QuestionFrequencyRepository extends JpaRepository<QuestionFrequency, Long> {

    // find question if already exists
    Optional<QuestionFrequency> findByQuestion(String question);

    // get top 10 most asked questions
    List<QuestionFrequency> findTop10ByOrderByFrequencyDesc();

    // get all questions sorted by frequency
    List<QuestionFrequency> findAllByOrderByFrequencyDesc();
}