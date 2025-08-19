# Deployment Guide

This guide provides comprehensive instructions for deploying the OTA Inventory Management System to various environments.

## 🚀 Quick Start

### Prerequisites

-   PHP 8.1+
-   Composer
-   Node.js 16+
-   MySQL 8.0+ or PostgreSQL 12+
-   Web server (Apache/Nginx)
-   SSL certificate (for production)

## 📋 Environment Setup

### 1. Local Development

```bash
# Clone the repository
git clone https://github.com/mehedimohammad213/OTA_inventory.git
cd OTA_inventory

# Install dependencies
composer install
npm install

# Environment configuration
cp .env.example .env
php artisan key:generate

# Database setup
php artisan migrate
php artisan db:seed

# Build assets
npm run build

# Start development server
php artisan serve
```

### 2. Staging Environment

```bash
# Set environment
APP_ENV=staging
APP_DEBUG=true
APP_URL=https://staging.your-domain.com

# Database
DB_CONNECTION=mysql
DB_HOST=staging-db.your-domain.com
DB_PORT=3306
DB_DATABASE=ota_inventory_staging
DB_USERNAME=staging_user
DB_PASSWORD=secure_password

# Cache and sessions
CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis

# Mail
MAIL_MAILER=smtp
MAIL_HOST=smtp.your-domain.com
MAIL_PORT=587
MAIL_USERNAME=noreply@your-domain.com
MAIL_PASSWORD=mail_password
MAIL_ENCRYPTION=tls
```

### 3. Production Environment

```bash
# Set environment
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com

# Database
DB_CONNECTION=mysql
DB_HOST=production-db.your-domain.com
DB_PORT=3306
DB_DATABASE=ota_inventory_prod
DB_USERNAME=prod_user
DB_PASSWORD=very_secure_password

# Cache and sessions
CACHE_DRIVER=redis
SESSION_DRIVER=redis
QUEUE_CONNECTION=redis

# Mail
MAIL_MAILER=smtp
MAIL_HOST=smtp.your-domain.com
MAIL_PORT=587
MAIL_USERNAME=noreply@your-domain.com
MAIL_PASSWORD=mail_password
MAIL_ENCRYPTION=tls

# Security
SESSION_SECURE_COOKIE=true
SESSION_SAME_SITE=strict
```

## 🐳 Docker Deployment

### Dockerfile

```dockerfile
FROM php:8.1-fpm

# Install system dependencies
RUN apt-get update && apt-get install -y \
    git \
    curl \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    zip \
    unzip \
    nodejs \
    npm

# Clear cache
RUN apt-get clean && rm -rf /var/lib/apt/lists/*

# Install PHP extensions
RUN docker-php-ext-install pdo_mysql mbstring exif pcntl bcmath gd

# Get latest Composer
COPY --from=composer:latest /usr/bin/composer /usr/bin/composer

# Set working directory
WORKDIR /var/www

# Copy existing application directory contents
COPY . /var/www

# Copy existing application directory permissions
COPY --chown=www-data:www-data . /var/www

# Install dependencies
RUN composer install --optimize-autoloader --no-dev
RUN npm install && npm run build

# Change current user to www
USER www-data

# Expose port 9000 and start php-fpm server
EXPOSE 9000
CMD ["php-fpm"]
```

### Docker Compose

```yaml
version: "3.8"

services:
    app:
        build:
            context: .
            dockerfile: Dockerfile
        container_name: ota_app
        restart: unless-stopped
        working_dir: /var/www
        volumes:
            - ./:/var/www
            - ./docker/php/local.ini:/usr/local/etc/php/conf.d/local.ini
        networks:
            - ota_network

    webserver:
        image: nginx:alpine
        container_name: ota_nginx
        restart: unless-stopped
        ports:
            - "8000:80"
        volumes:
            - ./:/var/www
            - ./docker/nginx/conf.d/:/etc/nginx/conf.d/
        networks:
            - ota_network

    db:
        image: mysql:8.0
        container_name: ota_db
        restart: unless-stopped
        environment:
            MYSQL_DATABASE: ota_inventory
            MYSQL_ROOT_PASSWORD: root_password
            MYSQL_PASSWORD: db_password
            MYSQL_USER: ota_user
        volumes:
            - dbdata:/var/lib/mysql
            - ./docker/mysql/my.cnf:/etc/mysql/my.cnf
        networks:
            - ota_network

    redis:
        image: redis:alpine
        container_name: ota_redis
        restart: unless-stopped
        networks:
            - ota_network

volumes:
    dbdata:
        driver: local

networks:
    ota_network:
        driver: bridge
```

## ☁️ Cloud Deployment

### AWS Deployment

#### 1. EC2 Setup

```bash
# Launch EC2 instance
aws ec2 run-instances \
    --image-id ami-0c02fb55956c7d316 \
    --count 1 \
    --instance-type t3.medium \
    --key-name your-key-pair \
    --security-group-ids sg-12345678

# Install dependencies
sudo apt update
sudo apt install apache2 php8.1 php8.1-mysql php8.1-xml php8.1-curl composer nodejs npm

# Clone repository
git clone https://github.com/mehedimohammad213/OTA_inventory.git
cd OTA_inventory

# Setup application
composer install --optimize-autoloader --no-dev
npm install && npm run build
php artisan key:generate
php artisan migrate
```

#### 2. RDS Database

```bash
# Create RDS instance
aws rds create-db-instance \
    --db-instance-identifier ota-inventory-db \
    --db-instance-class db.t3.micro \
    --engine mysql \
    --master-username admin \
    --master-user-password secure_password \
    --allocated-storage 20
```

#### 3. Load Balancer

```bash
# Create Application Load Balancer
aws elbv2 create-load-balancer \
    --name ota-inventory-alb \
    --subnets subnet-12345678 subnet-87654321 \
    --security-groups sg-12345678
```

### Google Cloud Platform

#### 1. App Engine

```yaml
# app.yaml
runtime: php81
env: flex

env_variables:
    APP_ENV: production
    APP_DEBUG: false
    DB_CONNECTION: mysql
    DB_HOST: /cloudsql/your-project:region:instance
    DB_DATABASE: ota_inventory
    DB_USERNAME: root
    DB_PASSWORD: password

automatic_scaling:
    target_cpu_utilization: 0.65
    min_instances: 1
    max_instances: 10

resources:
    cpu: 1
    memory_gb: 0.5
    disk_size_gb: 10
```

#### 2. Cloud SQL

```bash
# Create Cloud SQL instance
gcloud sql instances create ota-inventory-db \
    --database-version=MYSQL_8_0 \
    --tier=db-f1-micro \
    --region=us-central1 \
    --root-password=secure_password
```

### Azure Deployment

#### 1. App Service

```bash
# Create App Service Plan
az appservice plan create \
    --name ota-inventory-plan \
    --resource-group ota-inventory-rg \
    --sku B1

# Create Web App
az webapp create \
    --name ota-inventory-app \
    --resource-group ota-inventory-rg \
    --plan ota-inventory-plan \
    --runtime "PHP|8.1"
```

## 🔧 Web Server Configuration

### Nginx Configuration

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /var/www/public;

    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-Content-Type-Options "nosniff";

    index index.php;

    charset utf-8;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location = /favicon.ico { access_log off; log_not_found off; }
    location = /robots.txt  { access_log off; log_not_found off; }

    error_page 404 /index.php;

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

### Apache Configuration

```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /var/www/public

    <Directory /var/www/public>
        AllowOverride All
        Require all granted
    </Directory>

    ErrorLog ${APACHE_LOG_DIR}/error.log
    CustomLog ${APACHE_LOG_DIR}/access.log combined
</VirtualHost>
```

## 🔐 Security Configuration

### SSL/TLS Setup

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Obtain SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Security Headers

```php
// Add to AppServiceProvider.php
public function boot()
{
    $this->app->make('router')->middleware([
        'security.headers' => \App\Http\Middleware\SecurityHeaders::class,
    ]);
}
```

## 📊 Monitoring and Logging

### Application Monitoring

```bash
# Install monitoring tools
composer require spatie/laravel-ray --dev
composer require spatie/laravel-activitylog

# Configure logging
LOG_CHANNEL=stack
LOG_LEVEL=debug
```

### Performance Optimization

```bash
# Optimize for production
php artisan config:cache
php artisan route:cache
php artisan view:cache
php artisan optimize

# Queue configuration
QUEUE_CONNECTION=redis
QUEUE_FAILED_DRIVER=database-uuids
```

## 🔄 CI/CD Pipeline

### GitHub Actions

```yaml
name: Deploy to Production

on:
    push:
        branches: [main]

jobs:
    deploy:
        runs-on: ubuntu-latest

        steps:
            - uses: actions/checkout@v2

            - name: Setup PHP
              uses: shivammathur/setup-php@v2
              with:
                  php-version: "8.1"

            - name: Install dependencies
              run: composer install --no-dev --optimize-autoloader

            - name: Build assets
              run: npm install && npm run build

            - name: Deploy to server
              uses: appleboy/ssh-action@v0.1.5
              with:
                  host: ${{ secrets.HOST }}
                  username: ${{ secrets.USERNAME }}
                  key: ${{ secrets.KEY }}
                  script: |
                      cd /var/www/ota-inventory
                      git pull origin main
                      composer install --no-dev --optimize-autoloader
                      npm install && npm run build
                      php artisan migrate --force
                      php artisan config:cache
                      php artisan route:cache
                      php artisan view:cache
                      sudo systemctl reload nginx
```

## 🚨 Backup Strategy

### Database Backup

```bash
# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u username -p database_name > backup_$DATE.sql
gzip backup_$DATE.sql
aws s3 cp backup_$DATE.sql.gz s3://your-backup-bucket/
```

### File Backup

```bash
# Backup uploads and storage
tar -czf files_backup_$DATE.tar.gz storage/app/public/
aws s3 cp files_backup_$DATE.tar.gz s3://your-backup-bucket/
```

## 📈 Scaling

### Horizontal Scaling

```bash
# Load balancer configuration
upstream ota_backend {
    server 192.168.1.10:80;
    server 192.168.1.11:80;
    server 192.168.1.12:80;
}
```

### Vertical Scaling

```bash
# Increase PHP memory limit
memory_limit = 512M
max_execution_time = 300
```

## 🆘 Troubleshooting

### Common Issues

1. **Permission Errors**

    ```bash
    sudo chown -R www-data:www-data /var/www
    sudo chmod -R 755 /var/www/storage
    ```

2. **Database Connection**

    ```bash
    php artisan config:clear
    php artisan cache:clear
    ```

3. **Asset Issues**
    ```bash
    npm run build
    php artisan view:clear
    ```

### Log Analysis

```bash
# Check Laravel logs
tail -f storage/logs/laravel.log

# Check web server logs
tail -f /var/log/nginx/error.log
tail -f /var/log/apache2/error.log
```

## 📞 Support

For deployment support:

-   Documentation: https://docs.your-domain.com
-   GitHub Issues: https://github.com/mehedimohammad213/OTA_inventory/issues
-   Email: support@your-domain.com
