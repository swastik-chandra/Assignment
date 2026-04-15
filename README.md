# Role-Based Task Management API

A full-stack application featuring a **Java Spring Boot** backend with JWT authentication, role-based access control, and a **React (Vite)** frontend.

## Features
- ✅ Scalable REST API with standard status codes and structured responses
- ✅ JWT-based authentication & role-based access control (USER, ADMIN)
- ✅ CRUD operations on Tasks (secondary entity)
- ✅ API versioning (`/api/v1/`)
- ✅ Input validation via Bean Validation (`@Valid`)
- ✅ Global error handling (`@ControllerAdvice`)
- ✅ OpenAPI (Swagger) documentation
- ✅ Database schema auto-managed via JPA/Hibernate
- ✅ Premium React frontend with authentication and task management
- ✅ PostgreSQL support (production) / H2 in-memory (development)

## Tech Stack
| Layer | Technology |
|-------|-----------|
| **Backend** | Java 17, Spring Boot 3.4.4, Spring Data JPA, Spring Security 6.4 |
| **Authentication** | JWT (jjwt 0.11.5), BCrypt password hashing |
| **Database** | PostgreSQL (production), H2 in-memory (development) |
| **API Docs** | springdoc-openapi 2.8.6 (Swagger UI) |
| **Frontend** | React 18, Vite 5, React Router 6, Axios |
| **Build Tool** | Gradle 8.13 |

## Setup Instructions

### Prerequisites
- Java 17+ installed
- Node.js 18+ installed

### 1. Backend (Spring Boot)
```bash
cd backend

# Run with H2 in-memory database (default, no external DB needed)
JAVA_HOME=/path/to/java17 ./gradlew bootRun

# Run with PostgreSQL (production profile, requires Docker or local PostgreSQL)
docker-compose -f ../docker-compose.yml up -d
JAVA_HOME=/path/to/java17 ./gradlew bootRun --args='--spring.profiles.active=prod'
```
- API runs on: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui/index.html`
- H2 Console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:assignment_db`, user: `sa`, no password)

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
- Frontend runs on: `http://localhost:5173`

## API Endpoints

### Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/v1/auth/register` | Register a new user | No |
| POST | `/api/v1/auth/login` | Login and get JWT token | No |

### Tasks (CRUD)
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/v1/tasks` | Get all tasks (User: own, Admin: all) | JWT |
| POST | `/api/v1/tasks` | Create a new task | JWT |
| PUT | `/api/v1/tasks/{id}` | Update a task | JWT |
| DELETE | `/api/v1/tasks/{id}` | Delete a task | JWT |

## Database Schema

### Users Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT |
| email | VARCHAR(255) | UNIQUE, NOT NULL |
| password | VARCHAR(255) | NOT NULL (BCrypt hashed) |
| role | ENUM('USER','ADMIN') | NOT NULL |

### Tasks Table
| Column | Type | Constraints |
|--------|------|-------------|
| id | BIGINT | PRIMARY KEY, AUTO_INCREMENT |
| title | VARCHAR(255) | NOT NULL |
| description | VARCHAR(255) | |
| status | VARCHAR(255) | NOT NULL ('PENDING' or 'COMPLETED') |
| user_id | BIGINT | FOREIGN KEY → users(id), NOT NULL |

## Project Structure
```
Assignment/
├── backend/
│   ├── src/main/java/com/assignment/
│   │   ├── BackendApplication.java
│   │   ├── controller/        # REST Controllers
│   │   ├── dto/               # Data Transfer Objects
│   │   ├── entity/            # JPA Entities
│   │   ├── exception/         # Global Exception Handler
│   │   ├── repository/        # Spring Data Repositories
│   │   ├── security/          # JWT, Security Config, Filters
│   │   └── service/           # Business Logic
│   ├── src/main/resources/
│   │   ├── application.yml         # Default (H2) config
│   │   └── application-prod.yml    # PostgreSQL config
│   └── build.gradle
├── frontend/
│   ├── src/
│   │   ├── pages/             # Login, Register, Dashboard
│   │   ├── services/          # Axios API client
│   │   ├── App.jsx
│   │   └── index.css          # Global styles
│   └── package.json
├── docker-compose.yml         # PostgreSQL container
└── README.md
```

## Scalability Note

This architecture is designed for production readiness with the following scaling strategies:

1. **Microservices Architecture**: The modular package structure (`auth`, `tasks`) enables straightforward extraction into independent microservices communicating via REST or message queues (RabbitMQ/Kafka).

2. **Caching (Redis)**: Implement Redis cache for frequently accessed endpoints like `GET /tasks` to reduce database load. Spring Boot's `@Cacheable` annotation makes this trivial.

3. **Load Balancing**: Deploy multiple backend instances behind an API Gateway (AWS ALB, NGINX) for horizontal scaling. The stateless JWT authentication enables this without sticky sessions.

4. **Database Optimization**: PostgreSQL master-slave replication (writes to master, reads from replicas) and connection pooling via HikariCP (included by default).

5. **Docker Deployment**: A `Dockerfile` and `docker-compose.yml` are provided for containerized deployment. CI/CD pipelines can build Docker images for Kubernetes or ECS deployment.

6. **API Versioning**: The `/api/v1/` prefix enables backward-compatible API evolution. New versions (`/api/v2/`) can coexist alongside existing endpoints.
