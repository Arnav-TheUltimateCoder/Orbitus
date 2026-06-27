FROM golang:1.22-alpine AS builder

WORKDIR /src
COPY go.mod .
COPY . .
RUN go build -o /realtime ./cmd/server

FROM alpine:3.20
COPY --from=builder /realtime /realtime
CMD ["/realtime"]
