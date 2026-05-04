package suyog.chatbot20.Service;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class UploadService {

    /**
     * Extract plain text from an uploaded PDF using Apache PDFBox 3.x.
     * NOTE: PDFBox 3.x removed PDDocument.load(InputStream).
     *       Use Loader.loadPDF(byte[]) instead.
     */
    public String extractPdfText(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return "(No file received)";
        }
        try {
            byte[] bytes = file.getBytes();
            try (PDDocument doc = Loader.loadPDF(bytes)) {
                PDFTextStripper stripper = new PDFTextStripper();
                String text = stripper.getText(doc).trim();
                if (text.length() > 8000) {
                    text = text.substring(0, 8000) + "\n\n[... content truncated ...]";
                }
                return text.isEmpty() ? "(PDF appears to be empty or image-based)" : text;
            }
        } catch (Exception e) {
            return "Could not extract text: " + e.getMessage();
        }
    }

    /**
     * Handle audio upload — acknowledges receipt.
     * Wire a transcription API here (Whisper / Groq audio) when ready.
     */
    public String handleAudio(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            return "No audio file received.";
        }
        String name = file.getOriginalFilename();
        long   size = file.getSize();
        return String.format(
            "Audio file '%s' (%d KB) received successfully. " +
            "Transcription integration coming soon.", name, size / 1024);
    }
}
