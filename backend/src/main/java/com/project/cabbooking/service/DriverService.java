package com.project.cabbooking.service;

import com.project.cabbooking.dto.ApiDtos.*;
import com.project.cabbooking.entity.*;
import com.project.cabbooking.exception.ApiException;
import com.project.cabbooking.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class DriverService {
    private final DriverRepository drivers;
    private final BookingRepository bookings;
    public DriverService(DriverRepository drivers, BookingRepository bookings) {
        this.drivers = drivers; this.bookings = bookings;
    }

    @Transactional
    public DriverResponse create(DriverRequest request) {
        assertUnique(request, null);
        DriverEntity driver = new DriverEntity();
        apply(driver, request);
        driver.setStatus(DriverStatus.AVAILABLE);
        return toResponse(drivers.save(driver));
    }

    @Transactional(readOnly = true)
    public PageResponse<DriverResponse> list(String search, int page, int size) {
        return Paging.from(drivers.search(search == null ? "" : search.trim(), Paging.pageable(page, size, "createdAt")), this::toResponse);
    }

    @Transactional(readOnly = true)
    public DriverResponse get(Long id) { return toResponse(requireDriver(id)); }

    @Transactional
    public DriverResponse update(Long id, DriverRequest request) {
        DriverEntity driver = drivers.findByIdForUpdate(id)
                .orElseThrow(() -> ApiException.notFound("Driver was not found"));
        assertUnique(request, id);
        apply(driver, request);
        return toResponse(driver);
    }

    @Transactional
    public DriverResponse updateStatus(Long id, DriverStatus status) {
        if (status == DriverStatus.BUSY) throw ApiException.badRequest("BUSY is managed automatically by active bookings");
        DriverEntity driver = drivers.findByIdForUpdate(id)
                .orElseThrow(() -> ApiException.notFound("Driver was not found"));
        if (driver.getStatus() == DriverStatus.BUSY) {
            throw ApiException.conflict("This driver has an active booking and cannot be changed manually");
        }
        driver.setStatus(status);
        return toResponse(driver);
    }

    @Transactional
    public void delete(Long id) {
        DriverEntity driver = drivers.findByIdForUpdate(id)
                .orElseThrow(() -> ApiException.notFound("Driver was not found"));
        if (bookings.existsByDriver_Id(id)) {
            throw ApiException.conflict("This driver has booking records. Set the driver to INACTIVE instead of deleting.");
        }
        drivers.delete(driver);
    }

    @Transactional(readOnly = true)
    public List<DriverResponse> available(CabType cabType) {
        if (cabType == null) throw ApiException.badRequest("cabType is required");
        return drivers.findByStatusAndCabTypeOrderByNameAsc(DriverStatus.AVAILABLE, cabType)
                .stream().map(this::toResponse).toList();
    }

    private DriverEntity requireDriver(Long id) {
        return drivers.findById(id).orElseThrow(() -> ApiException.notFound("Driver was not found"));
    }
    private void assertUnique(DriverRequest request, Long currentId) {
        String phone = request.phone().trim();
        String license = request.licenseNumber().trim().toUpperCase();
        String vehicle = request.vehicleNumber().trim().toUpperCase();
        boolean duplicate = currentId == null
                ? drivers.existsByPhone(phone) || drivers.existsByLicenseNumber(license) || drivers.existsByVehicleNumber(vehicle)
                : drivers.existsByPhoneAndIdNot(phone, currentId)
                    || drivers.existsByLicenseNumberAndIdNot(license, currentId)
                    || drivers.existsByVehicleNumberAndIdNot(vehicle, currentId);
        if (duplicate) throw ApiException.conflict("Phone, license number and vehicle number must each be unique");
    }
    private void apply(DriverEntity driver, DriverRequest request) {
        driver.setName(request.name().trim());
        driver.setPhone(request.phone().trim());
        driver.setLicenseNumber(request.licenseNumber().trim().toUpperCase());
        driver.setVehicleNumber(request.vehicleNumber().trim().toUpperCase());
        driver.setVehicleModel(request.vehicleModel().trim());
        driver.setCabType(request.cabType());
    }
    private DriverResponse toResponse(DriverEntity driver) {
        return new DriverResponse(driver.getId(), driver.getName(), driver.getPhone(), driver.getLicenseNumber(),
                driver.getVehicleNumber(), driver.getVehicleModel(), driver.getCabType(), driver.getStatus(), driver.getCreatedAt());
    }
}
