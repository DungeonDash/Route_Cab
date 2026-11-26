package com.project.cabbooking.controller;

import com.project.cabbooking.dto.ApiDtos.*;
import com.project.cabbooking.entity.UserEntity;
import com.project.cabbooking.service.*;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@SecurityRequirement(name = "bearerAuth")
@RequestMapping("/api/bookings")
public class BookingController {
    private final BookingService bookings;
    private final CurrentUserService currentUser;
    public BookingController(BookingService bookings, CurrentUserService currentUser) {
        this.bookings = bookings; this.currentUser = currentUser;
    }

    @PostMapping
    public ResponseEntity<BookingDetails> create(@Valid @RequestBody CreateBookingRequest request) {
        UserEntity user = currentUser.requireCurrentUser();
        return ResponseEntity.status(HttpStatus.CREATED).body(bookings.create(request, user));
    }

    @GetMapping
    public PageResponse<BookingListItem> list(@RequestParam(defaultValue = "0") int page,
                                               @RequestParam(defaultValue = "10") int size) {
        return bookings.listOwn(currentUser.requireCurrentUser(), page, size);
    }

    @GetMapping("/{id}")
    public BookingDetails get(@PathVariable Long id) {
        return bookings.getOwn(id, currentUser.requireCurrentUser());
    }

    @PatchMapping("/{id}/cancel")
    public BookingDetails cancel(@PathVariable Long id) {
        return bookings.cancelOwn(id, currentUser.requireCurrentUser());
    }
}
