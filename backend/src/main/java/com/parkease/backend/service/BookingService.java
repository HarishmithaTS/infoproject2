package com.parkease.backend.service;

import com.parkease.backend.entity.Booking;
import com.parkease.backend.entity.ParkingLot;
import com.parkease.backend.entity.ParkingSlot;
import com.parkease.backend.entity.User;
import com.parkease.backend.enumtype.BookingStatus;
import com.parkease.backend.repository.BookingRepository;
import com.parkease.backend.repository.ParkingSlotRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ParkingSlotRepository slotRepository;

    public BookingService(
            BookingRepository bookingRepository,
            ParkingSlotRepository slotRepository
    ) {
        this.bookingRepository = bookingRepository;
        this.slotRepository = slotRepository;
    }

    /* =============================
       CREATE / START BOOKING
    ============================= */
    @Transactional
    public Booking createBooking(User driver, ParkingLot lot, ParkingSlot slot) {

        if (slot.isOccupied()) {
            throw new IllegalStateException("Slot already occupied");
        }

        slot.setOccupied(true);
        slotRepository.save(slot);

        Booking booking = new Booking();
        booking.setDriver(driver);
        booking.setParkingLot(lot);
        booking.setParkingSlot(slot);
        booking.setStartTime(LocalDateTime.now());
        booking.setStatus(BookingStatus.ACTIVE);

        return bookingRepository.save(booking);
    }

    /* =============================
       END BOOKING
    ============================= */
    @Transactional
    public Booking endBooking(Long bookingId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus(BookingStatus.COMPLETED);
        booking.setEndTime(LocalDateTime.now());

        ParkingSlot slot = booking.getParkingSlot();
        slot.setOccupied(false);

        slotRepository.save(slot);
        return bookingRepository.save(booking);
    }

    /* =============================
       CANCEL BOOKING
    ============================= */
    @Transactional
    public Booking cancelBooking(Long bookingId) {

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        booking.setStatus(BookingStatus.CANCELLED);
        booking.setEndTime(LocalDateTime.now());

        ParkingSlot slot = booking.getParkingSlot();
        slot.setOccupied(false);

        slotRepository.save(slot);
        return bookingRepository.save(booking);
    }

    /* =============================
       GET ACTIVE BOOKINGS (Tickets)
    ============================= */
    public List<Booking> getActiveBookings(User driver) {
        return bookingRepository.findByDriverAndStatus(driver, BookingStatus.ACTIVE);
    }

    /* =============================
       GET BOOKING HISTORY
    ============================= */
    public List<Booking> getBookingHistory(User driver) {
        return bookingRepository.findByDriverAndStatusNot(driver, BookingStatus.ACTIVE);
    }
}
