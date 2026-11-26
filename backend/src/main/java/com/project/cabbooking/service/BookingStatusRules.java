package com.project.cabbooking.service;

import com.project.cabbooking.entity.BookingStatus;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

public final class BookingStatusRules {
    private static final Map<BookingStatus, Set<BookingStatus>> ALLOWED = new EnumMap<>(BookingStatus.class);
    static {
        ALLOWED.put(BookingStatus.PENDING, EnumSet.of(BookingStatus.CANCELLED));
        ALLOWED.put(BookingStatus.ASSIGNED, EnumSet.of(BookingStatus.IN_PROGRESS, BookingStatus.CANCELLED));
        ALLOWED.put(BookingStatus.IN_PROGRESS, EnumSet.of(BookingStatus.COMPLETED, BookingStatus.CANCELLED));
        ALLOWED.put(BookingStatus.COMPLETED, EnumSet.noneOf(BookingStatus.class));
        ALLOWED.put(BookingStatus.CANCELLED, EnumSet.noneOf(BookingStatus.class));
    }
    private BookingStatusRules() {}
    public static boolean canTransition(BookingStatus from, BookingStatus to) {
        return ALLOWED.getOrDefault(from, Set.of()).contains(to);
    }
}
