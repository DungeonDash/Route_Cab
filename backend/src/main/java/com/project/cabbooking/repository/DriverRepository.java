package com.project.cabbooking.repository;

import com.project.cabbooking.entity.CabType;
import com.project.cabbooking.entity.DriverEntity;
import com.project.cabbooking.entity.DriverStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import java.util.List;
import java.util.Optional;

public interface DriverRepository extends JpaRepository<DriverEntity, Long> {
    boolean existsByPhone(String phone);
    boolean existsByLicenseNumber(String licenseNumber);
    boolean existsByVehicleNumber(String vehicleNumber);
    boolean existsByPhoneAndIdNot(String phone, Long id);
    boolean existsByLicenseNumberAndIdNot(String licenseNumber, Long id);
    boolean existsByVehicleNumberAndIdNot(String vehicleNumber, Long id);

    @Query("select d from DriverEntity d where (:search is null or :search = '' or " +
            "lower(d.name) like lower(concat('%', :search, '%')) or d.phone like concat('%', :search, '%'))")
    Page<DriverEntity> search(@Param("search") String search, Pageable pageable);

    List<DriverEntity> findByStatusAndCabTypeOrderByNameAsc(DriverStatus status, CabType cabType);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select d from DriverEntity d where d.id = :id")
    Optional<DriverEntity> findByIdForUpdate(@Param("id") Long id);
}
