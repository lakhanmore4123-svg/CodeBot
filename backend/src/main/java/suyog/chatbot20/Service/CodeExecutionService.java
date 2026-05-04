package suyog.chatbot20.Service;

import lombok.SneakyThrows;
import org.springframework.stereotype.Service;
import java.io.File;
import java.io.FileWriter;
import java.util.concurrent.TimeUnit;

@Service
public class CodeExecutionService {

    @SneakyThrows
    public String runJavaCode(String code) {
        if (code == null || code.trim().isEmpty()) return "(No code to run)";

        File file = new File(System.getProperty("java.io.tmpdir"), "TempProgram.java");
        try (FileWriter writer = new FileWriter(file)) {
            writer.write(code);
        }

        Process compile = Runtime.getRuntime().exec(new String[]{"javac", file.getAbsolutePath()});
        boolean compiled = compile.waitFor(10, TimeUnit.SECONDS);
        if (!compiled) return "Compilation timed out.";

        String compileErrors = new String(compile.getErrorStream().readAllBytes());
        if (!compileErrors.isEmpty()) return "Compilation Error:\n" + compileErrors;

        Process run = Runtime.getRuntime().exec(new String[]{"java", "-cp", System.getProperty("java.io.tmpdir"), "TempProgram"});
        boolean finished = run.waitFor(10, TimeUnit.SECONDS);
        if (!finished) { run.destroyForcibly(); return "Runtime timed out (10s)."; }

        String output = new String(run.getInputStream().readAllBytes());
        String errors = new String(run.getErrorStream().readAllBytes());
        if (!errors.isEmpty()) return "Runtime Error:\n" + errors;
        return output.isEmpty() ? "(No output)" : output;
    }
}
