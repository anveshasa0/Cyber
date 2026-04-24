# Cyber Defender – Cyber Crime Reporting Portal

This is a full-stack MERN (MongoDB, Express, React, Node.js) web application for reporting cyber crimes.

## Features
- **User Authentication:** Secure registration and login using JWT and bcrypt.
- **Crime Reporting:** Submit complaints with crime type, description, incident date, and evidence uploads.
- **User Dashboard:** Track the status of submitted complaints.
- **Admin Dashboard:** View all complaints, verify them, change status (Pending → Approved → In Progress → Resolved), and add admin remarks.
- **File Uploads:** Support for image and document uploads (saved locally in the `backend/uploads` folder).
- **Responsive UI:** Modern, clean, and premium UI built with Vanilla CSS.

## Setup Instructions

### Prerequisites
1. **Node.js**: Ensure you have Node.js installed (v16+ recommended).
2. **MongoDB**: Have a running instance of MongoDB locally or use a MongoDB Atlas cluster URI.

### 1. Backend Setup
1. Navigate to the `backend` folder:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend` directory (if not already present) with the following content:
   ```env
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/cyber-defender
   JWT_SECRET=super_secret_jwt_key_123
   ```
   *(Update the `MONGO_URI` if you are using MongoDB Atlas).*
4. Seed the initial admin user into the database:
   ```bash
   node seed.js
   ```
   *This creates an admin account with Email: `admin@cyberdefender.com` and Password: `admin123`*
5. Start the backend server:
   ```bash
   npm run dev
   ```
   The backend will start on `http://localhost:5000`.

### 2. Frontend Setup
1. Open a new terminal and navigate to the `frontend` folder:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The frontend will start on `http://localhost:5173`.

### 3. Usage & Testing
1. **User Flow:**
   - Open the frontend URL in your browser.
   - Click "Register" to create a new user account.
   - Log in and navigate to "Report Crime" to submit a test complaint with evidence files.
   - Go to "My Dashboard" to see the pending complaint.
2. **Admin Flow:**
   - Log out from the user account.
   - Log in using the admin credentials (`admin@cyberdefender.com` / `admin123`).
   - You will be redirected to the Admin Dashboard.
   - Change the status of the submitted complaint and add remarks.
   - Log back into the user account to see the updated status and remarks.

## Project Structure
- `backend/`: Node.js, Express, Mongoose, Multer (APIs & Database)
- `frontend/`: React.js, Vite, Axios, React Router (UI & Client-side logic)
