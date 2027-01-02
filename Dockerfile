FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN chown -R node:node /app
USER node
RUN --mount=type=cache,target=/home/node/.npm,uid=1000,gid=1000 npm ci --no-audit --no-fund
USER root
COPY --chown=node:node . .
RUN mkdir -p /app/.home && chown -R node:node /app/.home
USER node
ENV VITE_HOST=127.0.0.1
EXPOSE 5173
CMD ["sh", "-c", "npm run dev -- --host \"${VITE_HOST}\" --port 5173"]
