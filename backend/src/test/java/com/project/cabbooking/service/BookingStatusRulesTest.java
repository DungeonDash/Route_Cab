package com.project.cabbooking.service;

import com.project.cabbooking.entity.BookingStatus;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class BookingStatusRulesTest {
    @Test
    void acceptsOnlyDocumentedStatusTransitions() {
        assertTrue(BookingStatusRules.canTransition(BookingStatus.ASSIGNED, BookingStatus.IN_PROGRESS));
        assertTrue(BookingStatusRules.canTransition(BookingStatus.IN_PROGRESS, BookingStatus.COMPLETED));
        assertTrue(BookingStatusRules.canTransition(BookingStatus.PENDING, BookingStatus.CANCELLED));
        assertFalse(BookingStatusRules.canTransition(BookingStatus.PENDING, BookingStatus.IN_PROGRESS));
        assertFalse(BookingStatusRules.canTransition(BookingStatus.COMPLETED, BookingStatus.CANCELLED));
    }
}
