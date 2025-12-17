# Infrastructure Environment

## Add Docker Mirrors in China Network
```bash 

# Create a directory for the configuration file if it doesn't exist
sudo mkdir -p /etc/docker
# Create a configuration file and add the registry mirror
sudo vim /etc/docker/daemon.json
# Add the following content to the file
{
"registry-mirrors": ["https://docker.1ms.run"]
}
# Reload the Docker daemon configuration
sudo systemctl daemon-reload
# Restart the Docker service
sudo systemctl restart docker

# Verify Mirrors
docker info | grep "Registry Mirrors"
```

## Startup and Management Commands
```bash

# Place the configuration files in corresponding directories
# Then start services
docker-compose up -d

# View all service status
docker-compose ps

# View specific service logs
docker-compose logs -f keycloak
docker-compose logs -f redis
docker-compose logs -f postgres
docker-compose logs -f mongodb

# Enter containers
docker-compose exec keycloak /bin/bash
docker-compose exec postgres psql -U keycloak
docker-compose exec mongodb mongosh -u admin -p

# Backup data
docker-compose exec postgres pg_dump -U keycloak keycloak > backup.sql
docker-compose exec redis redis-cli --rdb dump.rdb
docker-compose exec mongodb mongodump --out /backup

# Stop services
docker-compose down

# Stop and clean all data
docker-compose down -v
```

## Access URLs

- Keycloak Admin Console: http://localhost:7070/admin
- MongoDB Express UI: http://localhost:8081
- Redis Insight UI: http://localhost:5540
- Swagger UI: http://localhost:9090
