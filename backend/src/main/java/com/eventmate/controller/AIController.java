package com.eventmate.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.eventmate.service.AiDescriptionService;

@RestController
@RequestMapping("/api/ai")
public class AIController {

    @Autowired
    private AiDescriptionService aiDescriptionService;

    /**
     * Endpoint to generate event description using Hugging Face AI
     * @param request JSON object containing eventTitle and optionally keywords
     * @return AI-generated event description
     */
    @PostMapping("/generate")
    public ResponseEntity<Map<String, String>> generateEventDescription(@RequestBody Map<String, String> request) {
        try {
            String eventTitle = request.get("eventTitle");
            
            if (eventTitle == null || eventTitle.trim().isEmpty()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Event title is required"));
            }
            
            String description;
            
            // Check if keywords are provided
            String keywords = request.get("keywords");
            if (keywords != null && !keywords.trim().isEmpty()) {
                // Generate description with keywords
                description = aiDescriptionService.generateEventDescription(eventTitle, keywords);
            } else {
                // Generate description with title only
                description = aiDescriptionService.generateEventDescription(eventTitle);
            }
            
            return ResponseEntity.ok(Map.of("description", description));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body(Map.of("error", "Failed to generate description: " + e.getMessage()));
        }
    }
}