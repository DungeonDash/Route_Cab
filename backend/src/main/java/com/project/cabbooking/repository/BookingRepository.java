package com.project.cabbooking.repository;

import com.project.cabbooking.entity.BookingEntity;
import com.project.cabbooking.entity.BookingStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface BookingRepository extends JpaRepository<BookingEntity, Long> {
    Page<BookingEntity> findByUser_Id(Long userId, Pageable pageable);
    Optional<BookingEntity> findByIdAndUser_Id(Long id, Long userId);
    boolean existsByDriver_Id(Long driverId);

    @Query("select b from BookingEntity b where (:status is null or b.status = :status)")
    Page<BookingEntity> findAllFiltered(@Param("status") BookingStatus status, Pageable pageable);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select b from BookingEntity b where b.id = :id")
    Optional<BookingEntity> findByIdForUpdate(@Param("id") Long id);
}
