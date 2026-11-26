package com.project.cabbooking.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.project.cabbooking.dto.ApiDtos.RoutePoint;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Component
public class OsrmClient {
    public record RouteMetrics(BigDecimal distanceKm, int durationMin, List<RoutePoint> geometry, boolean approximate) {}
    private final RestClient restClient;
    private final String baseUrl;
    private final double roadFactor;
    private final double averageSpeedKmh;

    public OsrmClient(@Qualifier("osrmRestClient") RestClient restClient,
                      @Value("${app.routing.osrm-base-url}") String baseUrl,
                      @Value("${app.routing.fallback-road-factor:1.3}") double roadFactor,
                      @Value("${app.routing.fallback-average-speed-kmh:25}") double averageSpeedKmh) {
        this.restClient = restClient;
        this.baseUrl = baseUrl;
        this.roadFactor = roadFactor;
        this.averageSpeedKmh = averageSpeedKmh;
    }

    public RouteMetrics route(BigDecimal pickupLat, BigDecimal pickupLng, BigDecimal dropLat, BigDecimal dropLng) {
        try {
            String coordinates = pickupLng + "," + pickupLat + ";" + dropLng + "," + dropLat;
            JsonNode response = restClient.get()
                    .uri(baseUrl + "/route/v1/driving/" + coordinates + "?overview=full&geometries=geojson")
                    .retrieve().body(JsonNode.class);
            JsonNode route = response == null ? null : response.path("routes").path(0);
            if (route == null || route.isMissingNode() || !"Ok".equals(response.path("code").asText())) {
                return fallback(pickupLat, pickupLng, dropLat, dropLng);
            }
            BigDecimal distanceKm = BigDecimal.valueOf(route.path("distance").asDouble() / 1000.0)
                    .setScale(2, java.math.RoundingMode.HALF_UP);
            int duration = Math.max(1, (int) Math.ceil(route.path("duration").asDouble() / 60.0));
            List<RoutePoint> points = new ArrayList<>();
            JsonNode coordinatesArray = route.path("geometry").path("coordinates");
            List<RoutePoint> finalPoints = points;
            coordinatesArray.forEach(pair -> {
                if (pair.size() >= 2) finalPoints.add(new RoutePoint(pair.get(1).asDouble(), pair.get(0).asDouble()));
            });
            if (points.isEmpty()) points = List.of(new RoutePoint(pickupLat.doubleValue(), pickupLng.doubleValue()),
                    new RoutePoint(dropLat.doubleValue(), dropLng.doubleValue()));
            return new RouteMetrics(distanceKm, duration, points, false);
        } catch (Exception ex) {
            return fallback(pickupLat, pickupLng, dropLat, dropLng);
        }
    }

    private RouteMetrics fallback(BigDecimal pickupLat, BigDecimal pickupLng, BigDecimal dropLat, BigDecimal dropLng) {
        double lat1 = Math.toRadians(pickupLat.doubleValue());
        double lat2 = Math.toRadians(dropLat.doubleValue());
        double deltaLat = lat2 - lat1;
        double deltaLng = Math.toRadians(dropLng.doubleValue() - pickupLng.doubleValue());
        double a = Math.sin(deltaLat / 2) * Math.sin(deltaLat / 2)
                + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLng / 2) * Math.sin(deltaLng / 2);
        double haversineKm = 6371.0 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        BigDecimal roadDistance = BigDecimal.valueOf(haversineKm * roadFactor).setScale(2, java.math.RoundingMode.HALF_UP);
        int minutes = Math.max(1, (int) Math.ceil((roadDistance.doubleValue() / averageSpeedKmh) * 60.0));
        List<RoutePoint> line = List.of(new RoutePoint(pickupLat.doubleValue(), pickupLng.doubleValue()),
                new RoutePoint(dropLat.doubleValue(), dropLng.doubleValue()));
        return new RouteMetrics(roadDistance, minutes, line, true);
    }
}
