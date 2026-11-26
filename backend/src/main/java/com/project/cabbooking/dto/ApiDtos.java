package com.project.cabbooking.dto;

import com.project.cabbooking.entity.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public final class ApiDtos {
    private ApiDtos() {}

    public record RegisterRequest(
            @NotBlank @Size(max = 100) String fullName,
            @NotBlank @Email @Size(max = 150) String email,
            @NotBlank @Pattern(regexp = "^[+0-9][0-9 +()-]{7,14}$", message = "Enter a valid phone number") String phone,
            @NotBlank @Size(min = 8, max = 72) String password) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String password) {}
    public record UserSummary(Long id, String fullName, String email, UserRole role) {}
    public record AuthResponse(String token, UserSummary user) {}
    public record UserProfile(Long id, String fullName, String email, String phone, UserRole role, LocalDateTime createdAt) {}

    public record LocationResult(String displayName, BigDecimal lat, BigDecimal lng) {}
    public record EstimateRequest(
            @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") BigDecimal pickupLat,
            @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") BigDecimal pickupLng,
            @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") BigDecimal dropLat,
            @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") BigDecimal dropLng,
            @NotNull CabType cabType) {}
    public record RoutePoint(double lat, double lng) {}
    public record EstimateResponse(CabType cabType, BigDecimal distanceKm, int durationMin,
                                   BigDecimal estimatedFare, boolean approximate, List<RoutePoint> routeGeometry) {}

    public record CreateBookingRequest(
            @NotBlank @Size(max = 255) String pickupAddress,
            @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") BigDecimal pickupLat,
            @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") BigDecimal pickupLng,
            @NotBlank @Size(max = 255) String dropAddress,
            @NotNull @DecimalMin("-90.0") @DecimalMax("90.0") BigDecimal dropLat,
            @NotNull @DecimalMin("-180.0") @DecimalMax("180.0") BigDecimal dropLng,
            @NotNull CabType cabType) {}

    public record DriverRequest(
            @NotBlank @Size(max = 100) String name,
            @NotBlank @Pattern(regexp = "^[+0-9][0-9 +()-]{7,14}$") String phone,
            @NotBlank @Size(max = 30) String licenseNumber,
            @NotBlank @Size(max = 20) String vehicleNumber,
            @NotBlank @Size(max = 60) String vehicleModel,
            @NotNull CabType cabType) {}
    public record UpdateDriverStatusRequest(@NotNull DriverStatus status) {}
    public record DriverResponse(Long id, String name, String phone, String licenseNumber,
                                 String vehicleNumber, String vehicleModel, CabType cabType,
                                 DriverStatus status, LocalDateTime createdAt) {}

    public record DriverInfo(Long id, String name, String phone, String vehicleModel,
                             String vehicleNumber, CabType cabType) {}
    public record StatusHistoryItem(BookingStatus status, LocalDateTime changedAt, String changedBy) {}
    public record BookingListItem(Long id, String pickupAddress, String dropAddress, CabType cabType,
                                  BigDecimal distanceKm, int durationMin, BigDecimal estimatedFare,
                                  boolean approximate, BookingStatus status, LocalDateTime createdAt) {}
    public record BookingDetails(Long id, Long userId, String passengerName, String passengerEmail,
                                 String passengerPhone, String pickupAddress, BigDecimal pickupLat,
                                 BigDecimal pickupLng, String dropAddress, BigDecimal dropLat,
                                 BigDecimal dropLng, CabType cabType, BigDecimal distanceKm,
                                 int durationMin, BigDecimal estimatedFare, boolean approximate,
                                 BookingStatus status, DriverInfo driver,
                                 List<StatusHistoryItem> statusHistory, LocalDateTime createdAt,
                                 LocalDateTime updatedAt) {}
    public record AssignDriverRequest(@NotNull Long driverId) {}
    public record UpdateBookingStatusRequest(@NotNull BookingStatus status) {}
    public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {}

    public static UserSummary toUserSummary(UserEntity user) {
        return new UserSummary(user.getId(), user.getFullName(), user.getEmail(), user.getRole());
    }
}
