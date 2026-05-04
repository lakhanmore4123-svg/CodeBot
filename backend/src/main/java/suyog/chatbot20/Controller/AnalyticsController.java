package suyog.chatbot20.Controller;


import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;
import suyog.chatbot20.Repository.QuestionFrequencyRepository;
import suyog.chatbot20.model.QuestionFrequency;

import java.util.List;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
@CrossOrigin(origins = {"http://localhost:5173","http://localhost:3000"})
public class AnalyticsController {

    private final QuestionFrequencyRepository frequencyRepository;

    @GetMapping("/top-questions")
    public List<QuestionFrequency> getTopQuestions(){
        return frequencyRepository.findAll();
    }
}