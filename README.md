# ✍️ BlogSpace – Full Stack Blogging Platform

A modern full-stack blogging platform built using **React.js, Node.js, Express.js, and MongoDB**. BlogSpace allows users to create, publish, explore, and manage blogs while interacting with other users through likes, comments, replies, and follow features.

The application provides a smooth blogging experience with user authentication, profile management, rich-text editing, and a responsive UI.

---

## 🚀 Features

### 🔐 Authentication & User Management
- User Registration and Login
- JWT-based Authentication
- Google Authentication using Firebase
- Password Encryption using Bcrypt
- User Profile Management
- Unique Username-based Profiles

### 📝 Blog Management
- Create, Edit, and Delete Blogs
- Publish Blogs or Save as Draft
- Rich Text Editor powered by Editor.js
- Add Tags to Blogs
- Blog Image Upload
- View Individual Blog Posts
- Search Blogs

### ❤️ Social Features
- Like and Unlike Blogs
- Comment on Blog Posts
- Reply to Comments (Nested Comments)
- Edit and Delete Comments
- Like Comments
- User Profiles
- Followers and Following System

### 👤 User Profiles
- View User Profiles
- Stories / Published Blogs
- Saved and Liked Sections
- Draft Blogs
- Profile Information and Blog Statistics

### ⚡ Additional Features
- Redux Toolkit for Global State Management
- RESTful API Integration
- Axios for HTTP Requests
- Toast Notifications
- Responsive UI
- Pagination / Load More Functionality

---

## 🛠️ Tech Stack

### Frontend
- React.js
- JavaScript
- Tailwind CSS
- Redux Toolkit
- React Router DOM
- Axios
- Editor.js
- React Hot Toast
- Firebase Authentication

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- Bcrypt
- Firebase Admin SDK
- Multer

### Tools & Deployment
- Git & GitHub
- VS Code
- Vercel
- Render

---
##Preview
<img width="1900" height="901" alt="Screenshot 2026-12-06 211700" src="https://github.com/user-attachments/assets/5b828b53-45cf-4943-9d3b-dbfa075c7f77" />

## 📂 Project Structure

```text
Blog_App/
│
├── Backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── index.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── Components/
│   │   ├── Pages/
│   │   ├── redux/
│   │   └── App.jsx
│   │
│   ├── package.json
│   └── index.html
│
└── README.md
```

---

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd Blog_App
```

### 2. Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file inside the Backend folder:

```env
PORT=3000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Add other required Firebase or image-upload credentials according to your backend configuration.

Start the backend:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on the local development server provided by Vite.

---

## 🔑 Environment Variables

Configure the required environment variables before running the project.

| Variable | Description |
|---|---|
| PORT | Backend server port |
| MONGODB_URI | MongoDB connection string |
| JWT_SECRET | JWT signing secret |

Also configure Firebase and any image-upload credentials used by your application.

**Note:** Never upload `.env` files, service account keys, or other secret credentials to GitHub.

---

## 🧠 What I Learned

While building BlogSpace, I gained practical experience in:

- Building a complete Full Stack MERN application.
- Designing and developing REST APIs.
- Implementing JWT and Google Authentication.
- Managing application-wide state using Redux Toolkit.
- Working with MongoDB relationships and Mongoose population.
- Implementing nested comments and replies.
- Handling frontend-backend integration.
- Managing asynchronous API requests.
- Implementing pagination and search functionality.
- Deploying frontend and backend applications.

---

## 🎯 Project Goal

The goal of BlogSpace is to build a real-world blogging platform that combines content creation with social interaction while providing hands-on experience with full-stack web development.

---

## 👨‍💻 Developer

**Harshit Kumar Singh**

Computer Science & Engineering Student | Full Stack Developer

**Tech Interests:** React.js | Node.js | MongoDB | Java | Data Structures & Algorithms

---

⭐ If you like this project, consider giving it a star!
