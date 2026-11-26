package com.project.cabbooking.integration;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.project.cabbooking.dto.ApiDtos.EstimateResponse;
import com.project.cabbooking.entity.CabType;
import com.project.cabbooking.service.EstimateService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import java.math.BigDecimal;
import java.util.List;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.given;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndBookingIntegrationTest {
    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @MockBean EstimateService estimateService;

    @Test
    void userCanRegisterLoginAndCreateBooking() throws Exception {
        String email = "passenger" + System.nanoTime() + "@example.test";
        String registerJson = mapper.writeValueAsString(new RegisterPayload("Test Passenger", email, "9876543210", "Password123!"));
        mvc.perform(post("/api/auth/register").contentType(MediaType.APPLICATION_JSON).content(registerJson))
                .andExpect(status().isCreated()).andExpect(jsonPath("$.role").value("USER"));

        String loginJson = mapper.writeValueAsString(new LoginPayload(email, "Password123!"));
        String loginResponse = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(loginJson))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String token = mapper.readTree(loginResponse).path("token").asText();

        given(estimateService.estimate(any(), any(), any(), any(), eq(CabType.MINI)))
                .willReturn(new EstimateResponse(CabType.MINI, new BigDecimal("4.25"), 14,
                        new BigDecimal("105"), false, List.of()));
        String bookingJson = mapper.writeValueAsString(new BookingPayload("Pickup", "28.600000", "77.200000",
                "Drop", "28.700000", "77.300000", "MINI"));
        String bookingResponse = mvc.perform(post("/api/bookings").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(bookingJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.estimatedFare").value(105))
                .andReturn().getResponse().getContentAsString();
        long bookingId = mapper.readTree(bookingResponse).path("id").asLong();

        mvc.perform(get("/api/admin/bookings").header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());

        String adminLogin = mapper.writeValueAsString(new LoginPayload("admin@example.test", "TestAdminPassword123!"));
        String adminLoginResponse = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON).content(adminLogin))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        String adminToken = mapper.readTree(adminLoginResponse).path("token").asText();

        String driverJson = mapper.writeValueAsString(new DriverPayload("Test Driver", "9000000001", "TEST-LIC-2026",
                "MH01AB1234", "Test Sedan", "MINI"));
        String driverResponse = mvc.perform(post("/api/admin/drivers").header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON).content(driverJson))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        long driverId = mapper.readTree(driverResponse).path("id").asLong();

        mvc.perform(patch("/api/admin/bookings/{id}/assign", bookingId).header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON).content(mapper.writeValueAsString(new AssignPayload(driverId))))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("ASSIGNED"));

        mvc.perform(patch("/api/admin/bookings/{id}/status", bookingId).header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"IN_PROGRESS\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("IN_PROGRESS"));
        mvc.perform(patch("/api/admin/bookings/{id}/status", bookingId).header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON).content("{\"status\":\"COMPLETED\"}"))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("COMPLETED"));

        mvc.perform(get("/api/admin/drivers/{id}", driverId).header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk()).andExpect(jsonPath("$.status").value("AVAILABLE"));
    }

    record RegisterPayload(String fullName, String email, String phone, String password) {}
    record LoginPayload(String email, String password) {}
    record BookingPayload(String pickupAddress, String pickupLat, String pickupLng, String dropAddress,
                          String dropLat, String dropLng, String cabType) {}
    record DriverPayload(String name, String phone, String licenseNumber, String vehicleNumber,
                         String vehicleModel, String cabType) {}
    record AssignPayload(Long driverId) {}
}
