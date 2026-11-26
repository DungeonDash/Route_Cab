package com.project.cabbooking.service;

import com.project.cabbooking.client.NominatimClient;
import com.project.cabbooking.dto.ApiDtos.LocationResult;
import com.project.cabbooking.exception.ApiException;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.List;

@Service
public class LocationService {
    private final NominatimClient nominatim;
    public LocationService(NominatimClient nominatim) { this.nominatim = nominatim; }

    public List<LocationResult> search(String query) {
        if (query == null || query.trim().length() < 3) throw ApiException.badRequest("Search text must contain at least 3 characters");
        return nominatim.search(query.trim());
    }
    public LocationResult reverse(BigDecimal lat, BigDecimal lng) {
        return nominatim.reverse(lat, lng);
    }
}
