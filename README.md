# OTA Inventory Management System

A comprehensive Laravel-based Online Travel Agency (OTA) inventory management system designed to handle travel services, client management, vendor relationships, and financial transactions.

## 🚀 Features

### Core Functionality

-   **Service Management**: Complete lifecycle management of travel services including flights, visas, and other travel-related services
-   **Client Management**: Comprehensive client database with contact information and service history
-   **Vendor Management**: Vendor relationship management with payment tracking
-   **Financial Tracking**: Advanced accounting system with transaction management, receivables, and payables
-   **Invoice Generation**: Automated invoice creation and PDF generation
-   **Dashboard Analytics**: Real-time dashboard with financial metrics and service statistics

### User Roles & Permissions

-   **Admin**: Full system access and user management
-   **User**: Service creation and management for assigned clients
-   **Agent**: Specialized visa service management
-   **Accountant**: Financial operations and reporting

### Service Types

-   **Flight Services**: Air ticket booking with PNR, ticket numbers, and fare management
-   **Visa Services**: Visa application tracking with status management
-   **Custom Services**: Flexible service types for various travel needs

### Financial Features

-   **Multi-currency Support**: Handle transactions in different currencies
-   **Profit Calculation**: Automatic profit calculation with cost and sale price tracking
-   **Payment Tracking**: Real-time payment status and outstanding balance tracking
-   **Account Management**: Multiple account types for different business operations

## 🛠️ Technology Stack

-   **Backend**: Laravel 10.x (PHP 8.1+)
-   **Frontend**: React.js with Inertia.js
-   **Database**: MySQL/PostgreSQL
-   **Styling**: Tailwind CSS
-   **PDF Generation**: DomPDF
-   **Authentication**: Laravel Breeze with Sanctum

## 📋 Prerequisites

-   PHP 8.1 or higher
-   Composer
-   Node.js 16+ and npm
-   MySQL 8.0+ or PostgreSQL 12+
-   Web server (Apache/Nginx)

## 🚀 Installation

1. **Clone the repository**

    ```bash
    git clone https://github.com/mehedimohammad213/OTA_inventory.git
    cd OTA_inventory
    ```

2. **Install PHP dependencies**

    ```bash
    composer install
    ```

3. **Install Node.js dependencies**

    ```bash
    npm install
    ```

4. **Environment setup**

    ```bash
    cp .env.example .env
    php artisan key:generate
    ```

5. **Configure database**
   Edit `.env` file with your database credentials:

    ```env
    DB_CONNECTION=mysql
    DB_HOST=127.0.0.1
    DB_PORT=3306
    DB_DATABASE=ota_inventory
    DB_USERNAME=your_username
    DB_PASSWORD=your_password
    ```

6. **Run database migrations**

    ```bash
    php artisan migrate
    ```

7. **Seed the database (optional)**

    ```bash
    php artisan db:seed
    ```

8. **Build frontend assets**

    ```bash
    npm run build
    ```

9. **Start the development server**
    ```bash
    php artisan serve
    ```

## 📁 Project Structure

```
OTA_inventory/
├── app/
│   ├── Http/Controllers/     # Application controllers
│   ├── Models/              # Eloquent models
│   └── Mail/                # Email templates
├── database/
│   ├── migrations/          # Database migrations
│   └── seeders/            # Database seeders
├── resources/
│   ├── js/
│   │   ├── Pages/          # React components
│   │   └── Components/     # Reusable components
│   └── views/              # Blade templates
├── routes/                 # Application routes
└── public/                # Public assets
```

## 🔧 Configuration

### Key Configuration Files

-   `.env`: Environment variables and database configuration
-   `config/app.php`: Application settings
-   `config/database.php`: Database configuration
-   `tailwind.config.js`: Tailwind CSS configuration

### Important Environment Variables

```env
APP_NAME="OTA Inventory System"
APP_ENV=production
APP_DEBUG=false
APP_URL=http://your-domain.com

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ota_inventory
DB_USERNAME=your_username
DB_PASSWORD=your_password

MAIL_MAILER=smtp
MAIL_HOST=your-smtp-host
MAIL_PORT=587
MAIL_USERNAME=your-email
MAIL_PASSWORD=your-password
MAIL_ENCRYPTION=tls
MAIL_FROM_ADDRESS=your-email
MAIL_FROM_NAME="${APP_NAME}"
```

## 📊 Database Schema

### Core Tables

-   `users`: System users with role-based permissions
-   `clients`: Client information and contact details
-   `vendors`: Vendor information and service categories
-   `services`: Main service records with all travel details
-   `transactions`: Financial transactions and accounting records
-   `accounts`: Account management for different business operations
-   `invoices`: Invoice generation and management

## 🔐 Security Features

-   **Authentication**: Laravel Breeze with secure session management
-   **Authorization**: Role-based access control (RBAC)
-   **CSRF Protection**: Built-in CSRF token protection
-   **Input Validation**: Comprehensive form validation
-   **SQL Injection Protection**: Eloquent ORM with parameterized queries

## 📈 Usage

### Getting Started

1. Access the application at `http://localhost:8000`
2. Login with default admin credentials (if seeded)
3. Navigate through the dashboard to understand the system

### Key Workflows

1. **Service Creation**: Add new travel services with client and vendor details
2. **Financial Management**: Track payments, receivables, and payables
3. **Reporting**: Generate financial reports and service analytics
4. **Invoice Management**: Create and manage client invoices

## 🧪 Testing

Run the test suite:

```bash
php artisan test
```

## 📝 API Documentation

The system provides RESTful APIs for:

-   Service management
-   Client operations
-   Financial transactions
-   Reporting endpoints

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:

-   Create an issue in the GitHub repository
-   Contact the development team
-   Check the documentation in the `/docs` folder

## 🔄 Version History

-   **v1.0.0**: Initial release with core OTA functionality
-   **v1.1.0**: Added advanced financial tracking
-   **v1.2.0**: Enhanced reporting and analytics
-   **v1.3.0**: Improved user interface and mobile responsiveness

## 🙏 Acknowledgments

-   Laravel team for the excellent framework
-   Inertia.js for seamless SPA experience
-   Tailwind CSS for beautiful styling
-   All contributors and users of this system

---

**Built with ❤️ for the travel industry**
