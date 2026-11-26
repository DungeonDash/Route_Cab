package com.project.cabbooking.service;

import com.project.cabbooking.entity.*;
import com.project.cabbooking.exception.ApiException;

public final class DriverAssignmentRules {
    private DriverAssignmentRules() {}

    public static void validate(BookingStatus bookingStatus, CabType bookingCabType,
                                DriverStatus driverStatus, CabType driverCabType) {
        if (bookingStatus != BookingStatus.PENDING) {
            throw ApiException.conflict("A driver can be assigned only to a PENDING booking");
        }
        if (driverStatus != DriverStatus.AVAILABLE) {
            throw ApiException.conflict("The selected driver is not AVAILABLE");
        }
        if (driverCabType != bookingCabType) {
            throw ApiException.conflict("The driver cab type does not match the booking");
        }
    }
}
