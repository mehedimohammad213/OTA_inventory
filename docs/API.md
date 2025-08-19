# API Documentation

This document provides comprehensive API documentation for the OTA Inventory Management System.

## Base URL

```
https://your-domain.com/api
```

## Authentication

The API uses Laravel Sanctum for authentication. Include the Bearer token in the Authorization header:

```
Authorization: Bearer {your-token}
```

## Endpoints

### Authentication

#### Login

```http
POST /auth/login
```

**Request Body:**

```json
{
    "email": "user@example.com",
    "password": "password"
}
```

**Response:**

```json
{
    "token": "1|abc123...",
    "user": {
        "id": 1,
        "name": "John Doe",
        "email": "user@example.com",
        "role": "USER"
    }
}
```

#### Logout

```http
POST /auth/logout
```

**Headers:**

```
Authorization: Bearer {token}
```

### Services

#### Get All Services

```http
GET /services
```

**Query Parameters:**

-   `page`: Page number (default: 1)
-   `per_page`: Items per page (default: 50)
-   `search`: Search keyword
-   `status`: Filter by status
-   `service_type`: Filter by service type
-   `date_from`: Filter by start date
-   `date_to`: Filter by end date

**Response:**

```json
{
    "data": [
        {
            "id": 1,
            "issueDate": "2024-12-19",
            "travel_date": "2024-12-25",
            "sector": "DAC-DXB",
            "pax_name": "John Doe",
            "ticket_no": "123456789",
            "pnr": "ABC123",
            "airlines": "Emirates",
            "cabin": "Economy",
            "sale_price": 50000,
            "cost": 45000,
            "profit": 5000,
            "status": "APPROVED",
            "client": {
                "id": 1,
                "name": "Client Name"
            },
            "vendor": {
                "id": 1,
                "name": "Vendor Name"
            }
        }
    ],
    "meta": {
        "current_page": 1,
        "last_page": 10,
        "per_page": 50,
        "total": 500
    }
}
```

#### Get Service by ID

```http
GET /services/{id}
```

**Response:**

```json
{
    "data": {
        "id": 1,
        "issueDate": "2024-12-19",
        "travel_date": "2024-12-25",
        "sector": "DAC-DXB",
        "pax_name": "John Doe",
        "ticket_no": "123456789",
        "pnr": "ABC123",
        "airlines": "Emirates",
        "cabin": "Economy",
        "sale_price": 50000,
        "cost": 45000,
        "profit": 5000,
        "status": "APPROVED",
        "client": {
            "id": 1,
            "name": "Client Name",
            "email": "client@example.com",
            "phone": "+880123456789"
        },
        "vendor": {
            "id": 1,
            "name": "Vendor Name",
            "category": "Airlines"
        },
        "transactions": [
            {
                "id": 1,
                "amount": 25000,
                "type": "Payment",
                "date": "2024-12-19"
            }
        ]
    }
}
```

#### Create Service

```http
POST /services
```

**Request Body:**

```json
{
    "issueDate": "2024-12-19",
    "travel_date": "2024-12-25",
    "sector": "DAC-DXB",
    "pax_name": "John Doe",
    "ticket_no": "123456789",
    "pnr": "ABC123",
    "airlines": "Emirates",
    "cabin": "Economy",
    "client_id": 1,
    "vendor_id": 1,
    "sale_price": 50000,
    "cost": 45000,
    "service_type": "Flight"
}
```

#### Update Service

```http
PUT /services/{id}
```

**Request Body:** (Same as Create Service)

#### Delete Service

```http
DELETE /services/{id}
```

### Clients

#### Get All Clients

```http
GET /clients
```

**Query Parameters:**

-   `page`: Page number
-   `search`: Search by name, email, or phone
-   `status`: Filter by status

**Response:**

```json
{
    "data": [
        {
            "id": 1,
            "name": "John Doe",
            "email": "john@example.com",
            "phone": "+880123456789",
            "address": "Dhaka, Bangladesh",
            "created_at": "2024-12-19T10:00:00Z"
        }
    ]
}
```

#### Create Client

```http
POST /clients
```

**Request Body:**

```json
{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+880123456789",
    "address": "Dhaka, Bangladesh"
}
```

### Vendors

#### Get All Vendors

```http
GET /vendors
```

**Response:**

```json
{
    "data": [
        {
            "id": 1,
            "name": "Emirates Airlines",
            "category": "Airlines",
            "contact_person": "Jane Smith",
            "phone": "+971123456789",
            "email": "contact@emirates.com"
        }
    ]
}
```

### Transactions

#### Get All Transactions

```http
GET /transactions
```

**Query Parameters:**

-   `page`: Page number
-   `date_from`: Start date
-   `date_to`: End date
-   `type`: Transaction type
-   `client_id`: Filter by client
-   `vendor_id`: Filter by vendor

**Response:**

```json
{
    "data": [
        {
            "id": 1,
            "date": "2024-12-19",
            "type": "Payment",
            "amount": 50000,
            "description": "Payment for ticket #123456789",
            "client": {
                "id": 1,
                "name": "John Doe"
            },
            "vendor": {
                "id": 1,
                "name": "Emirates Airlines"
            }
        }
    ]
}
```

#### Create Transaction

```http
POST /transactions
```

**Request Body:**

```json
{
    "date": "2024-12-19",
    "type": "Payment",
    "amount": 50000,
    "description": "Payment for ticket #123456789",
    "client_id": 1,
    "vendor_id": 1,
    "service_ids": [1, 2]
}
```

### Dashboard

#### Get Dashboard Data

```http
GET /dashboard
```

**Query Parameters:**

-   `date_from`: Start date
-   `date_to`: End date

**Response:**

```json
{
    "data": {
        "total_services": 150,
        "total_revenue": 7500000,
        "total_profit": 750000,
        "pending_services": 25,
        "approved_services": 100,
        "rejected_services": 25,
        "recent_transactions": [
            {
                "id": 1,
                "date": "2024-12-19",
                "amount": 50000,
                "type": "Payment"
            }
        ],
        "monthly_revenue": [
            {
                "month": "January",
                "revenue": 500000
            }
        ]
    }
}
```

### Reports

#### Generate Financial Report

```http
POST /reports/financial
```

**Request Body:**

```json
{
    "date_from": "2024-01-01",
    "date_to": "2024-12-31",
    "format": "pdf"
}
```

#### Generate Service Report

```http
POST /reports/services
```

**Request Body:**

```json
{
    "date_from": "2024-01-01",
    "date_to": "2024-12-31",
    "service_type": "Flight",
    "format": "excel"
}
```

## Error Responses

### Validation Error

```json
{
    "message": "The given data was invalid.",
    "errors": {
        "email": ["The email field is required."]
    }
}
```

### Authentication Error

```json
{
    "message": "Unauthenticated."
}
```

### Not Found Error

```json
{
    "message": "Resource not found."
}
```

### Server Error

```json
{
    "message": "Internal server error."
}
```

## Rate Limiting

The API implements rate limiting:

-   60 requests per minute for authenticated users
-   30 requests per minute for unauthenticated users

## Pagination

All list endpoints support pagination with the following meta information:

```json
{
    "meta": {
        "current_page": 1,
        "last_page": 10,
        "per_page": 50,
        "total": 500,
        "from": 1,
        "to": 50
    }
}
```

## Filtering and Sorting

Most endpoints support filtering and sorting:

```http
GET /services?search=flight&status=approved&sort=created_at&order=desc
```

## File Upload

For file uploads (e.g., documents, images), use multipart/form-data:

```http
POST /services/{id}/documents
Content-Type: multipart/form-data

file: [binary data]
```

## Webhooks

The system supports webhooks for real-time notifications:

```http
POST /webhooks/configure
```

**Request Body:**

```json
{
    "url": "https://your-domain.com/webhook",
    "events": ["service.created", "payment.received"]
}
```

## SDKs and Libraries

### PHP

```bash
composer require your-org/ota-inventory-sdk
```

### JavaScript

```bash
npm install @your-org/ota-inventory-sdk
```

## Support

For API support:

-   Email: api-support@your-domain.com
-   Documentation: https://docs.your-domain.com
-   GitHub Issues: https://github.com/mehedimohammad213/OTA_inventory/issues
