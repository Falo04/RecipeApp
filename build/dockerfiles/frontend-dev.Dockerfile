FROM node:26.15.1@sha256:92161bd46fb90ae229ff170d73c37f231bb152f52d2264b72b8ac5d00c760f21 AS final

WORKDIR /app

RUN <<EOF
set -e
apt-get update
apt-get install -y wget default-jre-headless
EOF

# renovate: datasource=npm depName=corepack
ARG COREPACK_VERSION=0.36.0
ENV COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN npm install --global corepack@${COREPACK_VERSION} && corepack enable

COPY ./frontend .

RUN chown -R node:node /app

USER node
RUN pnpm install --frozen-lockfile

CMD ["pnpm", "run", "dev"]
