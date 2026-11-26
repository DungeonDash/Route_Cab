package com.project.cabbooking.controller;

import com.project.cabbooking.dto.ApiDtos.LocationResult;
import com.project.cabbooking.service.LocationService;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.math.BigDecimal;
import java.util.List;

@RestController
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/locations")
public class LocationController {
    private final LocationService locations;
    public LocationController(LocationService locations) { this.locations = locations; }

    @GetMapping("/search")
    public List<LocationResult> search(@RequestParam String q) { return locations.search(q); }

    @GetMapping("/reverse")
    public LocationResult reverse(@RequestParam BigDecimal lat, @RequestParam BigDecimal lng) {
        return locations.reverse(lat, lng);
    }
}
