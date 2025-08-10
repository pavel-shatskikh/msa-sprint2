FROM golang:1.21-alpine

# for testing
RUN apk add --no-cache curl

WORKDIR /app

COPY main.go .
COPY check-dns.sh .

RUN chmod +x check-dns.sh

RUN go build -o booking-service main.go

EXPOSE 8080

CMD ["./booking-service"]
