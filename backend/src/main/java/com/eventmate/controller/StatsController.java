package com.eventmate.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.eventmate.dto.StatsDTO;
import com.eventmate.service.StatsService;

@RestController
@RequestMapping("/api/stats")
@CrossOrigin(origins = "http://localhost:3001")
public class StatsController {
    
    @Autowired
    private StatsService statsService;
    
    @GetMapping("/dashboard")
    public ResponseEntity<StatsDTO> getDashboardStats() {
        try {
            StatsDTO stats = statsService.getDashboardStats();
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}