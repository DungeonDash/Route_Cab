package com.project.cabbooking.controller;

import com.project.cabbooking.dto.ApiDtos.*;
import com.project.cabbooking.entity.*;
import com.project.cabbooking.service.*;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/admin/bookings")
public class AdminBookingController {
    private final BookingService bookings;
    private final CurrentUserService currentUser;
    public AdminBookingController(BookingService bookings, CurrentUserService currentUser) {
        this.bookings = bookings; this.currentUser = currentUser;
    }

    @GetMapping
    public PageResponse<BookingListItem> list(@RequestParam(required = false) BookingStatus status,
                                               @RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "10") int size) {
        return bookings.listAll(status, page, size);
    }
    @GetMapping("/{id}")
    public BookingDetails get(@PathVariable Long id) { return bookings.getAdmin(id); }
    @PatchMapping("/{id}/assign")
    public BookingDetails assign(@PathVariable Long id, @Valid @RequestBody AssignDriverRequest request) {
        return bookings.assignDriver(id, request.driverId(), currentUser.requireCurrentUser());
    }
    @PatchMapping("/{id}/status")
    public BookingDetails updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateBookingStatusRequest request) {
        return bookings.updateStatus(id, request.status(), currentUser.requireCurrentUser());
    }
}
