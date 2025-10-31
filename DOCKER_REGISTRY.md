# Private Docker Registry Setup & Build Guide

This project is configured to build and push Docker images to a private registry. This document explains how to configure and use it.

## Overview

The project supports two registry configurations:

- **Local Development**: Uses a local Docker registry running on `localhost:5000`
- **Production**: Uses your organization's private registry

## Local Development Setup

### 1. Start the Local Registry

The local Docker registry is included in the docker-compose configuration. Simply run:

```bash
docker-compose up registry
```

This starts a local registry on `http://localhost:5000` that stores images locally.

### 2. Build the Image

Build the Next.js application image for the local registry:

```bash
docker build -t localhost:5000/chulawebsite:latest .
```

Or with BuildKit for faster builds:

```bash
DOCKER_BUILDKIT=1 docker build -t localhost:5000/chulawebsite:latest .
```

### 3. Push to Local Registry

```bash
docker push localhost:5000/chulawebsite:latest
```

### 4. Run Full Stack with Docker Compose

To run the complete application stack (registry, database, and app):

```bash
docker-compose up
```

The application will automatically pull from the local registry.

## Production Private Registry Setup

### 1. Configure Environment Variables

Create or update `.env.production` with your private registry details:

```env
DOCKER_REGISTRY=your-registry-url.com
IMAGE_NAME=chulawebsite
IMAGE_TAG=v1.0.0

# If authentication is required:
REGISTRY_USERNAME=your-username
REGISTRY_PASSWORD=your-password
```

### 2. Login to Private Registry

```bash
docker login your-registry-url.com -u your-username -p your-password
```

For Docker Buildx with authentication, create/update `~/.docker/config.json`:

```json
{
  "auths": {
    "your-registry-url.com": {
      "auth": "base64-encoded-username-password"
    }
  }
}
```

### 3. Build and Push to Private Registry

```bash
DOCKER_BUILDKIT=1 docker build -t your-registry-url.com/chulawebsite:v1.0.0 .
docker push your-registry-url.com/chulawebsite:v1.0.0
```

### 4. Deploy with Docker Compose

```bash
# Use production override
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up

# Or with custom registry URL
DOCKER_REGISTRY=your-registry-url.com IMAGE_TAG=v1.0.0 docker-compose up
```

## Using Docker Buildx for Multi-Platform Builds

For building images for multiple architectures:

```bash
# Create a new builder
docker buildx create --name mybuilder

# Use the builder
docker buildx use mybuilder

# Build and push to private registry
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t your-registry-url.com/chulawebsite:v1.0.0 \
  --push .
```

## Environment Variable Reference

| Variable            | Default          | Purpose                          |
| ------------------- | ---------------- | -------------------------------- |
| `DOCKER_REGISTRY`   | `localhost:5000` | Private registry URL             |
| `IMAGE_NAME`        | `chulawebsite`   | Image name                       |
| `IMAGE_TAG`         | `latest`         | Image tag/version                |
| `REGISTRY_USERNAME` | (optional)       | Registry authentication username |
| `REGISTRY_PASSWORD` | (optional)       | Registry authentication password |
| `DATABASE_URL`      | `mysql://...`    | Database connection string       |

## Troubleshooting

### Push fails with "unauthorized"

1. Verify you're logged in: `docker login your-registry-url.com`
2. Check credentials in `~/.docker/config.json`
3. Ensure the image tag matches your registry URL exactly

### Local registry shows "connection refused"

1. Verify registry is running: `docker ps | grep registry`
2. Check registry logs: `docker logs docker-registry`
3. Restart the registry: `docker-compose restart registry`

### Image not found after push

1. List images in registry: `curl http://localhost:5000/v2/_catalog`
2. Verify full image path includes registry: `localhost:5000/chulawebsite:tag`
3. Use `docker image inspect` to verify local image

## Best Practices

1. **Use semantic versioning** for tags in production: `v1.0.0`, `v1.1.0-rc1`
2. **Don't use `latest` in production** - always specify explicit versions
3. **Multi-stage builds** are already configured in the Dockerfile for smaller images
4. **Use BuildKit** for faster, more efficient builds: `DOCKER_BUILDKIT=1`
5. **Keep registry credentials** in `.env` files (never commit to git)
6. **Regular cleanup** of old images: `docker image prune -a`

## File Structure

- `Dockerfile` - Multi-stage build for production-ready images
- `docker-compose.yml` - Local development with registry
- `docker-compose.prod.yml` - Production overrides
- `.dockerignore` - Optimizes build context
- `.env` - Local development configuration
- `.env.production` - Production configuration
- `.env.example` - Configuration template
