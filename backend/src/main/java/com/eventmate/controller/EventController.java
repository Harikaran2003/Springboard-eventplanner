package com.eventmate.controller;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.eventmate.model.Event;
import com.eventmate.service.AiDescriptionService;
import com.eventmate.service.EventService;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventService eventService;
    
    @Autowired
    private AiDescriptionService aiDescriptionService;

    @GetMapping
    public List<Event> getAllEvents() {
        return eventService.getAllEvents();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> getEventById(@PathVariable Long id) {
        Optional<Event> event = eventService.getEventById(id);
        if (event.isPresent()) {
            return ResponseEntity.ok(event.get());
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public Event createEvent(@RequestBody Event event) {
        return eventService.saveEvent(event);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Event> updateEvent(@PathVariable Long id, @RequestBody Event eventDetails) {
        Optional<Event> event = eventService.getEventById(id);
        if (event.isPresent()) {
            Event updatedEvent = event.get();
            updatedEvent.setName(eventDetails.getName());
            updatedEvent.setDescription(eventDetails.getDescription());
            updatedEvent.setEventDate(eventDetails.getEventDate());
            updatedEvent.setEventPackage(eventDetails.getEventPackage());
            updatedEvent.setServices(eventDetails.getServices());
            updatedEvent.setPrice(eventDetails.getPrice());
            return ResponseEntity.ok(eventService.saveEvent(updatedEvent));
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Void> deleteEvent(@PathVariable Long id) {
        System.out.println("Delete event request received for ID: " + id);
        try {
            eventService.deleteEvent(id);
            System.out.println("Event deleted successfully for ID: " + id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            System.err.println("Error deleting event with ID " + id + ": " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }
    
    @PostMapping("/generate-description")
    public ResponseEntity<Map<String, String>> generateEventDescription(@RequestBody Map<String, String> request) {
        try {
            String eventName = request.get("eventName");
            String keywords = request.get("keywords");
            
            if (eventName == null || eventName.isEmpty()) {
                return ResponseEntity.badRequest().build();
            }
            
            String description = aiDescriptionService.generateEventDescription(eventName, keywords != null ? keywords : "");
            
            return ResponseEntity.ok(Map.of("description", description));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}