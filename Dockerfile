FROM node:20-alpine
WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

RUN addgroup -g 1001 app && adduser -S -u 1001 -G app app && chown -R app:app /app
USER app

EXPOSE 3000
CMD [ "sh", "-c", "npm ci && npm run dev" ]
