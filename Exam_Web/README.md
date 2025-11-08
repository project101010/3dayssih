# Exam Web Application

A comprehensive web-based exam management system that enables teachers to create and manage exams while allowing students to take exams securely. The application features role-based access control, real-time exam taking, automated grading, and detailed analytics.

## 🚀 Key Features

### Authentication & Security
- User registration with OTP verification via email
- Secure login/logout with JWT authentication
- Password hashing using bcrypt
- Forgot password and account recovery
- Role-based access control (Student/Teacher)
- Protected routes and session management
- Account deletion functionality

### User Management
- User profiles for students and teachers
- Email verification system
- Soft deletion of user accounts

### Class Management (Teacher)
- Create classes with unique enrollment codes
- Manage class details and settings
- Handle student enrollment requests (approve/reject)
- Bulk approve/reject student requests
- Export class data (CSV/PDF formats)
- Import students via CSV upload
- Soft delete classes with automated cleanup via cron jobs

### Class Management (Student)
- Join classes using unique class codes
- View enrolled classes
- Leave classes functionality

### Exam Creation & Management (Teacher)
- Create comprehensive exams with multiple sections
- Set exam duration and pass percentage
- Add detailed exam instructions
- Optional access codes for additional security
- Integration with question bank
- Support for multiple question types:
  - Multiple Choice Questions (MCQ)
  - Multiple Selection
  - Short/Long Text Answers
  - Code-based questions
- Question difficulty levels (Easy/Medium/Hard)
- Question tagging system for organization
- Section-based exam structure
- Question randomization per section
- Exam preview functionality
- Edit existing exams
- Publish/unpublish exams
- Schedule exams
- Duplicate exams for reuse
- Delete exams

### Question Bank (Teacher)
- Create and manage reusable questions
- Support for various question types including media
- Filter questions by difficulty, tags, and search
- Add questions to exams from the bank

### Exam Taking (Student)
- Take exams with real-time timer
- Navigate between sections and questions
- Auto-save functionality to prevent data loss
- Access code protection
- Anti-cheating measures including timer enforcement and navigation restrictions
- Secure exam submission

### Results & Grading
- Automatic grading for objective questions
- Manual grading interface for subjective questions
- Result calculation with percentages
- Pass/fail determination based on criteria
- Student result viewing
- Teacher result management and review
- Gradebook export functionality

### Analytics & Reporting (Teacher)
- Comprehensive exam analytics dashboard
- Student performance tracking
- Class-wise analytics and insights

### UI/UX Features
- Fully responsive design (Mobile/Desktop)
- Modern UI built with Tailwind CSS
- Toast notifications for user feedback
- Loading states and skeleton screens
- Modal dialogs for interactions
- Sidebar navigation
- Protected route handling
- Comprehensive error handling and validation

### Public Features
- Landing page with feature overview
- About page
- Contact page
- Privacy Policy
- Terms and Conditions
- Help Center

### Backend Infrastructure
- RESTful API architecture with Express.js
- MongoDB database with Mongoose ODM
- File upload handling with Multer
- Email service integration with Nodemailer
- Automated cron jobs for maintenance tasks
- CORS configuration for cross-origin requests
- Environment-based configuration
- Health check endpoints

## 🛠 Technologies Used

### Frontend
- **React** - UI library for building user interfaces
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router DOM** - Client-side routing
- **Axios** - HTTP client for API requests
- **React Hot Toast** - Toast notifications
- **Recharts** - Chart library for analytics
- **Lucide React** - Icon library

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **Nodemailer** - Email sending
- **Multer** - File upload handling
- **CSV Parser** - CSV file processing
- **PDFKit** - PDF generation
- **Node Cron** - Task scheduling

### Development Tools
- **ESLint** - Code linting
- **PostCSS** - CSS processing
- **Autoprefixer** - CSS vendor prefixing
- **Nodemon** - Development server auto-restart

## 📋 Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (version 16 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **MongoDB** (local installation or cloud service like MongoDB Atlas) - [Download here](https://www.mongodb.com/)

## 🚀 Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd Exam_Web
   ```

2. **Install backend dependencies:**
   ```bash
   cd server
   npm install
   ```

3. **Install frontend dependencies:**
   ```bash
   cd ../client
   npm install
   ```

4. **Environment Configuration:**

   Create a `.env` file in the `server` directory with the following variables:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/exam_web
   JWT_SECRET=your_jwt_secret_key
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   FRONTEND_URL=http://localhost:5173
   ```

   Note: For production, use secure secrets and consider using services like SendGrid for email.

## ▶️ Running the Application

### Development Mode

1. **Start the backend server:**
   ```bash
   cd server
   npm run dev
   ```
   The server will start on `http://localhost:5000`

2. **Start the frontend client:**
   ```bash
   cd client
   npm run dev
   ```
   The client will start on `http://localhost:5173`

### Production Build

1. **Build the frontend:**
   ```bash
   cd client
   npm run build
   ```

2. **Start the backend in production:**
   ```bash
   cd server
   npm start
   ```

## 📁 Project Structure

```
Exam_Web/
├── client/                          # Frontend React application
│   ├── public/                      # Static assets
│   ├── src/
│   │   ├── components/              # Reusable UI components
│   │   ├── context/                 # React context providers
│   │   ├── layouts/                 # Layout components
│   │   ├── pages/                   # Page components
│   │   │   ├── auth/                # Authentication pages
│   │   │   ├── public/              # Public pages
│   │   │   ├── student/             # Student-specific pages
│   │   │   └── teacher/             # Teacher-specific pages
│   │   ├── utils/                   # Utility functions
│   │   └── assets/                  # Static assets
│   ├── package.json
│   └── vite.config.js
├── server/                          # Backend Node.js application
│   ├── src/
│   │   ├── config/                  # Configuration files
│   │   ├── controllers/             # Route controllers
│   │   ├── middleware/              # Express middleware
│   │   ├── models/                  # MongoDB models
│   │   ├── routes/                  # API routes
│   │   └── server.js                # Main server file
│   └── package.json
├── TODO.md                          # Project features and status
└── README.md                        # This file
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License - see the LICENSE file for details.

## 📞 Support

For support, email the development team or create an issue in the repository.

---

**Note:** This application is designed for educational institutions and requires proper setup of email services and database connections for full functionality.
