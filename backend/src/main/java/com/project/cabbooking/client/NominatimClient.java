package com.project.cabbooking.client;

import com.fasterxml.jackson.databind.JsonNode;
import com.project.cabbooking.dto.ApiDtos.LocationResult;
import com.project.cabbooking.exception.ApiException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;
import java.math.BigDecimal;
import java.net.URI;
import java.time.Instant;
import java.util.*;

@Component
public class NominatimClient {
    private record CacheEntry(JsonNode value, Instant expiresAt) {}
    private final RestClient restClient;
    private final String baseUrl;
    private final String userAgent;
    private final long cacheMinutes;
    private final Map<String, CacheEntry> cache = new HashMap<>();
    private long lastRequestAt;

    public NominatimClient(@Qualifier("nominatimRestClient") RestClient restClient,
                           @Value("${app.nominatim.base-url}") String baseUrl,
                           @Value("${app.nominatim.user-agent}") String userAgent,
                           @Value("${app.nominatim.cache-minutes:5}") long cacheMinutes) {
        this.restClient = restClient;
        this.baseUrl = baseUrl;
        this.userAgent = userAgent;
        this.cacheMinutes = cacheMinutes;
    }

    public List<LocationResult> search(String query) {
        URI uri = UriComponentsBuilder.fromHttpUrl(baseUrl + "/search")
                .queryParam("q", query).queryParam("format", "jsonv2")
                .queryParam("limit", 5).build().encode().toUri();
        JsonNode response = getCached(uri);
        List<LocationResult> results = new ArrayList<>();
        if (response != null && response.isArray()) {
            response.forEach(node -> {
                String display = node.path("display_name").asText("");
                String lat = node.path("lat").asText();
                String lon = node.path("lon").asText();
                if (!display.isBlank() && !lat.isBlank() && !lon.isBlank()) {
                    results.add(new LocationResult(display, new BigDecimal(lat), new BigDecimal(lon)));
                }
            });
        }
        return results;
    }

    public LocationResult reverse(BigDecimal lat, BigDecimal lng) {
        URI uri = UriComponentsBuilder.fromHttpUrl(baseUrl + "/reverse")
                .queryParam("lat", lat).queryParam("lon", lng)
                .queryParam("format", "jsonv2").build().encode().toUri();
        JsonNode response = getCached(uri);
        String display = response == null ? "" : response.path("display_name").asText("");
        if (display.isBlank()) throw ApiException.unavailable("The location service could not resolve this map point");
        return new LocationResult(display, lat, lng);
    }

    private synchronized JsonNode getCached(URI uri) {
        String key = uri.toString();
        CacheEntry cached = cache.get(key);
        if (cached != null && cached.expiresAt().isAfter(Instant.now())) return cached.value();
        try {
            long wait = 1000 - (System.currentTimeMillis() - lastRequestAt);
            if (lastRequestAt > 0 && wait > 0) Thread.sleep(wait);
            JsonNode result = restClient.get().uri(uri).header("User-Agent", userAgent)
                    .retrieve().body(JsonNode.class);
            lastRequestAt = System.currentTimeMillis();
            if (result == null) throw ApiException.unavailable("The location service returned an empty response");
            cache.put(key, new CacheEntry(result, Instant.now().plusSeconds(cacheMinutes * 60)));
            return result;
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            throw ApiException.unavailable("Location lookup was interrupted. Please try again.");
        } catch (ApiException ex) {
            throw ex;
        } catch (Exception ex) {
            lastRequestAt = System.currentTimeMillis();
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, "The location service is temporarily unavailable");
        }
    }
}
