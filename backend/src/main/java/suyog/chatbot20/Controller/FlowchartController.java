package suyog.chatbot20.Controller;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import suyog.chatbot20.Service.AIService;

@RestController
@RequestMapping("/api")
public class FlowchartController {

    @Autowired
    private AIService aiService;

    @GetMapping("/flowchart")
    public String getFlowchart(@RequestParam String query) {
        return aiService.generateFlowchart(query);
    }
}