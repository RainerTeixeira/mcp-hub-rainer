# 🚀 Setup Guide - MCP Hub Rainer

Complete guide to set up the project with all professional tools and integrations.

---

## 📋 Table of Contents

1. [Local Development Setup](#1-local-development-setup)
2. [GitHub Repository Setup](#2-github-repository-setup)
3. [CI/CD Configuration](#3-cicd-configuration)
4. [Monitoring Setup](#4-monitoring-setup)
5. [Security Tools Setup](#5-security-tools-setup)
6. [Code Quality Tools](#6-code-quality-tools)
7. [Deployment Setup](#7-deployment-setup)

---

## 1. Local Development Setup

### Prerequisites

```bash
# Check versions
node --version    # Should be >= 20.0.0
npm --version     # Should be >= 10.0.0
docker --version  # Should be >= 24.0.0
git --version     # Should be >= 2.40.0
```

### Installation

```bash
# Clone repository
git clone https://github.com/rainerengineer/mcp-hub-rainer.git
cd mcp-hub-rainer

# Install backend dependencies
npm install

# Install frontend dependencies
cd knowledge-management-frontend
npm install
cd ..

# Setup environment variables
cp .env.example .env

# Edit .env file with your configuration
# Required variables:
# - DATABASE_URL
# - JWT_SECRET
# - JWT_REFRESH_SECRET
```

### Database Setup

```bash
# Start PostgreSQL with Docker
docker-compose up -d postgres

# Run migrations
npm run prisma:migrate

# Generate Prisma client
npm run prisma:generate

# Seed database (optional)
npm run prisma:seed
```

### Start Development

```bash
# Backend (Terminal 1)
npm run start:dev

# Frontend (Terminal 2)
cd knowledge-management-frontend
npm run dev

# Access:
# - Frontend: http://localhost:2600
# - Backend: http://localhost:5000/api
# - Swagger: http://localhost:5000/api/docs
```

---

## 2. GitHub Repository Setup

### Create Repository

1. Go to https://github.com/new
2. Name: `mcp-hub-rainer`
3. Visibility: Public (for free tools) or Private
4. Initialize: Don't initialize (we have code)

### Push Code

```bash
git remote add origin https://github.com/YOUR_USERNAME/mcp-hub-rainer.git
git branch -M main
git push -u origin main
```

### Enable Features

Go to **Settings** → **General**:
- ✅ Enable Issues
- ✅ Enable Discussions
- ✅ Enable Projects
- ✅ Enable Wiki

Go to **Settings** → **Security**:
- ✅ Enable Dependabot alerts
- ✅ Enable Dependabot security updates
- ✅ Enable Secret scanning
- ✅ Enable Code scanning (CodeQL)

---

## 3. CI/CD Configuration

### GitHub Actions Secrets

Go to **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

Add the following secrets:

```bash
# SonarCloud
SONAR_TOKEN=your_sonar_token

# Snyk
SNYK_TOKEN=your_snyk_token

# Docker Hub (optional)
DOCKER_USERNAME=your_docker_username
DOCKER_PASSWORD=your_docker_password

# Codecov (optional)
CODECOV_TOKEN=your_codecov_token
```

### How to Get Tokens

#### SonarCloud Token

1. Go to https://sonarcloud.io
2. Sign in with GitHub
3. Click **+** → **Analyze new project**
4. Select your repository
5. Go to **My Account** → **Security**
6. Generate token
7. Copy and add to GitHub secrets

#### Snyk Token

1. Go to https://snyk.io
2. Sign in with GitHub
3. Go to **Account Settings**
4. Copy API token
5. Add to GitHub secrets

#### Codecov Token

1. Go to https://codecov.io
2. Sign in with GitHub
3. Add repository
4. Copy upload token
5. Add to GitHub secrets

---

## 4. Monitoring Setup

### Start Monitoring Stack

```bash
# Start Prometheus, Grafana, Loki, Tempo
npm run docker:monitoring

# Access:
# - Grafana: http://localhost:3000 (admin/admin)
# - Prometheus: http://localhost:9090
# - Alertmanager: http://localhost:9093
```

### Grafana Configuration

1. Open http://localhost:3000
2. Login: admin/admin
3. Change password
4. Datasources are auto-configured
5. Import dashboards from `configs/monitoring/grafana/dashboards/`

### Prometheus Metrics

Add to your NestJS app:

```typescript
// Install: npm install prom-client

import { Injectable } from '@nestjs/common';
import * as promClient from 'prom-client';

@Injectable()
export class MetricsService {
  private readonly register: promClient.Registry;

  constructor() {
    this.register = new promClient.Registry();
    promClient.collectDefaultMetrics({ register: this.register });
  }

  getMetrics(): Promise<string> {
    return this.register.metrics();
  }
}
```

---

## 5. Security Tools Setup

### Snyk Setup

```bash
# Install Snyk CLI
npm install -g snyk

# Authenticate
snyk auth

# Test for vulnerabilities
snyk test

# Monitor project
snyk monitor
```

### Trivy Setup

```bash
# Install Trivy (Linux/Mac)
brew install aquasecurity/trivy/trivy

# Scan filesystem
trivy fs .

# Scan Docker image
trivy image mcp-hub:latest
```

### OWASP Dependency Check

```bash
# Install
npm install -g dependency-check

# Run scan
dependency-check --scan . --format HTML --out ./reports
```

---

## 6. Code Quality Tools

### SonarCloud Setup

1. Go to https://sonarcloud.io
2. Import repository
3. Configure `sonar-project.properties` (already done)
4. Add SONAR_TOKEN to GitHub secrets
5. Push code to trigger analysis

### ESLint + Prettier

Already configured! Just run:

```bash
# Lint
npm run lint

# Format
npm run format

# Type check
npm run type-check
```

### Husky Pre-commit Hooks

```bash
# Install Husky
npm install --save-dev husky

# Initialize
npm run prepare

# Hooks are already configured in .husky/
```

---

## 7. Deployment Setup

### Vercel (Frontend)

1. Go to https://vercel.com
2. Import repository
3. Framework: Next.js
4. Root directory: `knowledge-management-frontend`
5. Environment variables:
   ```
   NEXT_PUBLIC_API_URL=https://your-backend-url.com/api
   ```
6. Deploy

### Railway (Backend + Database)

1. Go to https://railway.app
2. New Project → Deploy from GitHub
3. Add PostgreSQL service
4. Add Backend service
5. Environment variables:
   ```
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   JWT_SECRET=your_jwt_secret
   JWT_REFRESH_SECRET=your_refresh_secret
   NODE_ENV=production
   PORT=5000
   ```
6. Deploy

### Render (Alternative)

1. Go to https://render.com
2. New → Web Service
3. Connect repository
4. Build command: `npm install && npm run build`
5. Start command: `npm run start:prod`
6. Add PostgreSQL database
7. Environment variables (same as Railway)
8. Deploy

### Docker Hub

```bash
# Login
docker login

# Build
docker build -t your-username/mcp-hub:latest .

# Push
docker push your-username/mcp-hub:latest
```

---

## 🎯 Verification Checklist

After setup, verify everything works:

### Local Development
- [ ] Backend starts without errors
- [ ] Frontend starts without errors
- [ ] Database connection works
- [ ] Swagger docs accessible
- [ ] Tests pass

### CI/CD
- [ ] GitHub Actions workflows run
- [ ] All checks pass
- [ ] Code coverage uploaded
- [ ] SonarCloud analysis runs
- [ ] Security scans complete

### Monitoring
- [ ] Grafana accessible
- [ ] Prometheus collecting metrics
- [ ] Dashboards showing data
- [ ] Alerts configured

### Security
- [ ] Dependabot enabled
- [ ] Snyk scanning
- [ ] Trivy scanning
- [ ] No secrets in code
- [ ] Security headers enabled

### Code Quality
- [ ] ESLint configured
- [ ] Prettier configured
- [ ] Pre-commit hooks working
- [ ] Conventional commits enforced
- [ ] SonarCloud quality gate passing

### Deployment
- [ ] Frontend deployed
- [ ] Backend deployed
- [ ] Database connected
- [ ] Environment variables set
- [ ] HTTPS enabled

---

## 🆘 Troubleshooting

### Database Connection Issues

```bash
# Check PostgreSQL is running
docker ps | grep postgres

# Check connection
psql $DATABASE_URL

# Reset database
npm run db:reset
```

### Port Already in Use

```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Docker Issues

```bash
# Clean up
docker-compose down -v
docker system prune -a

# Rebuild
docker-compose build --no-cache
```

### Husky Hooks Not Working

```bash
# Reinstall
rm -rf .husky
npm run prepare
```

---

## 📚 Additional Resources

- [NestJS Documentation](https://docs.nestjs.com)
- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Docker Documentation](https://docs.docker.com)
- [GitHub Actions Documentation](https://docs.github.com/actions)

---

## 🎉 You're All Set!

Your professional MCP Hub is now ready for development and production use!

For questions or issues, please open a GitHub issue or discussion.

**Happy coding! 🚀**

