<div align="center">

<img src="https://img.shields.io/badge/Security-RSA%202048--bit-red?style=for-the-badge&logo=openssl&logoColor=white"/> <img src="https://img.shields.io/badge/Node.js-18+-green?style=for-the-badge&logo=node.js&logoColor=white"/> <img src="https://img.shields.io/badge/MongoDB-Atlas-brightgreen?style=for-the-badge&logo=mongodb&logoColor=white"/> <img src="https://img.shields.io/badge/AWS-S3-orange?style=for-the-badge&logo=amazonaws&logoColor=white"/> <img src="https://img.shields.io/badge/JWT-Authentication-purple?style=for-the-badge&logo=jsonwebtokens&logoColor=white"/> <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge"/>

# 🔐 Secure Cloud-Based File Sharing System

### *Enterprise-grade encrypted file sharing with digital signatures, RBAC, and AWS S3 cloud storage*

[Features](#-features) • [Architecture](#-security-architecture) • [API Docs](#-api-endpoints) • [Setup](#-getting-started) • [Tech Stack](#-tech-stack)

</div>

## 🌟 Overview
A **production-ready**, security-first file sharing platform that ensures **end-to-end protection** of your files from upload to download. Every file is signed with RSA digital signatures, verified for integrity using SHA-256 checksums, and stored securely on AWS S3 with AES-256 server-side encryption.
> Built as part of B.Tech CSE (Cybersecurity) — JECRC University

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

## 🏗️ Security Architecture
| Step | Layer | Details |
|------|-------|---------|
| 1️⃣ | 🔐 **JWT Auth Middleware** | Extract Bearer token → Verify JWT signature → Load user from MongoDB → Check account active |
| 2️⃣ | 🛡️ **RBAC Middleware** | ADMIN → all permissions · USER → upload, download, share, view · VIEWER → view only |
| 3️⃣ | 📤 **File Upload Flow** | Generate SHA-256 checksum → RSA-2048 private key sign → Upload to AWS S3 (AES-256) → Save metadata + signature to MongoDB → Audit log |
| 4️⃣ | 📥 **File Download Flow** | Verify ownership or share access → Fetch uploader RSA public key → Verify digital signature → Validate SHA-256 checksum → Generate pre-signed S3 URL → Audit log |
| 5️⃣ | 📋 **Audit Logger** | Logs every action: action type · performedBy · targetFile · ipAddress · status (SUCCESS/FAILURE) · timestamp |

## 📁 Project Structure
<pre>
Secure-Cloud-Based-File-Sharing-System/
├── src/
│   ├── config/
│   │   ├── db.js                 ← MongoDB connection setup
│   │   └── aws.js                ← S3 upload / download / delete
│   ├── controllers/
│   │   ├── authController.js     ← register, login, logout, me
│   │   ├── fileController.js     ← upload, download, share, delete, verify
│   │   └── userController.js     ← user management + audit logs
│   ├── middleware/
│   │   ├── auth.js               ← JWT token verification
│   │   ├── rbac.js               ← role-based access control
│   │   └── errorHandler.js       ← global error handling
│   ├── models/
│   │   ├── User.js               ← username, email, RSA keys, role
│   │   ├── File.js               ← s3Url, checksum, signature, sharedWith
│   │   └── AuditLog.js           ← action, user, file, IP, status
│   ├── routes/
│   │   ├── authRoutes.js         ← /api/auth/*
│   │   ├── fileRoutes.js         ← /api/files/*
│   │   └── userRoutes.js         ← /api/users/*
│   └── utils/
│       ├── encryption.js         ← RSA keygen, encrypt, decrypt, SHA-256
│       ├── digitalSignature.js   ← RSA sign + verify
│       └── auditLogger.js        ← audit log helper function
├── logs/                         ← morgan access logs (production)
├── .env                          ← secrets (gitignored)
├── .gitignore
├── server.js                     ← express app entry point
├── package.json
└── README.md
</pre>

## 🚀 Getting Started
### Prerequisites
- Node.js v18+
- MongoDB local or Atlas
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
npm run dev
```

## 📡 API Endpoints
### 🔐 Authentication
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/register` | Register + RSA key pair generated | ❌ Public |
| `POST` | `/api/auth/login` | Login + get JWT token | ❌ Public |
| `GET` | `/api/auth/me` | Get current user profile | ✅ Required |
| `POST` | `/api/auth/logout` | Logout + audit log entry | ✅ Required |

### 📁 File Management
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| `POST` | `/api/files/upload` | Upload + SHA-256 + RSA sign + S3 | User, Admin |
| `GET` | `/api/files` | Get all my uploaded files | User, Admin |
| `GET` | `/api/files/all` | Get every file in system | Admin only |
| `GET` | `/api/files/:id/download` | Verify signature + get S3 URL | User, Admin |
| `POST` | `/api/files/:id/share` | Share file with another user | User, Admin |
| `DELETE` | `/api/files/:id` | Soft delete + remove from S3 | User, Admin |
| `GET` | `/api/files/:id/verify` | Manual integrity check | User, Admin |

### 👥 User Management
| Method | Endpoint | Description | Role |
|--------|----------|-------------|------|
| `GET` | `/api/users` | List all registered users | Admin only |
| `GET` | `/api/users/:id` | Get specific user by ID | Admin only |
| `PUT` | `/api/users/:id/role` | Update user role | Admin only |
| `PUT` | `/api/users/:id/deactivate` | Deactivate user account | Admin only |
| `GET` | `/api/users/audit-logs` | View full system audit trail | Admin only |

## 🛡️ Tech Stack
| Layer | Technology | Purpose |
|-------|-----------|---------|
| Runtime | Node.js 18+ | Server-side JavaScript |
| Framework | Express.js | REST API routing |
| Database | MongoDB + Mongoose | File metadata + audit logs |
| Authentication | JWT + RSA via node-forge | Secure stateless auth |
| Cloud Storage | AWS S3 + aws-sdk | Encrypted file storage |
| Encryption | RSA-OAEP + SHA-256 + AES-256 | End-to-end security |
| Security Headers | Helmet.js | HTTP hardening |
| File Handling | Multer memory storage | Buffer before S3 upload |
| Logging | Morgan + Custom Audit Logger | Access + action tracking |

## 👩‍💻 Author
<div align="center">

**Harshita Soni**
B.Tech CSE (Cybersecurity) | JECRC University, Jaipur

[![GitHub](https://img.shields.io/badge/GitHub-harshitaasoni22--hs-black?style=for-the-badge&logo=github)](https://github.com/harshitaasoni22-hs)

*⭐ Star this repo if you found it helpful!*

</div>