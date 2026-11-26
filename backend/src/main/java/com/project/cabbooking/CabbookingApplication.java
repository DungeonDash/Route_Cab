package com.project.cabbooking;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class CabbookingApplication {
    public static void main(String[] args) {
        SpringApplication.run(CabbookingApplication.class, args);
    }
}
