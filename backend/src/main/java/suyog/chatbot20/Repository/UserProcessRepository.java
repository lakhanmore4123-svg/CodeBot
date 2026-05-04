package suyog.chatbot20.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import suyog.chatbot20.model.UserProcess;
import java.util.Optional;

public interface UserProcessRepository extends JpaRepository<UserProcess, Long> {
    Optional<UserProcess> findByUserId(Long userId);
}
