package com.project.cabbooking.service;

import com.project.cabbooking.dto.ApiDtos.*;
import com.project.cabbooking.entity.*;
import com.project.cabbooking.exception.ApiException;
import com.project.cabbooking.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class BookingService {
    private final BookingRepository bookings;
    private final DriverRepository drivers;
    private final BookingStatusHistoryRepository histories;
    private final EstimateService estimates;
    public BookingService(BookingRepository bookings, DriverRepository drivers,
                          BookingStatusHistoryRepository histories, EstimateService estimates) {
        this.bookings = bookings; this.drivers = drivers; this.histories = histories; this.estimates = estimates;
    }

    @Transactional
    public BookingDetails create(CreateBookingRequest request, UserEntity user) {
        EstimateResponse estimate = estimates.estimate(request.pickupLat(), request.pickupLng(),
                request.dropLat(), request.dropLng(), request.cabType());
        BookingEntity booking = new BookingEntity();
        booking.setUser(user);
        booking.setPickupAddress(request.pickupAddress().trim());
        booking.setPickupLat(request.pickupLat());
        booking.setPickupLng(request.pickupLng());
        booking.setDropAddress(request.dropAddress().trim());
        booking.setDropLat(request.dropLat());
        booking.setDropLng(request.dropLng());
        booking.setCabType(request.cabType());
        booking.setDistanceKm(estimate.distanceKm());
        booking.setDurationMin(estimate.durationMin());
        booking.setEstimatedFare(estimate.estimatedFare());
        booking.setApproximate(estimate.approximate());
        booking.setStatus(BookingStatus.PENDING);
        bookings.save(booking);
        addHistory(booking, BookingStatus.PENDING, user);
        return toDetails(booking);
    }

    @Transactional(readOnly = true)
    public PageResponse<BookingListItem> listOwn(UserEntity user, int page, int size) {
        return Paging.from(bookings.findByUser_Id(user.getId(), Paging.pageable(page, size, "createdAt")), this::toListItem);
    }

    @Transactional(readOnly = true)
    public BookingDetails getOwn(Long id, UserEntity user) {
        BookingEntity booking = bookings.findByIdAndUser_Id(id, user.getId())
                .orElseThrow(() -> ApiException.notFound("Booking was not found"));
        return toDetails(booking);
    }

    @Transactional
    public BookingDetails cancelOwn(Long id, UserEntity user) {
        BookingEntity booking = bookings.findByIdForUpdate(id)
                .orElseThrow(() -> ApiException.notFound("Booking was not found"));
        if (!booking.getUser().getId().equals(user.getId())) throw ApiException.notFound("Booking was not found");
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw ApiException.conflict("You can cancel a booking only while its status is PENDING");
        }
        changeStatus(booking, BookingStatus.CANCELLED, user);
        return toDetails(booking);
    }

    @Transactional(readOnly = true)
    public PageResponse<BookingListItem> listAll(BookingStatus status, int page, int size) {
        return Paging.from(bookings.findAllFiltered(status, Paging.pageable(page, size, "createdAt")), this::toListItem);
    }

    @Transactional(readOnly = true)
    public BookingDetails getAdmin(Long id) {
        BookingEntity booking = bookings.findById(id).orElseThrow(() -> ApiException.notFound("Booking was not found"));
        return toDetails(booking);
    }

    @Transactional
    public BookingDetails assignDriver(Long bookingId, Long driverId, UserEntity admin) {
        BookingEntity booking = bookings.findByIdForUpdate(bookingId)
                .orElseThrow(() -> ApiException.notFound("Booking was not found"));
        DriverEntity driver = drivers.findByIdForUpdate(driverId)
                .orElseThrow(() -> ApiException.notFound("Driver was not found"));
        DriverAssignmentRules.validate(booking.getStatus(), booking.getCabType(), driver.getStatus(), driver.getCabType());
        driver.setStatus(DriverStatus.BUSY);
        booking.setDriver(driver);
        booking.setStatus(BookingStatus.ASSIGNED);
        addHistory(booking, BookingStatus.ASSIGNED, admin);
        return toDetails(booking);
    }

    @Transactional
    public BookingDetails updateStatus(Long bookingId, BookingStatus target, UserEntity admin) {
        BookingEntity booking = bookings.findByIdForUpdate(bookingId)
                .orElseThrow(() -> ApiException.notFound("Booking was not found"));
        if (!BookingStatusRules.canTransition(booking.getStatus(), target)) {
            throw ApiException.badRequest("Invalid booking status transition from " + booking.getStatus() + " to " + target);
        }
        changeStatus(booking, target, admin);
        return toDetails(booking);
    }

    private void changeStatus(BookingEntity booking, BookingStatus target, UserEntity actor) {
        booking.setStatus(target);
        if ((target == BookingStatus.COMPLETED || target == BookingStatus.CANCELLED) && booking.getDriver() != null) {
            booking.getDriver().setStatus(DriverStatus.AVAILABLE);
        }
        addHistory(booking, target, actor);
    }

    private void addHistory(BookingEntity booking, BookingStatus status, UserEntity actor) {
        BookingStatusHistoryEntity history = new BookingStatusHistoryEntity();
        history.setBooking(booking);
        history.setStatus(status);
        history.setChangedBy(actor);
        histories.save(history);
    }

    private BookingListItem toListItem(BookingEntity booking) {
        return new BookingListItem(booking.getId(), booking.getPickupAddress(), booking.getDropAddress(),
                booking.getCabType(), booking.getDistanceKm(), booking.getDurationMin(), booking.getEstimatedFare(),
                Boolean.TRUE.equals(booking.getApproximate()), booking.getStatus(), booking.getCreatedAt());
    }

    private BookingDetails toDetails(BookingEntity booking) {
        UserEntity user = booking.getUser();
        DriverInfo driverInfo = null;
        if (booking.getDriver() != null) {
            DriverEntity driver = booking.getDriver();
            driverInfo = new DriverInfo(driver.getId(), driver.getName(), driver.getPhone(),
                    driver.getVehicleModel(), driver.getVehicleNumber(), driver.getCabType());
        }
        List<StatusHistoryItem> history = histories.findByBooking_IdOrderByChangedAtAscIdAsc(booking.getId())
                .stream().map(item -> new StatusHistoryItem(item.getStatus(), item.getChangedAt(), item.getChangedBy().getFullName())).toList();
        return new BookingDetails(booking.getId(), user.getId(), user.getFullName(), user.getEmail(), user.getPhone(),
                booking.getPickupAddress(), booking.getPickupLat(), booking.getPickupLng(), booking.getDropAddress(),
                booking.getDropLat(), booking.getDropLng(), booking.getCabType(), booking.getDistanceKm(),
                booking.getDurationMin(), booking.getEstimatedFare(), Boolean.TRUE.equals(booking.getApproximate()),
                booking.getStatus(), driverInfo, history, booking.getCreatedAt(), booking.getUpdatedAt());
    }
}
