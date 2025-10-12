# 🧾 Microservices Backend – Order & Product Services

This project contains two NestJS-based microservices: **Order Service** and **Product Service**, communicating over HTTP and backed by PostgreSQL. Designed for commerce-grade order management with item-level pricing and product lookup.

---

## 📦 Services Overview

| Service         | Port  | Description                                      |
|-----------------|-------|--------------------------------------------------|
| Product Service | 3001  | Manages product data and exposes product APIs    |
| Order Service   | 3000  | Handles order creation and item-level pricing    |
| PostgreSQL      | 5432  | Shared database for both services                |

---

## 🛠️ Tech Stack

- **NestJS** (TypeScript)
- **TypeORM**
- **PostgreSQL**
- **Docker & Docker Compose**
- **Swagger for API docs**

---

## 🧑‍💻 Local Development Setup

### 1. Clone the Repository

```bash
git clone https://github.com/your-org/microservices-backend.git
cd microservices-backend
2. Environment Configuration
Create .env files in both order-service and product-service folders:

order-service/.env
env
DB_HOST=postgres
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=microservices

PRODUCT_SERVICE_URL=http://product-service:3001/api/products
product-service/.env
env
DB_HOST=postgres
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=microservices
3. Start All Services
bash
docker-compose up --build
This will start all services and the shared PostgreSQL database.

📘 API Documentation
Swagger is enabled for both services:

Product Service: http://localhost:3001/api/docs

Order Service: http://localhost:3002/api/docs

📦 Product Service
Endpoints
http
GET /api/products/:id
POST /api/products
GET /api/products

Sample Product Payload
json
{
  "name": "Laptop",
  "price": 1200
}

🧾 Order Service
Endpoints
http
POST /api/orders
GET /api/orders

Sample Order Payload
json
{
  "items": [
    { "productId": 1, "quantity": 2 },
    { "productId": 3, "quantity": 1 }
  ]
}
totalPrice is calculated server-side using product prices fetched from Product Service.

🧹 Troubleshooting
Database "admin" does not exist: Ensure DB_NAME=microservices in .env matches POSTGRES_DB in docker-compose.yml.

Connection refused to product-service: Confirm product-service binds to 0.0.0.0 and uses correct port.

Invalid productId: Check DTO structure and incoming payload format.

404 on product lookup: Ensure product exists in DB and route includes /api prefix.

🧪 Testing
You can test endpoints using Swagger UI or tools like Postman:

Create products via POST /api/products

Create orders via POST /api/orders

Fetch all orders via GET /api/orders

📂 Folder Structure
Code
microservices-backend/
├── order-service/
│   ├── src/
│   ├── .env
│   └── Dockerfile
├── product-service/
│   ├── src/
│   ├── .env
│   └── Dockerfile
├── docker-compose.yml
└── README.md