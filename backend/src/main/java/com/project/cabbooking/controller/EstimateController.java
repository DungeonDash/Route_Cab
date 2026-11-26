package com.project.cabbooking.controller;

import com.project.cabbooking.dto.ApiDtos.*;
import com.project.cabbooking.service.EstimateService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/estimates")
public class EstimateController {
    private final EstimateService estimates;
    public EstimateController(EstimateService estimates) { this.estimates = estimates; }

    @PostMapping
    public EstimateResponse estimate(@Valid @RequestBody EstimateRequest request) {
        return estimates.estimate(request.pickupLat(), request.pickupLng(), request.dropLat(), request.dropLng(), request.cabType());
    }
}
