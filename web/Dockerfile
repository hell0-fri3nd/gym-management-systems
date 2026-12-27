# Built from the root of the repository: docker build -f web/Dockerfile .
FROM node:24-slim AS build
WORKDIR /srv
ENV NEXT_TELEMETRY_DISABLED=1
COPY web/package.json web/package-lock.json ./
RUN npm ci
COPY web ./
# Only so the build can read a valid address. The running container gets the real one
RUN API_URL=http://localhost:4816 NEXT_OUTPUT=standalone npm run build

FROM node:24-slim
WORKDIR /srv
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3741
COPY --from=build --chown=node:node /srv/.next/standalone ./
COPY --from=build --chown=node:node /srv/.next/static ./.next/static
COPY --from=build --chown=node:node /srv/public ./public
USER node
EXPOSE 3741
CMD ["node", "server.js"]
