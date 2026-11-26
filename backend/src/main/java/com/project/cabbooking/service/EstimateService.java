package com.project.cabbooking.service;

import com.project.cabbooking.client.OsrmClient;
import com.project.cabbooking.config.FareProperties;
import com.project.cabbooking.dto.ApiDtos.EstimateResponse;
import com.project.cabbooking.entity.CabType;
import com.project.cabbooking.exception.ApiException;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class EstimateService {
    private final OsrmClient osrmClient;
    private final FareProperties fareProperties;

    public EstimateService(OsrmClient osrmClient, FareProperties fareProperties) {
        this.osrmClient = osrmClient;
        this.fareProperties = fareProperties;
    }

    public EstimateResponse estimate(BigDecimal pickupLat, BigDecimal pickupLng,
                                     BigDecimal dropLat, BigDecimal dropLng, CabType cabType) {
        if (pickupLat.compareTo(dropLat) == 0 && pickupLng.compareTo(dropLng) == 0) {
            throw ApiException.badRequest("Pickup and drop-off locations must be different");
        }
        OsrmClient.RouteMetrics route = osrmClient.route(pickupLat, pickupLng, dropLat, dropLng);
        if (route.distanceKm().compareTo(new BigDecimal("0.50")) < 0) {
            throw ApiException.badRequest("The trip distance must be at least 0.5 km");
        }
        FareProperties.FareRate rate = fareProperties.getRates().get(cabType);
        if (rate == null) throw ApiException.badRequest("Fare configuration is missing for the selected cab type");
        BigDecimal calculated = rate.getBaseFare()
                .add(rate.getPerKmRate().multiply(route.distanceKm()))
                .add(rate.getPerMinRate().multiply(BigDecimal.valueOf(route.durationMin())));
        BigDecimal fare = calculated.max(rate.getMinimumFare()).setScale(0, RoundingMode.HALF_UP);
        return new EstimateResponse(cabType, route.distanceKm(), route.durationMin(), fare,
                route.approximate(), route.geometry());
    }
}
