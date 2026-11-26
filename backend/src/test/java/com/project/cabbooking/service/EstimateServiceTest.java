package com.project.cabbooking.service;

import com.project.cabbooking.client.OsrmClient;
import com.project.cabbooking.config.FareProperties;
import com.project.cabbooking.dto.ApiDtos.RoutePoint;
import com.project.cabbooking.entity.CabType;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class EstimateServiceTest {
    @Test
    void calculatesMiniFareUsingConfiguredFormulaAndRoundsToWholeRupee() {
        OsrmClient osrm = mock(OsrmClient.class);
        FareProperties properties = new FareProperties();
        FareProperties.FareRate mini = new FareProperties.FareRate();
        mini.setBaseFare(new BigDecimal("40"));
        mini.setPerKmRate(new BigDecimal("12"));
        mini.setPerMinRate(new BigDecimal("1.0"));
        mini.setMinimumFare(new BigDecimal("80"));
        properties.getRates().put(CabType.MINI, mini);
        when(osrm.route(any(), any(), any(), any())).thenReturn(new OsrmClient.RouteMetrics(
                new BigDecimal("5.20"), 20, List.of(new RoutePoint(28.6, 77.2), new RoutePoint(28.7, 77.3)), false));

        var result = new EstimateService(osrm, properties).estimate(
                new BigDecimal("28.6"), new BigDecimal("77.2"),
                new BigDecimal("28.7"), new BigDecimal("77.3"), CabType.MINI);

        assertEquals(new BigDecimal("122"), result.estimatedFare());
        assertEquals(new BigDecimal("5.20"), result.distanceKm());
        assertFalse(result.approximate());
    }

    @Test
    void rejectsIdenticalCoordinates() {
        EstimateService service = new EstimateService(mock(OsrmClient.class), new FareProperties());
        assertThrows(com.project.cabbooking.exception.ApiException.class, () -> service.estimate(
                BigDecimal.ONE, BigDecimal.ONE, BigDecimal.ONE, BigDecimal.ONE, CabType.MINI));
    }
}
