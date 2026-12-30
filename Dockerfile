ARG NODE_VERSION=26.15.1
ARG PNPM_VERSION=12.30.1

FROM node:${NODE_VERSION}-trixie-slim AS node-base
WORKDIR /app
ENV CI=true

FROM ghcr.io/pnpm/pnpm:${PNPM_VERSION} AS pnpm-image

FROM node-base AS pnpm-base
COPY --from=pnpm-image /opt/pnpm /opt/pnpm
ENV PNPM_HOME=/pnpm
ENV PATH=/opt/pnpm:${PNPM_HOME}:${PATH}
RUN mkdir -p /pnpm/store \
	&& ln -s /opt/pnpm/pnpm /usr/local/bin/pnpm \
	&& ln -s /opt/pnpm/pn /usr/local/bin/pn \
	&& ln -s /opt/pnpm/pnpx /usr/local/bin/pnpx \
	&& ln -s /opt/pnpm/pnx /usr/local/bin/pnx \
	&& chown -R node:node /pnpm

FROM pnpm-base AS deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
	pnpm install --frozen-lockfile

FROM deps AS build
COPY . .
RUN pnpm build

FROM pnpm-base AS prod-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN --mount=type=cache,id=pnpm-store,target=/pnpm/store \
	pnpm install --frozen-lockfile --prod

FROM deps AS development
ENV NODE_ENV=development
RUN chown node:node /app
COPY --chown=node:node . .
USER node
EXPOSE 8000
CMD ["pnpm", "start:dev"]

FROM node-base AS production
ENV NODE_ENV=production
COPY --from=prod-deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --chown=node:node config ./config
COPY --chown=node:node package.json ./
USER node
EXPOSE 8000
CMD ["node", "dist/main.js"]
