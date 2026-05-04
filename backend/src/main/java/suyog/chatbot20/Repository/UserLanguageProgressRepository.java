package suyog.chatbot20.Repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import suyog.chatbot20.model.UserLanguageProgress;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserLanguageProgressRepository extends JpaRepository<UserLanguageProgress, Long> {

    List<UserLanguageProgress> findByUserId(Long userId);

    Optional<UserLanguageProgress> findByUserIdAndLanguage(Long userId, String language);
}
