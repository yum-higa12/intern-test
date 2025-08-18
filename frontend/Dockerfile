FROM node:20-alpine

RUN addgroup -S app & adduser -S app -G app
USER app

WORKDIR /app

COPY --chown=app:app package*.json ./
RUN npm ci
COPY --chown=app:app . .

EXPOSE 5173

CMD ["npm", "run", "dev", "--", "--host", "--port", "5173"]



