package suyog.chatbot20.Service;

import suyog.chatbot20.model.UserProcess;
import suyog.chatbot20.Repository.UserProcessRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class ProcessService {
    private final UserProcessRepository userProcessRepository;

    public UserProcess updateUserProcess(UserProcess process) {
        return userProcessRepository.save(process);
    }

    public UserProcess getUserProcess(Long userId) {
        return userProcessRepository.findByUserId(userId).orElse(null);
    }
}
