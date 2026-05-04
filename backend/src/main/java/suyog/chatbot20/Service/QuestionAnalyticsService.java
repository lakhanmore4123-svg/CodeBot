package suyog.chatbot20.Service;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import suyog.chatbot20.Repository.QuestionFrequencyRepository;
import suyog.chatbot20.model.QuestionFrequency;

import java.util.Optional;

@Service
public class QuestionAnalyticsService {

    @Autowired
    private QuestionFrequencyRepository repository;

    public void updateFrequency(String question){

        Optional<QuestionFrequency> existing = repository.findByQuestion(question);

        if(existing.isPresent()){
            QuestionFrequency q = existing.get();
            q.setFrequency(q.getFrequency() + 1);
            repository.save(q);
        }
        else{
            QuestionFrequency q = new QuestionFrequency();
            q.setQuestion(question);
            q.setFrequency(1);
            repository.save(q);
        }
    }
}