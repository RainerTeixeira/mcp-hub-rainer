# 🚀 Rainer's Global MCP Knowledge Hub

<div align="center">

![CI/CD](https://github.com/rainerengineer/mcp-hub-rainer/workflows/CI/badge.svg)
![Tests](https://github.com/rainerengineer/mcp-hub-rainer/workflows/Tests/badge.svg)
![Coverage](https://img.shields.io/badge/coverage-80%25-green)
![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Node](https://img.shields.io/badge/node-%3E%3D20.0.0-brightgreen)
![TypeScript](https://img.shields.io/badge/typescript-5.3.3-blue)
![NestJS](https://img.shields.io/badge/nestjs-10.3.0-red)
![Next.js](https://img.shields.io/badge/next.js-14.0.0-black)
![PostgreSQL](https://img.shields.io/badge/postgresql-16-blue)
![Docker](https://img.shields.io/badge/docker-ready-blue)

**Enterprise-grade Knowledge Management & Workflow System with AI-powered Code Analysis**

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Architecture](#-architecture) • [Contributing](#-contributing)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Quick Start](#-quick-start)
- [Development](#-development)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Monitoring](#-monitoring)
- [API Documentation](#-api-documentation)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**MCP Hub Rainer** is a complete, production-ready knowledge management and workflow automation system built with modern technologies and enterprise-grade best practices. It features AI-powered code analysis through Model Context Protocol (MCP) servers, comprehensive authentication, and a beautiful, responsive UI.

### Why MCP Hub?

- ✅ **Production-Ready**: Full CI/CD, monitoring, security scanning
- ✅ **Enterprise-Grade**: Clean Architecture, DDD, SOLID principles
- ✅ **AI-Powered**: Intelligent code analysis and metrics
- ✅ **Fully Tested**: 80%+ code coverage with unit, integration, and E2E tests
- ✅ **Containerized**: Complete Docker setup with multiple profiles
- ✅ **Observable**: Prometheus, Grafana, Loki, Tempo integration
- ✅ **Secure**: JWT auth, RBAC, security scanning, rate limiting
- ✅ **Developer-Friendly**: Hot reload, TypeScript, comprehensive docs

---

## ✨ Features

### 🔐 Authentication & Authorization
- JWT-based authentication with refresh tokens
- Role-Based Access Control (RBAC)
- Session management
- Password hashing with bcrypt
- Token blacklisting

### 🤖 AI-Powered Analysis
- Code intelligence and metrics
- Automated code review
- Performance analysis
- Security vulnerability detection
- Custom AI models integration

### 📊 Workflow Management
- Automated approval processes
- Multi-step workflows
- Notifications and alerts
- Workflow templates
- Execution history

### 🔍 Smart Search
- Full-text search
- Intelligent indexing
- Search history
- Filters and facets
- Real-time suggestions

### 📚 Knowledge Base
- Technical documentation
- Version control
- Markdown support
- Code snippets
- Rich media support

### 💬 Chat Interface
- AI-powered conversations
- Context-aware responses
- Multi-session support
- Message history
- File attachments

### 📈 Monitoring & Observability
- Prometheus metrics
- Grafana dashboards
- Distributed tracing (Tempo)
- Log aggregation (Loki)
- Health checks
- Performance monitoring

---

## 🛠️ Tech Stack

### Backend
- **Framework**: NestJS 10.3 + Fastify
- **Language**: TypeScript 5.3
- **Database**: PostgreSQL 16 + Prisma ORM
- **Authentication**: JWT + Passport
- **Validation**: class-validator + class-transformer
- **API Docs**: Swagger/OpenAPI
- **Testing**: Jest + Supertest

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **UI Library**: React 18
- **Styling**: Tailwind CSS + ShadCN/UI
- **State Management**: TanStack Query
- **Forms**: React Hook Form + Zod
- **Testing**: Playwright

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Database**: PostgreSQL 16
- **Monitoring**: Prometheus + Grafana + Loki + Tempo
- **CI/CD**: GitHub Actions
- **Code Quality**: SonarCloud + ESLint + Prettier
- **Security**: Snyk + Trivy + OWASP

### MCP Servers
- **Code Intelligence**: AI-powered code analysis
- **Git Manager**: Repository management
- **Filesystem Manager**: File operations
- **Database Viewer**: Database inspection

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (Next.js)                   │
│                    http://localhost:2600                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ HTTP/REST
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    Backend (NestJS + Fastify)                │
│                    http://localhost:5000/api                 │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   Auth   │  │   Users  │  │    AI    │  │ Workflows│   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Search  │  │  Health  │  │   MCP    │  │   More   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└────────────────────────┬────────────────────────────────────┘
                         │
                         │ Prisma ORM
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    PostgreSQL Database                       │
│                    http://localhost:5432                     │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                    MCP Servers (4 instances)                 │
│  • Code Intelligence  • Git Manager                          │
│  • Filesystem Manager • Database Viewer                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│              Monitoring Stack (Optional)                     │
│  • Prometheus (metrics)    • Grafana (dashboards)            │
│  • Loki (logs)            • Tempo (tracing)                  │
└─────────────────────────────────────────────────────────────┘
```

### Clean Architecture Layers

```
src/
├── application/        # Use cases and business logic
├── domain/            # Entities, value objects, domain services
├── infrastructure/    # External services, repositories
└── presentation/      # Controllers, DTOs, validators
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js >= 20.0.0
- Docker & Docker Compose
- Git

### Installation

```bash
# Clone the repository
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
# Edit .env with your configuration

# Start with Docker (recommended)
npm run docker:dev

# Or start services individually
docker-compose up -d postgres
npm run prisma:migrate
npm run prisma:seed
npm run start:dev
```

### Access Points

- **Frontend**: http://localhost:2600
- **Backend API**: http://localhost:5000/api
- **Swagger Docs**: http://localhost:5000/api/docs
- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090

---

## 💻 Development

### Available Scripts

```bash
# Development
npm run start:dev          # Start backend in watch mode
npm run start:debug        # Start with debugger

# Building
npm run build              # Build for production
npm run type-check         # TypeScript type checking

# Code Quality
npm run lint               # Lint and fix
npm run lint:check         # Lint without fixing
npm run format             # Format code
npm run format:check       # Check formatting

# Testing
npm run test               # Run unit tests
npm run test:watch         # Run tests in watch mode
npm run test:cov           # Run tests with coverage
npm run test:integration   # Run integration tests
npm run test:e2e           # Run E2E tests
npm run test:all           # Run all tests

# Database
npm run prisma:generate    # Generate Prisma client
npm run prisma:migrate     # Run migrations
npm run prisma:studio      # Open Prisma Studio
npm run prisma:seed        # Seed database

# Docker
npm run docker:dev         # Start dev environment
npm run docker:prod        # Start prod environment
npm run docker:monitoring  # Start monitoring stack
npm run docker:down        # Stop all containers
npm run docker:logs        # View logs

# Security
npm run security:audit     # Audit dependencies
npm run security:fix       # Fix vulnerabilities

# Validation
npm run validate           # Run all checks (lint, format, type-check, tests)
```

### Git Workflow

We use **Conventional Commits** for commit messages:

```bash
feat: add new feature
fix: fix bug
docs: update documentation
style: format code
refactor: refactor code
perf: improve performance
test: add tests
build: update build
ci: update CI/CD
chore: other changes
```

Pre-commit hooks will automatically:
- Lint and format code
- Run type checking
- Validate commit messages

---

## 🧪 Testing

We maintain **80%+ code coverage** with comprehensive testing:

### Unit Tests
```bash
npm run test:unit
```

### Integration Tests
```bash
npm run test:integration
```

### E2E Tests
```bash
npm run test:e2e
```

### Coverage Report
```bash
npm run test:cov
```

---

## 📊 Monitoring

Start the monitoring stack:

```bash
npm run docker:monitoring
```

Access:
- **Grafana**: http://localhost:3000 (admin/admin)
- **Prometheus**: http://localhost:9090
- **Alertmanager**: http://localhost:9093

Pre-configured dashboards for:
- Application metrics
- System resources
- Database performance
- API response times
- Error rates

---

## 📚 API Documentation

Interactive API documentation is available at:
- **Swagger UI**: http://localhost:5000/api/docs

### Key Endpoints

```
POST   /api/auth/login          # Login
POST   /api/auth/register       # Register
POST   /api/auth/refresh        # Refresh token
GET    /api/users               # List users
POST   /api/ai/analyze          # Analyze code
GET    /api/workflows           # List workflows
POST   /api/search              # Search
GET    /api/health              # Health check
```

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feat/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add amazing feature'`)
4. Push to the branch (`git push origin feat/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- NestJS team for the amazing framework
- Next.js team for the best React framework
- Prisma team for the excellent ORM
- All open-source contributors

---

<div align="center">

**Made with ❤️ by Rainer Engineer**

[⬆ back to top](#-rainers-global-mcp-knowledge-hub)

</div>

