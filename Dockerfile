FROM nginx:alpine

# Remove a configuração default do nginx
RUN rm -rf /usr/share/nginx/html/*

# Copia os ficheiros da plataforma de reservas para a pasta servida pelo nginx
COPY app/ /usr/share/nginx/html/

# Copia configuração personalizada do nginx (rotas amigáveis, cache, etc)
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
