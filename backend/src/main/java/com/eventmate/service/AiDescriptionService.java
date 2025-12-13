package com.eventmate.service;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

@Service
public class AiDescriptionService {

    @Value("${huggingface.token}")
    private String huggingFaceToken;

    @Value("${huggingface.url}")
    private String huggingFaceBaseUrl;
    
    @Value("${huggingface.model}")
    private String huggingFaceModel;

    /**
     * Generate event description based on event title and keywords
     * @param eventTitle The title of the event
     * @param keywords Keywords to include in the description
     * @return AI-generated event description
     */
    public String generateEventDescription(String eventTitle, String keywords) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            
            // Create the full API URL
            String url = huggingFaceBaseUrl + "/models/" + huggingFaceModel;
            
            // Create a more effective prompt for event description generation
            String prompt = "Write a professional, engaging, meaningful event description based on:\n" +
                           "Event Title: " + eventTitle + "\n" +
                           "Keywords: " + keywords + "\n\n" +
                           "Requirements:\n" +
                           "- Make it informative, creative, and attractive.\n" +
                           "- Maintain clear flow and real meaning (no repetition).\n" +
                           "- Use the keywords naturally.\n" +
                           "- Length: 4-6 sentences.\n" +
                           "- Tone: professional, friendly, and easy to understand.\n" +
                           "Return only the event description. Do NOT repeat the instructions or keywords.\n\n" +
                           "Event Description:";
            
            // Prepare the request body for Hugging Face API
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("inputs", prompt);
            requestBody.put("parameters", Map.of(
                "max_new_tokens", 150,
                "temperature", 0.7,
                "top_p", 0.9,
                "repetition_penalty", 1.2
            ));
            
            // Set up headers
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setAccept(Collections.singletonList(MediaType.APPLICATION_JSON));
            headers.set("Authorization", "Bearer " + huggingFaceToken);
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            
            System.out.println("Making API call to: " + url); // Debug log
            System.out.println("Request body: " + requestBody); // Debug log
            
            // Make the API call
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            
            System.out.println("Response status: " + response.getStatusCode()); // Debug log
            System.out.println("Response body: " + response.getBody()); // Debug log
            
            // Check if the response is successful
            if (!response.getStatusCode().is2xxSuccessful()) {
                System.err.println("Hugging Face API Error: " + response.getStatusCode());
                // Fallback to a template-based description
                return generateFallbackDescription(eventTitle, keywords);
            }
            
            // Parse the response as JSON
            try {
                ObjectMapper objectMapper = new ObjectMapper();
                JsonNode rootNode = objectMapper.readTree(response.getBody());
                
                // Check if it's an array or object
                if (rootNode.isArray() && rootNode.size() > 0) {
                    JsonNode firstElement = rootNode.get(0);
                    if (firstElement.has("generated_text")) {
                        String result = firstElement.get("generated_text").asText().trim();
                        // Remove the prompt from the result if it's included
                        if (result.startsWith(prompt)) {
                            result = result.substring(prompt.length()).trim();
                        }
                        return result;
                    }
                } else if (rootNode.has("generated_text")) {
                    String result = rootNode.get("generated_text").asText().trim();
                    // Remove the prompt from the result if it's included
                    if (result.startsWith(prompt)) {
                        result = result.substring(prompt.length()).trim();
                    }
                    return result;
                }
            } catch (Exception e) {
                System.err.println("Error parsing JSON response: " + e.getMessage());
                // Try to extract the text directly from the response
                String responseBody = response.getBody();
                if (responseBody != null && responseBody.contains("[{\"generated_text\":\"")) {
                    // Simple string extraction as fallback
                    int start = responseBody.indexOf("\"generated_text\":\"") + 18;
                    int end = responseBody.indexOf("\"}]", start);
                    if (start > 17 && end > start) {
                        String result = responseBody.substring(start, end);
                        // Remove escape characters
                        result = result.replace("\\n", "\n").replace("\\\"", "\"");
                        // Remove the prompt from the result if it's included
                        if (result.startsWith(prompt)) {
                            result = result.substring(prompt.length()).trim();
                        }
                        return result;
                    }
                }
                // Fallback to a template-based description
                return generateFallbackDescription(eventTitle, keywords);
            }
            
            // Fallback to a template-based description
            return generateFallbackDescription(eventTitle, keywords);
        } catch (Exception e) {
            e.printStackTrace();
            // Fallback to a template-based description
            return generateFallbackDescription(eventTitle, keywords);
        }
    }
    
    /**
     * Generate event description based only on event title
     * @param eventTitle The title of the event
     * @return AI-generated event description
     */
    public String generateEventDescription(String eventTitle) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            
            // Create the full API URL
            String url = huggingFaceBaseUrl + "/models/" + huggingFaceModel;
            
            // Create a more effective prompt for event description generation
            String prompt = "Write a professional, engaging, meaningful event description for an event titled '" + 
                           eventTitle + "'.\n\n" +
                           "Requirements:\n" +
                           "- Make it informative, creative, and attractive.\n" +
                           "- Length: 4-6 sentences.\n" +
                           "- Tone: professional, friendly, and easy to understand.\n" +
                           "Return only the event description.\n\n" +
                           "Event Description:";
            
            // Prepare the request body for Hugging Face API
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("inputs", prompt);
            requestBody.put("parameters", Map.of(
                "max_new_tokens", 150,
                "temperature", 0.7,
                "top_p", 0.9,
                "repetition_penalty", 1.2
            ));
            
            // Set up headers
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setAccept(Collections.singletonList(MediaType.APPLICATION_JSON));
            headers.set("Authorization", "Bearer " + huggingFaceToken);
            
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);
            
            System.out.println("Making API call to: " + url); // Debug log
            System.out.println("Request body: " + requestBody); // Debug log
            
            // Make the API call
            ResponseEntity<String> response = restTemplate.postForEntity(url, entity, String.class);
            
            System.out.println("Response status: " + response.getStatusCode()); // Debug log
            System.out.println("Response body: " + response.getBody()); // Debug log
            
            // Check if the response is successful
            if (!response.getStatusCode().is2xxSuccessful()) {
                System.err.println("Hugging Face API Error: " + response.getStatusCode());
                // Fallback to a template-based description
                return generateFallbackDescription(eventTitle);
            }
            
            // Parse the response as JSON
            try {
                ObjectMapper objectMapper = new ObjectMapper();
                JsonNode rootNode = objectMapper.readTree(response.getBody());
                
                // Check if it's an array or object
                if (rootNode.isArray() && rootNode.size() > 0) {
                    JsonNode firstElement = rootNode.get(0);
                    if (firstElement.has("generated_text")) {
                        String result = firstElement.get("generated_text").asText().trim();
                        // Remove the prompt from the result if it's included
                        if (result.startsWith(prompt)) {
                            result = result.substring(prompt.length()).trim();
                        }
                        return result;
                    }
                } else if (rootNode.has("generated_text")) {
                    String result = rootNode.get("generated_text").asText().trim();
                    // Remove the prompt from the result if it's included
                    if (result.startsWith(prompt)) {
                        result = result.substring(prompt.length()).trim();
                    }
                    return result;
                }
            } catch (Exception e) {
                System.err.println("Error parsing JSON response: " + e.getMessage());
                // Try to extract the text directly from the response
                String responseBody = response.getBody();
                if (responseBody != null && responseBody.contains("[{\"generated_text\":\"")) {
                    // Simple string extraction as fallback
                    int start = responseBody.indexOf("\"generated_text\":\"") + 18;
                    int end = responseBody.indexOf("\"}]", start);
                    if (start > 17 && end > start) {
                        String result = responseBody.substring(start, end);
                        // Remove escape characters
                        result = result.replace("\\n", "\n").replace("\\\"", "\"");
                        // Remove the prompt from the result if it's included
                        if (result.startsWith(prompt)) {
                            result = result.substring(prompt.length()).trim();
                        }
                        return result;
                    }
                }
                // Fallback to a template-based description
                return generateFallbackDescription(eventTitle);
            }
            
            // Fallback to a template-based description
            return generateFallbackDescription(eventTitle);
        } catch (Exception e) {
            e.printStackTrace();
            // Fallback to a template-based description
            return generateFallbackDescription(eventTitle);
        }
    }
    
    /**
     * Generate a fallback description when AI service is not available
     * @param eventTitle The title of the event
     * @param keywords Keywords to include in the description
     * @return Template-based event description
     */
    private String generateFallbackDescription(String eventTitle, String keywords) {
        return "Join us for " + eventTitle + ", an engaging event designed to provide valuable insights and networking opportunities. " +
               "This event brings together experts and enthusiasts to explore the latest trends and innovations. " +
               "Participants will have the chance to learn from industry leaders and connect with like-minded professionals. " +
               "Don't miss this opportunity to enhance your knowledge and expand your professional network. " +
               "We look forward to seeing you at this exciting event!";
    }
    
    /**
     * Generate a fallback description when AI service is not available
     * @param eventTitle The title of the event
     * @return Template-based event description
     */
    private String generateFallbackDescription(String eventTitle) {
        return "Join us for " + eventTitle + ", an engaging event designed to provide valuable insights and networking opportunities. " +
               "This event brings together experts and enthusiasts to explore the latest trends and innovations. " +
               "Participants will have the chance to learn from industry leaders and connect with like-minded professionals. " +
               "Don't miss this opportunity to enhance your knowledge and expand your professional network. " +
               "We look forward to seeing you at this exciting event!";
    }
}