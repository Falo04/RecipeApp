FROM rust:1.100.1-alpine@sha256:1906bb6dd3d6de828a5b0707f06fb35c1f1de4e79c3bceb0193df54e7caa6d32 AS builder

RUN apk add --no-cache musl-dev

RUN rustup target add aarch64-unknown-linux-musl

WORKDIR /build
COPY . .

RUN --mount=type=cache,target=/build/target/ \
  --mount=type=cache,target=/usr/local/cargo/registry/ \
  <<EOF
set -e
cargo build --target aarch64-unknown-linux-musl --release --locked --package webserver
cp -v /build/target/aarch64-unknown-linux-musl/release/webserver /build/service
EOF


FROM alpine:3.25.1@sha256:deacde40308b959536d03736c06b3d40e090189155a25fe244ec5c606cf9dc2e AS final

COPY --from=builder /build/service /usr/local/bin/service
COPY ./webserver/migrations /migrations

ENTRYPOINT ["/usr/local/bin/service"]
CMD ["start"]
