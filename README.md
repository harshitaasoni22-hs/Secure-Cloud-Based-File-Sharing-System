<div align="center">

<img src="https://img.shields.io/badge/Security-RSA%202048--bit-red?style=for-the-badge&logo=openssl&logoColor=white"/>
<img src="https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js&logoColor=white"/>
<img src="https://img.shields.io/badge/MongoDB-Atlas-brightgreen?style=for-the-badge&logo=mongodb&logoColor=white"/>
<img src="https://img.shields.io/badge/AWS-S3-orange?style=for-the-badge&logo=amazonaws&logoColor=white"/>
<img src="https://img.shields.io/badge/JWT-Authentication-purple?style=for-the-badge&logo=jsonwebtokens&logoColor=white"/>
<img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge"/>

# 🔐 Secure Cloud-Based File Sharing System

### *Enterprise-grade encrypted file sharing with digital signatures, RBAC, and AWS S3 cloud storage*

[Features](#-features) • [Architecture](#-security-architecture) • [API Docs](#-api-endpoints) • [Setup](#-getting-started) • [Tech Stack](#-tech-stack)

---

</div>

## 🌟 Overview

A **production-ready**, security-first file sharing platform that ensures **end-to-end protection** of your files from upload to download. Every file is signed with RSA digital signatures, verified for integrity using SHA-256 checksums, and stored securely on AWS S3 with AES-256 server-side encryption.

> Built as part of B.Tech CSE (Cybersecurity) — JECRC University

---

## ✨ Features

| Feature | Description |
|--------|-------------|
| 🔑 **RSA Asymmetric Encryption** | 2048-bit key pair generated per user at registration |
| 🪙 **JWT Authentication** | Stateless, secure token-based auth with expiry |
| 👥 **Role-Based Access Control** | Admin / User / Viewer with granular permissions |
| ☁️ **AWS S3 Storage** | AES-256 server-side encryption on all uploads |
| ✍️ **Digital Signatures** | RSA-signed SHA-256 checksums for nonrepudiation |
| 🔍 **Integrity Verification** | Every download verifies file hasn't been tampered |
| 📋 **Audit Logging** | Full audit trail — upload, download, delete, share |
| 🛡️ **Helmet.js Security** | HTTP headers hardened against common web attacks |
| 📤 **Secure File Sharing** | Share with specific users with read/download permissions |
| 🚫 **Soft Delete** | Files marked deleted in DB, removed from S3 |

---

## 🏗️ Security Architecture
┌─────────────────────────────────────────────────────────────┐

│                    CLIENT REQUEST                           │

└─────────────────────┬───────────────────────────────────────┘

│

▼

┌─────────────────────────────────────────────────────────────┐

│              JWT AUTHENTICATION LAYER                       │

│         verify token → extract user → check role           │

└─────────────────────┬───────────────────────────────────────┘

│

▼

┌─────────────────────────────────────────────────────────────┐

│                RBAC MIDDLEWARE                              │

│     Admin ──► all permissions                              │

│     User  ──► upload, download, share, view                │

│     Viewer──► view only                                    │

└─────────────────────┬───────────────────────────────────────┘

│

┌───────────┴───────────┐

▼                       ▼

┌─────────────────┐     ┌─────────────────────┐

│   FILE UPLOAD   │     │   FILE DOWNLOAD     │

│                 │     │                     │

│ 1. SHA-256      │     │ 1. Fetch metadata   │

│    Checksum     │     │    from MongoDB     │

│ 2. RSA Sign     │     │ 2. Verify RSA Sig   │

│    Checksum     │     │ 3. SHA-256 Check    │

│ 3. Upload S3    │     │ 4. Generate Signed  │

│    (AES-256)    │     │    S3 URL           │

│ 4. Save MongoDB │     │ 5. Audit Log        │

│ 5. Audit Log    │     │                     │

└─────────────────┘     └─────────────────────┘

│                       │

└───────────┬───────────┘

▼

┌─────────────────────────────────────────────┐

│            AUDIT LOG (MongoDB)              │

│  action | user | file | IP | status | time  │

└─────────────────────────────────────────────┘

---

## 📁 Project Structure
Secure-Cloud-Based-File-Sharing-System/

│

├── 📂 src/

│   ├── 📂 config/

│   │   ├── db.js              # MongoDB connection

│   │   └── aws.js             # AWS S3 upload/download/delete

│   │

│   ├── 📂 controllers/

│   │   ├── authController.js  # Register, Login, Logout, Me

│   │   ├── fileController.js  # Upload, Download, Share, Delete, Verify

│   │   └── userController.js  # User management, Audit logs

│   │

│   ├── 📂 middleware/

│   │   ├── auth.js            # JWT verification

│   │   ├── rbac.js            # Role-based access control

│   │   └── errorHandler.js    # Global error handling

│   │

│   ├── 📂 models/

│   │   ├── User.js            # User schema with RSA keys

│   │   ├── File.js            # File metadata + signatures

│   │   └── AuditLog.js        # Audit trail schema

│   │

│   ├── 📂 routes/

│   │   ├── authRoutes.js      # /api/auth/*

│   │   ├── fileRoutes.js      # /api/files/*

│   │   └── userRoutes.js      # /api/users/*

│   │

│   └── 📂 utils/

│       ├── encryption.js      # RSA encrypt/decrypt + SHA-256

│       ├── digitalSignature.js# RSA sign + verify

│       └── auditLogger.js     # Audit log helper

│

├── 📂 logs/                   # Access logs (production)

├── 🔒 .env                    # Environment variables (gitignored)

├── 📄 server.js               # Express app entry point

├── 📦 package.json

└── 📖 README.md

---

## 🚀 Getting Started

### Prerequisites

- Node.js v18+
- MongoDB (local) or MongoDB Atlas
- AWS Account with S3 Bucket

### 1. Clone the Repository

```bash
git clone https://github.com/harshitaasoni22-hs/Secure-Cloud-Based-File-Sharing-System.git
cd Secure-Cloud-Based-File-Sharing-System
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/secure_file_sharing
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AWS_REGION=ap-south-1
AWS_BUCKET_NAME=your_bucket_name
```

### 4. Run the Application

```bash
# Development
npm run dev

# Production
npm start
```

---

## 📡 API Endpoints

### 🔐 Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/register` | Register + get RSA keys | ❌ Public |
| `POST` | `/api/auth/login` | Login + get JWT token | ❌ Public |
| `GET` | `/api/auth/me` | Get current user profile | ✅ Required |
| `POST` | `/api/auth/logout` | Logout + audit log | ✅ Required |

### 📁 File Management

| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| `POST` | `/api/files/upload` | Upload + sign + store to S3 | User, Admin |
| `GET` | `/api/files` | Get my uploaded files | User, Admin |
| `GET` | `/api/files/all` | Get all files | Admin only |
| `GET` | `/api/files/:id/download` | Verify + get signed S3 URL | User, Admin |
| `POST` | `/api/files/:id/share` | Share with specific user | User, Admin |
| `DELETE` | `/api/files/:id` | Soft delete + remove S3 | User, Admin |
| `GET` | `/api/files/:id/verify` | Manual integrity check | User, Admin |

### 👥 User Management

| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| `GET` | `/api/users` | List all users | Admin only |
| `GET` | `/api/users/:id` | Get user by ID | Admin only |
| `PUT` | `/api/users/:id/role` | Update user role | Admin only |
| `PUT` | `/api/users/:id/deactivate` | Deactivate user | Admin only |
| `GET` | `/api/users/audit-logs` | View full audit trail | Admin only |

---

## 🛡️ Tech Stack

<div align="center">

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 18+ |
| Framework | Express.js |
| Database | MongoDB + Mongoose |
| Authentication | JWT + RSA (node-forge) |
| Cloud Storage | AWS S3 (multer + aws-sdk) |
| Encryption | RSA-OAEP + SHA-256 + AES-256 |
| Security Headers | Helmet.js |
| Logging | Morgan + Custom Audit Logger |
| File Handling | Multer (memory storage) |

</div>

---

## 👩‍💻 Author

<div align="center">

**Harshita Soni**
B.Tech CSE (Cybersecurity) | JECRC University, Jaipur

[![GitHub](https://img.shields.io/badge/GitHub-harshitaasoni22--hs-black?style=for-the-badge&logo=github)](https://github.com/harshitaasoni22-hs)

</div>

---

<div align="center">

*⭐ Star this repo if you found it helpful!*

</div>