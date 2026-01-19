# Docker Setup for Glorious Church CMS

This guide explains how to run the Glorious Church CMS using Docker.

## Prerequisites

- Docker (version 20.10 or higher)
- Docker Compose (version 2.0 or higher)

## Quick Start

1. **Copy environment file:**
   ```bash
   cp env.example .env
   ```

2. **Edit `.env` file:**
   Update the environment variables with your actual values:
   - `SECRET_KEY`: Generate a strong random string for JWT tokens
   - `ADMIN_USERNAME`: Your admin username
   - `ADMIN_PASSWORD_HASH`: Your password hash (use the backend to generate this)
   - `SMTP_*`: Your email server configuration

3. **Build and start containers:**
   ```bash
   docker-compose up -d
   ```

4. **Access the application:**
   - Frontend: http://localhost
   - Backend API: http://localhost/api
   - Admin Panel: http://localhost/admin

## Services

### Backend
- **Port:** 8000 (internal), exposed via nginx
- **Health Check:** http://localhost/api/health
- **Database:** SQLite (stored in `backend/glorious_church.db`)

### Nginx
- **Port:** 80
- **Purpose:** Serves static frontend files and proxies API requests to backend

## Volumes

The following directories are mounted as volumes:
- `backend/uploads` - Uploaded images and files
- `backend/glorious_church.db` - SQLite database

## Commands

### Start services
```bash
docker-compose up -d
```

### Stop services
```bash
docker-compose down
```

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f nginx
```

### Rebuild containers
```bash
docker-compose up -d --build
```

### Access backend container
```bash
docker-compose exec backend bash
```

### Restart a service
```bash
docker-compose restart backend
docker-compose restart nginx
```

## Development

For development, you may want to run the backend directly without Docker:

```bash
cd backend
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

And serve the frontend with a simple HTTP server or use the nginx container.

## Troubleshooting

### Port already in use
If port 80 is already in use, modify `docker-compose.yml`:
```yaml
ports:
  - "8080:80"  # Change to use port 8080
```

### Database issues
If you need to reset the database:
```bash
docker-compose down
rm backend/glorious_church.db
docker-compose up -d
```

### Permission issues
On Linux/Mac, you may need to fix permissions:
```bash
sudo chown -R $USER:$USER backend/uploads
```

## Production Considerations

For production deployment:

1. **Use a production database:** Replace SQLite with PostgreSQL or MySQL
2. **Update nginx configuration:** Add SSL/TLS certificates
3. **Set strong secrets:** Use strong, unique values for all environment variables
4. **Configure CORS:** Update CORS settings in `backend/main.py` to restrict origins
5. **Use secrets management:** Consider using Docker secrets or a secrets manager
6. **Set up backups:** Regularly backup the database and uploads directory
7. **Monitor logs:** Set up log aggregation and monitoring

## Environment Variables

See `env.example` for all available environment variables.
