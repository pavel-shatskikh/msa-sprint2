### Список бронирований через REST

Через монолит запрос со списком бронирований работать не будет из-за ошибки в GrpcBookingService https://app.pachca.com/chats/27036732?message=582619875.
Через микросервис бронирования:
```bash
curl http://localhost:8085/api/bookings
[{"id":1,"userId":"test-user-2","hotelId":"test-hotel-1","promoCode":"TESTCODE1","discountPercent":10.0,"price":90.0,"createdAt":"2025-08-07T13:31:27.793985Z"},{"id":2,"userId":"test-user-3","hotelId":"test-hotel-1","promoCode":null,"discountPercent":0.0,"price":80.0,"createdAt":"2025-08-07T13:31:27.793985Z"},{"id":3,"userId":"test-user-3","hotelId":"test-hotel-1","promoCode":"","discountPercent":0.0,"price":0.0,"createdAt":"2025-08-07T13:31:28.975276Z"},{"id":4,"userId":"test-user-2","hotelId":"test-hotel-1","promoCode":"TESTCODE1","discountPercent":0.0,"price":0.0,"createdAt":"2025-08-07T13:31:29.261573Z"},{"id":5,"userId":"test-user-0","hotelId":"test-hotel-1","promoCode":"","discountPercent":0.0,"price":0.0,"createdAt":"2025-08-07T13:31:29.277548Z"}]%    
```
Через GRPC:
```bash
grpcurl -plaintext -d '{ "user_id": "test-user-2" }' localhost:9090 booking.BookingService/ListBookings
{
  "bookings": [
    {
      "id": "3",
      "user_id": "test-user-2",
      "hotel_id": "test-hotel-1",
      "promo_code": "TESTCODE1",
      "discount_percent": 10,
      "price": 90,
      "created_at": "2025-08-07T13:48:17.698203Z"
    },
    {
      "id": "6",
      "user_id": "test-user-2",
      "hotel_id": "test-hotel-1",
      "promo_code": "TESTCODE1",
      "created_at": "2025-08-07T13:48:18.699752Z"
    }
  ]
}
```
