package com.project.cabbooking.config;

import com.project.cabbooking.entity.CabType;
import org.springframework.boot.context.properties.ConfigurationProperties;
import java.math.BigDecimal;
import java.util.EnumMap;
import java.util.Map;

@ConfigurationProperties(prefix = "app.fares")
public class FareProperties {
    private Map<CabType, FareRate> rates = new EnumMap<>(CabType.class);
    public Map<CabType, FareRate> getRates() { return rates; }
    public void setRates(Map<CabType, FareRate> rates) { this.rates = rates; }

    public static class FareRate {
        private BigDecimal baseFare;
        private BigDecimal perKmRate;
        private BigDecimal perMinRate;
        private BigDecimal minimumFare;
        public BigDecimal getBaseFare() { return baseFare; }
        public void setBaseFare(BigDecimal baseFare) { this.baseFare = baseFare; }
        public BigDecimal getPerKmRate() { return perKmRate; }
        public void setPerKmRate(BigDecimal perKmRate) { this.perKmRate = perKmRate; }
        public BigDecimal getPerMinRate() { return perMinRate; }
        public void setPerMinRate(BigDecimal perMinRate) { this.perMinRate = perMinRate; }
        public BigDecimal getMinimumFare() { return minimumFare; }
        public void setMinimumFare(BigDecimal minimumFare) { this.minimumFare = minimumFare; }
    }
}
