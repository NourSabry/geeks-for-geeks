FROM nginx:alpine

# Copy the frontend file
COPY index.html /usr/share/nginx/html/index.html.template

# Default backend URL (can be overridden by environment variable)
ENV BACKEND_URL=http://localhost:8080

# Use a shell script to replace the URL at runtime and start nginx
CMD ["/bin/sh", "-c", "envsubst '${BACKEND_URL}' < /usr/share/nginx/html/index.html.template > /usr/share/nginx/html/index.html && exec nginx -g 'daemon off;'"]

EXPOSE 80
