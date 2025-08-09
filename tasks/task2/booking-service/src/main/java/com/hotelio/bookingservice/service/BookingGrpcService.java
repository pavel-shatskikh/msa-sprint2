package com.hotelio.bookingservice.service;

import com.hotelio.bookingservice.dto.BookingEvent;
import com.hotelio.bookingservice.entity.Booking;
import com.hotelio.bookingservice.repository.BookingRepository;
import com.hotelio.proto.booking.*;
import io.grpc.stub.StreamObserver;
import net.devh.boot.grpc.server.service.GrpcService;

import java.time.Instant;
import java.util.List;

@GrpcService
public class BookingGrpcService extends BookingServiceGrpc.BookingServiceImplBase {

    private final BookingRepository bookingRepository;
    private final BookingEventProducer bookingEventProducer;

    public BookingGrpcService(BookingRepository bookingRepository, BookingEventProducer bookingEventProducer) {
        this.bookingRepository = bookingRepository;
        this.bookingEventProducer = bookingEventProducer;
    }

    @Override
    public void createBooking(BookingRequest request, StreamObserver<BookingResponse> responseObserver) {
        Booking booking = new Booking();
        booking.setUserId(request.getUserId());
        booking.setHotelId(request.getHotelId());
        booking.setPromoCode(request.getPromoCode());
        booking.setCreatedAt(Instant.now());

        // по идее эти параметры должны передаваться из монолита, но менять booking.proto нельзя
        // тогда скорее всего сломается реализация в p-o-y-1.0.0.jar
        booking.setDiscountPercent(0.0);
        booking.setPrice(0.0);

        // saving in db
        booking = bookingRepository.save(booking);

        // sending event to kafka
        bookingEventProducer.sendBookingCreatedEvent(toBookingEvent(booking));

        BookingResponse response = toBookingResponse(booking);
        responseObserver.onNext(response);
        responseObserver.onCompleted();
    }

    @Override
    public void listBookings(BookingListRequest request, StreamObserver<BookingListResponse> responseObserver) {
        List<Booking> bookings = request.getUserId() == null ? bookingRepository.findAll() : bookingRepository.findByUserId(request.getUserId());
        BookingListResponse.Builder responseBuilder = BookingListResponse.newBuilder();
        for (Booking booking : bookings) {
            responseBuilder.addBookings(toBookingResponse(booking));
        }
        responseObserver.onNext(responseBuilder.build());
        responseObserver.onCompleted();
    }

    private BookingResponse toBookingResponse(Booking booking) {
        return BookingResponse.newBuilder()
                .setId(booking.getId().toString())
                .setUserId(booking.getUserId())
                .setHotelId(booking.getHotelId())
                .setPromoCode(booking.getPromoCode() != null ? booking.getPromoCode() : "")
                .setDiscountPercent(booking.getDiscountPercent())
                .setPrice(booking.getPrice())
                .setCreatedAt(booking.getCreatedAt().toString())
                .build();
    }

    private BookingEvent toBookingEvent(Booking booking) {
        BookingEvent event = new BookingEvent();
        event.setId(booking.getId());
        event.setUserId(booking.getUserId());
        event.setHotelId(booking.getHotelId());
        event.setPromoCode(booking.getPromoCode());
        event.setDiscountPercent(booking.getDiscountPercent());
        event.setPrice(booking.getPrice());
        event.setCreatedAt(booking.getCreatedAt().toString());
        return event;
    }
}
