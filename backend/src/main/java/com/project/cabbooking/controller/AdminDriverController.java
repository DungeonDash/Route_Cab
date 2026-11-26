package com.project.cabbooking.controller;

import com.project.cabbooking.dto.ApiDtos.*;
import com.project.cabbooking.entity.*;
import com.project.cabbooking.service.DriverService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.util.List;

@RestController
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/admin/drivers")
public class AdminDriverController {
    private final DriverService drivers;
    public AdminDriverController(DriverService drivers) { this.drivers = drivers; }

    @PostMapping
    public ResponseEntity<DriverResponse> create(@Valid @RequestBody DriverRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(drivers.create(request));
    }
    @GetMapping
    public PageResponse<DriverResponse> list(@RequestParam(required = false) String search,
                                              @RequestParam(defaultValue = "0") int page,
                                              @RequestParam(defaultValue = "10") int size) {
        return drivers.list(search, page, size);
    }
    @GetMapping("/available")
    public List<DriverResponse> available(@RequestParam CabType cabType) { return drivers.available(cabType); }
    @GetMapping("/{id}")
    public DriverResponse get(@PathVariable Long id) { return drivers.get(id); }
    @PutMapping("/{id}")
    public DriverResponse update(@PathVariable Long id, @Valid @RequestBody DriverRequest request) {
        return drivers.update(id, request);
    }
    @PatchMapping("/{id}/status")
    public DriverResponse updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateDriverStatusRequest request) {
        return drivers.updateStatus(id, request.status());
    }
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        drivers.delete(id);
        return ResponseEntity.noContent().build();
    }
}
