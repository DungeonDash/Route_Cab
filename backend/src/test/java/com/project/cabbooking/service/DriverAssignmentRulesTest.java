package com.project.cabbooking.service;

import com.project.cabbooking.entity.*;
import com.project.cabbooking.exception.ApiException;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class DriverAssignmentRulesTest {
    @Test
    void acceptsAvailableDriverWithMatchingCabTypeForPendingBooking() {
        assertDoesNotThrow(() -> DriverAssignmentRules.validate(
                BookingStatus.PENDING, CabType.SEDAN, DriverStatus.AVAILABLE, CabType.SEDAN));
    }

    @Test
    void rejectsNonPendingBookings() {
        assertThrows(ApiException.class, () -> DriverAssignmentRules.validate(
                BookingStatus.ASSIGNED, CabType.SEDAN, DriverStatus.AVAILABLE, CabType.SEDAN));
    }

    @Test
    void rejectsBusyDriver() {
        assertThrows(ApiException.class, () -> DriverAssignmentRules.validate(
                BookingStatus.PENDING, CabType.SEDAN, DriverStatus.BUSY, CabType.SEDAN));
    }

    @Test
    void rejectsMismatchedCabType() {
        assertThrows(ApiException.class, () -> DriverAssignmentRules.validate(
                BookingStatus.PENDING, CabType.SUV, DriverStatus.AVAILABLE, CabType.MINI));
    }
}
