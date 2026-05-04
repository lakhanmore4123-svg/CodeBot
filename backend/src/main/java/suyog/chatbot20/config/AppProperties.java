package suyog.chatbot20.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Data
@Component
@ConfigurationProperties(prefix = "app")
public class AppProperties {
    private String jwtSecret;
    private long jwtExpirationMs;

    public String getJwtSecret()               { return jwtSecret; }
    public void setJwtSecret(String s)         { this.jwtSecret = s; }
    public long getJwtExpirationMs()           { return jwtExpirationMs; }
    public void setJwtExpirationMs(long ms)    { this.jwtExpirationMs = ms; }
}
