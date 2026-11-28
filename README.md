
# 🏦 SecureBank Premium – Online Banking Management System

A full-stack online banking application developed using Java Spring Boot, React.js, and MySQL. The system provides customers with essential banking operations and administrators with tools to manage customers, transactions, and profile change requests.

## 🚀 Technologies Used

### Backend
- Java
- Spring Boot
- Spring Data JPA
- Hibernate
- REST APIs
- MySQL

### Frontend
- React.js
- Vite
- JavaScript
- HTML5
- CSS3
- Bootstrap 5
- Axios
- React Router

## ✨ Features

### 👤 Customer Module
- Customer Registration and Login
- Customer Dashboard
- View Account Profile
- Check Account Balance
- Deposit Money
- Withdraw Money
- View Transaction History
- Submit Profile Change Requests
- Track Profile Request Status

### 🛠️ Admin Module
- Admin Login
- Admin Dashboard
- View and Manage Customers
- View All Transactions
- Manage Profile Change Requests
- Approve or Reject Profile Requests
- View Contact Messages
- Banking Analytics
- Admin Profile Management

### 🌐 Additional Features
- Responsive User Interface
- Dark and Light Theme
- Contact Us Form
- REST API Integration
- MySQL Database Integration

## 📁 Project Structure

```text
OnlineBankProject/
│
├── BankSystemBackend/
│   └── src/
│       └── main/
│           ├── java/com/bank/
│           │   ├── controller/
│           │   ├── entity/
│           │   ├── exception/
│           │   ├── repository/
│           │   └── service/
│           └── resources/
│               └── application.properties
│
├── BankSystemFrontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   └── pages/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/SumitKanade045/SecureBank-Premium.git
```

### 2. Backend Setup

Open the backend folder:

```bash
cd BankSystemBackend
```

Configure your MySQL database in `application.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3308/securebank_db
spring.datasource.username=root
spring.datasource.password=${DB_PASSWORD}

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true

server.port=8080
```

Set your database password in PowerShell:

```powershell
$env:DB_PASSWORD="YOUR_MYSQL_PASSWORD"
```

Run the Spring Boot application:

```bash
.\mvnw.cmd spring-boot:run
```

### 3. Frontend Setup

Open another terminal:

```bash
cd BankSystemFrontend
```

Install dependencies:

```bash
npm install
```

Start the React application:

```bash
npm run dev
```

Open in your browser:

```text
http://localhost:5173
```

## 🔗 Application URLs

| Module | URL |
|---|---|
| Frontend | http://localhost:5173 |
| Backend | http://localhost:8080 |

## 🗄️ Database

- Database: MySQL
- Database Name: `securebank_db`
- Port: `3308`

## 👨‍💻 Developer

**Sumit Rajesh Kanade**

- GitHub: [SumitKanade045](https://github.com/SumitKanade045)

## 📌 Project Purpose

This project was developed to demonstrate full-stack application development using Java, Spring Boot, React.js, and MySQL, including REST API development, database management, and frontend-backend integration.

---

⭐ If you find this project interesting, feel free to explore the repository!
