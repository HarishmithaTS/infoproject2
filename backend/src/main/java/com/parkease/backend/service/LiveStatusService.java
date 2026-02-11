package com.parkease.backend.service;

import com.parkease.backend.dto.ActiveBookingResponse;
import com.parkease.backend.dto.LiveStatusResponse;
import com.parkease.backend.entity.*;
import com.parkease.backend.enumtype.BookingStatus;
import com.parkease.backend.repository.BookingRepository;
import com.parkease.backend.repository.ParkingLotRepository;
import com.parkease.backend.repository.UserRepository;

import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@Service
public class LiveStatusService {

    private final UserRepository userRepository;
    private final ParkingLotRepository parkingLotRepository;
    private final BookingRepository bookingRepository;

    public LiveStatusService(
            UserRepository userRepository,
            ParkingLotRepository parkingLotRepository,
            BookingRepository bookingRepository
    ) {
        this.userRepository = userRepository;
        this.parkingLotRepository = parkingLotRepository;
        this.bookingRepository = bookingRepository;
    }

    public LiveStatusResponse getLiveStatus(String email) {

        // 1️⃣ Get Provider
        User provider = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Provider not found"));

        // 2️⃣ Get Provider Parking Lot
        ParkingLot lot = parkingLotRepository.findByProvider(provider)
                .stream()
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Parking lot not found"));

        // 3️⃣ Fetch ACTIVE + EXITING bookings
        List<Booking> activeBookings =
                bookingRepository.findActiveBookingsForLot(
                        lot.getId(),
                        List.of(BookingStatus.ACTIVE, BookingStatus.EXITING)
                );

        // 4️⃣ Count stats
        int occupied = (int) activeBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.ACTIVE)
                .count();

        int exiting = (int) activeBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.EXITING)
                .count();

        // EXITING bookings are still occupying slots
        int totalOccupied = occupied + exiting;

        int available = lot.getTotalSlots() - totalOccupied;
        if (available < 0) available = 0;

        // 5️⃣ Map active booking responses
        List<ActiveBookingResponse> bookings = activeBookings.stream().map(b -> {

            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("HH:mm");

            String startTime = b.getStartTime() != null
                    ? b.getStartTime().format(formatter)
                    : "--:--";

            String endTime = b.getEndTime() != null
                    ? b.getEndTime().format(formatter)
                    : "--:--";

            String timeRange = startTime + " - " + endTime;

            String timeLeft = "N/A";

            if (b.getEndTime() != null) {

                long minutesLeft =
                        Duration.between(LocalDateTime.now(), b.getEndTime()).toMinutes();

                if (minutesLeft <= 0) {
                    timeLeft = "Ending";
                } else if (minutesLeft > 60) {
                    timeLeft = (minutesLeft / 60) + "h " + (minutesLeft % 60) + "m";
                } else {
                    timeLeft = minutesLeft + " mins";
                }
            }

            return new ActiveBookingResponse(
                    b.getId(),
                    b.getDriver().getFullName(),
                    b.getVehicleNumber(),
                    b.getParkingSlot().getSlotNumber(),
                    timeRange,
                    timeLeft,
                    b.getStatus() == BookingStatus.EXITING
                            ? "departing"
                            : "parking"
            );

        }).toList();

        // 6️⃣ Return Final Response
        return new LiveStatusResponse(
                new LiveStatusResponse.Stats(
                        occupied,
                        available,
                        exiting
                ),
                bookings
        );
    }
}
