FROM golang:1.22-alpine AS builder
WORKDIR /app
COPY go.mod ./

# Genera go.sum y descarga dependencias en el build
RUN go mod download && go mod verify

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o server .

FROM alpine:3.19
WORKDIR /app
COPY --from=builder /app/server .
EXPOSE 8080
CMD ["./server"]