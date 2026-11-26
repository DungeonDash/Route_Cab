package com.project.cabbooking.repository;

import com.project.cabbooking.entity.BookingStatusHistoryEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookingStatusHistoryRepository extends JpaRepository<BookingStatusHistoryEntity, Long> {
    List<BookingStatusHistoryEntity> findByBooking_IdOrderByChangedAtAscIdAsc(Long bookingId);
}
