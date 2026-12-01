FROM node:24-alpine

RUN apk upgrade --no-cache libcrypto3 libssl3

ENV NODE_ENV=production \
    PORT=8080

WORKDIR /app
COPY --chown=node:node app ./app
USER node

EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:8080/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "app/server.js"]

