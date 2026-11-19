# O site institucional e a app (/app), construídos com Node e servidos pelo nginx.
# Na máquina do fundador este contentor é a porta 80 do domínio: serve as páginas e
# leva /api para o contentor da API — site, app e API ficam todos na mesma origem.
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
