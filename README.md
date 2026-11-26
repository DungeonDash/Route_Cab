# RouteCab — Online Cab Booking System

A full-stack cab booking portfolio project built strictly around the supplied PRD. The application includes passenger registration and login, pickup/drop-off selection, server-side fare and travel estimates, booking status tracking, and an admin area for managing drivers and bookings.

## Architecture

```mermaid
flowchart LR
    Browser[React SPA on Vercel] -->|HTTPS + JSON + Bearer JWT| API[Spring Boot REST API on Render]
    API --> DB[(Neon PostgreSQL)]
    API --> NOM[Nominatim geocoding]
    API --> OSRM[OSRM routing]
```

The backend owns all external geocoding/routing calls, estimate calculations, fare snapshots, booking state transitions and authorization decisions. The browser never supplies a trusted fare.

## Project structure

```text
cab-booking-system/
├── backend/
│   ├── src/main/java/com/project/cabbooking/
│   │   ├── client/       # Nominatim and OSRM clients
│   │   ├── config/       # Security, HTTP clients, fare configuration, admin seed
│   │   ├── controller/   # REST controllers
│   │   ├── dto/          # Request and response DTOs
│   │   ├── entity/       # JPA entities and enums
│   │   ├── exception/    # API exceptions and global error responses
│   │   ├── repository/   # Spring Data JPA repositories
│   │   ├── security/     # JWT filter and security services
│   │   └── service/      # Business rules and application services
│   ├── src/main/resources/
│   │   ├── db/migration/ # Flyway schema migrations
│   │   ├── application.yml
│   │   ├── application-dev.yml
│   │   └── application-prod.yml
│   ├── Dockerfile
│   └── pom.xml
└── frontend/
    ├── src/
    │   ├── api/           # Axios client and request status handling
    │   ├── auth/          # Authentication context
    │   ├── components/    # Shared layout, route guard, map and form components
    │   └── pages/         # Passenger and admin pages
    ├── vercel.json
    └── package.json
```

## Technology stack

- **Backend:** Java 17, Spring Boot 3.5.16, Spring Web, Spring Security, JWT, Spring Data JPA / Hibernate, Jakarta Validation, Flyway, Maven.
- **Database:** Neon-managed PostgreSQL.
- **Frontend:** React 18, Vite, React Router, Axios, Tailwind CSS.
- **Maps and routing:** Leaflet, OpenStreetMap tiles, Nominatim geocoding, OSRM routing with Haversine fallback.
- **API documentation:** springdoc-openapi / Swagger UI.
- **Testing:** JUnit 5, Mockito, Spring Boot Test, Spring Security Test, H2 for integration tests only.
- **Deployment:** Docker on Render for the API and Vercel for the static frontend.

## Implemented PRD scope

### Passenger
- Register and log in; passwords are BCrypt-hashed and the API issues stateless JWTs.
- Search for pickup and drop-off addresses or choose locations by clicking the map.
- View pickup/drop-off markers and the route line.
- Compare MINI, SEDAN and SUV distance, duration and server-calculated fare estimates.
- Create a booking with a `PENDING` status, view own paginated bookings and booking details, and cancel a booking only while it is `PENDING`.
- See a status step tracker, status history and assigned driver/vehicle details. Active booking details poll every 10 seconds.

### Admin
- Admin account is seeded from environment variables; admins are not self-registered.
- Create, view, search, update, activate/deactivate and delete driver records. Driver phone, license number and vehicle number are unique. A driver with booking records cannot be deleted.
- View and filter paginated bookings, view passenger and trip details, assign an available cab-type-matching driver, and update booking status through allowed transitions.
- Driver assignment and booking/driver status changes occur in the same database transaction.

### Estimate rules

```text
fare = max(minimumFare, baseFare + (perKmRate * distanceKm) + (perMinRate * durationMin))
```

The result is rounded to the nearest whole rupee. Rates live in `application.yml`. OSRM is tried first. If it fails or times out, the backend uses Haversine distance multiplied by `1.3` and an average speed of `25 km/h`; the response is flagged `approximate: true`. The fare, distance and duration are stored as a booking snapshot and are not recalculated when the booking is later viewed.

## What is intentionally not included

No payments or wallet, driver login/app, live GPS tracking, push/email/SMS notifications, ratings, promo codes, surge pricing, ride sharing, scheduled rides, chat, analytics dashboards, PDF receipts, social login, multi-language support or native mobile app. These are explicit PRD non-goals and have not been added.

## Prerequisites

The Spring Boot 3.5.16 pin is deliberate: the PRD requires Spring Boot 3.x. It is the final open-source 3.5.x release, and Springdoc OpenAPI 2.10.1 is in the compatible 2.x line for Spring Boot 3.5.x. Spring Boot 3.5.x no longer receives community OSS fixes after June 30, 2026, so treat this as a PRD-constrained portfolio/demo project rather than a long-lived production baseline.

- Java 17 JDK
- Maven 3.9+
- Node.js 18+ and npm
- A PostgreSQL database (Neon for deployment; local PostgreSQL is also suitable for development)

## Backend local setup

1. Create a Neon project (or use a local PostgreSQL database).
2. Copy `backend/.env.example` to `backend/.env` for your own reference. Spring Boot does not automatically load this file; export the variables in your shell or configure them in your IDE run configuration.
3. Set these variables before starting the backend:

| Variable | Purpose |
|---|---|
| `DB_URL` | PostgreSQL JDBC URL, e.g. `jdbc:postgresql://HOST/DB?sslmode=require` |
| `DB_USERNAME` | Neon database username |
| `DB_PASSWORD` | Neon database password |
| `JWT_SECRET` | Random signing secret, at least 32 bytes |
| `JWT_EXPIRY_MINUTES` | JWT expiry; default is 1440 (24 hours) |
| `ADMIN_EMAIL` | Email for the seeded admin |
| `ADMIN_PASSWORD` | Strong password for the seeded admin |
| `ADMIN_FULL_NAME` | Optional admin display name |
| `ADMIN_PHONE` | Unique admin phone number; required by the user table for the seeded admin |
| `CORS_ALLOWED_ORIGINS` | Local frontend origin during development; Vercel URL in production |
| `NOMINATIM_USER_AGENT` | Identifying application name and contact email |
| `SPRING_PROFILES_ACTIVE` | `dev` locally or `prod` on Render |

4. Run the backend:

```bash
cd backend
mvn spring-boot:run
```

The API is available at `http://localhost:8080`. Health check: `GET http://localhost:8080/api/health`. Swagger UI: `http://localhost:8080/swagger-ui.html`.

Flyway applies `V1__create_cab_booking_schema.sql` on startup. Hibernate uses `ddl-auto=validate`, so the schema is migration-managed rather than silently updated by Hibernate.

## Frontend local setup

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The Vite development server runs at `http://localhost:5173`. `VITE_API_BASE_URL` should point to the backend API root including `/api`, for example `http://localhost:8080/api`.

## Tests

Backend tests use the `test` profile and an in-memory H2 database. H2 is test-only; the application and deployment database remain PostgreSQL.

```bash
cd backend
mvn test
```

To generate a JaCoCo coverage report after tests:

```bash
mvn clean verify
```

Open `target/site/jacoco/index.html`. The included tests cover fare calculation, booking status and driver assignment rules, and an HTTP integration flow for passenger registration, login, booking creation, driver assignment and status progression. The OSRM and Nominatim calls are not required to execute the booking integration test because the estimate service is mocked there. Review the measured service-layer coverage and extend the tests toward the PRD's approximately 70% target; that target has not been measured in this environment.

## Deployment

### 1. Neon PostgreSQL

Create a PostgreSQL database in Neon and copy the connection details. The backend expects a JDBC URL, not the `postgresql://` URI used by some CLI tools:

```text
jdbc:postgresql://YOUR-NEON-HOST/YOUR-DATABASE?sslmode=require
```

Set `DB_URL`, `DB_USERNAME` and `DB_PASSWORD` separately in Render. Do not commit these values.

### 2. Render backend

1. Push this project to GitHub.
2. Create a Render **Web Service** and select Docker.
3. Set the root directory to `backend` so Render uses `backend/Dockerfile`.
4. Add the backend environment variables listed above. Set `SPRING_PROFILES_ACTIVE=prod` and set `CORS_ALLOWED_ORIGINS` to the final Vercel origin.
5. Set the health check path to `/api/health`.

The free Render service may sleep after inactivity. The first request can take time while it wakes; the frontend displays a wake-up message when an API request lasts longer than five seconds. A free UptimeRobot monitor can ping `/api/health` every 5–10 minutes, subject to its free plan limits.

### 3. Vercel frontend

1. Import the GitHub repository into Vercel.
2. Set the root directory to `frontend`.
3. Set the build command to `npm run build` and output directory to `dist`.
4. Add `VITE_API_BASE_URL` with the Render backend URL ending in `/api`.
5. Deploy. `vercel.json` rewrites application routes to `index.html` so React Router deep links work.
6. Update Render's `CORS_ALLOWED_ORIGINS` with the deployed Vercel URL and redeploy/restart the backend.

### 4. Verify the deployed flow

1. Register a passenger account and log in.
2. Search or map-select pickup/drop-off points.
3. Confirm that all three cab-type estimates display and that one booking can be created.
4. Log in with the seeded admin credentials.
5. Create a driver with a matching cab type and assign it to the booking.
6. Move the booking through `IN_PROGRESS` and `COMPLETED` and verify that driver availability returns to `AVAILABLE`.
7. Confirm that the passenger booking page updates automatically and displays driver details and status history.
8. Temporarily make OSRM unavailable (or test the fallback directly) and verify `approximate: true`.

## Live URLs and screenshots

Fill these in after deployment:

- Frontend: `ADD_VERCEL_URL`
- Backend: `ADD_RENDER_URL`
- Swagger UI: `ADD_RENDER_URL/swagger-ui.html`

The repository includes a `docs/screenshots/` folder with a capture checklist. Add real screenshots after running the deployed application; no mock screenshots are included.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register passenger |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Authenticated | Current profile |
| GET | `/api/health` | Public | Health check |
| GET | `/api/locations/search?q=` | USER | Search addresses |
| GET | `/api/locations/reverse?lat=&lng=` | USER | Reverse geocode map point |
| POST | `/api/estimates` | USER | Calculate a fare estimate |
| POST | `/api/bookings` | USER | Create booking; server recomputes estimate |
| GET | `/api/bookings?page=&size=` | USER | Own bookings |
| GET | `/api/bookings/{id}` | USER | Own booking details |
| PATCH | `/api/bookings/{id}/cancel` | USER | Cancel own pending booking |
| POST | `/api/admin/drivers` | ADMIN | Create driver |
| GET | `/api/admin/drivers?search=&page=&size=` | ADMIN | Search/list drivers |
| GET | `/api/admin/drivers/{id}` | ADMIN | Driver details |
| PUT | `/api/admin/drivers/{id}` | ADMIN | Update driver |
| PATCH | `/api/admin/drivers/{id}/status` | ADMIN | Set `AVAILABLE` / `INACTIVE` |
| DELETE | `/api/admin/drivers/{id}` | ADMIN | Delete only if no bookings exist |
| GET | `/api/admin/drivers/available?cabType=` | ADMIN | Matching available drivers |
| GET | `/api/admin/bookings?status=&page=&size=` | ADMIN | List/filter bookings |
| GET | `/api/admin/bookings/{id}` | ADMIN | Booking details |
| PATCH | `/api/admin/bookings/{id}/assign` | ADMIN | Assign driver |
| PATCH | `/api/admin/bookings/{id}/status` | ADMIN | Update booking status |

All API responses use DTOs; JPA entities are not returned directly. Errors use a consistent response containing `timestamp`, `status`, `error`, `message`, `path` and optional `fieldErrors`.

## Operational notes

- Nominatim requests are routed through the backend, cached for five minutes and spaced to respect the one-request-per-second usage limit. Frontend search is debounced.
- The OSRM public demo service has no uptime guarantee. The fallback is a straight-line route geometry for display; its distance and duration are marked approximate.
- HikariCP is limited to five database connections to fit a small hosted database tier.
- Keep all secrets out of Git. Use environment variables in local run configurations and in Render/Vercel project settings.
- OpenStreetMap tile attribution is displayed under the map.

## Resume points supported by this implementation

- REST API development with Spring Boot and layered architecture.
- Stateless JWT authentication and role-based authorization.
- PostgreSQL relational modelling, Hibernate/JPA relationships and Flyway migrations.
- Transactional driver assignment and booking state transitions with history tracking.
- Third-party geocoding and routing integrations, Nominatim rate-limit handling and OSRM fallback.
- Server-side location distance, duration and fare estimation.
- Docker-based backend deployment and environment-based configuration.
