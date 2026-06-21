# HireLink - Campus Recruitment Platform

A comprehensive web application connecting students, recruiters, and institutes for campus placements.

## Project Structure

```
HireLink/
├── backend/                    # Express.js backend server
│   ├── config/
│   │   └── database.js        # MongoDB connection with optimized pool settings
│   ├── models/
│   │   └── User.js            # MongoDB User schema
│   ├── routes/
│   │   └── auth.js            # Authentication routes
│   └── middleware/
│       └── auth.js            # JWT authentication middleware
├── css/                        # Stylesheets
│   ├── style.css              # Main styles
│   ├── login.css              # Login page styles
│   ├── register.css           # Registration page styles
│   ├── dashboard.css          # Dashboard base styles
│   ├── dashboard-student.css  # Student dashboard styles
│   ├── dashboard-recruiter.css # Recruiter dashboard styles
│   └── dashboard-institute.css # Institute dashboard styles
├── js/                         # JavaScript files
│   ├── auth.js                # Login/Registration form handling
│   ├── dashboard-student.js   # Student dashboard logic
│   ├── dashboard-recruiter.js # Recruiter dashboard logic
│   └── dashboard-institute.js # Institute admin dashboard logic
├── html pages                  # Various pages
│   ├── login.html
│   ├── register.html
│   ├── dashboard-student.html
│   ├── dashboard-recruiter.html
│   ├── dashboard-institute.html
│   └── ... (other pages)
├── server.js                   # Main Express server file
├── package.json                # Node.js dependencies
├── .env                        # Environment variables
└── .gitignore                  # Git ignore file
```

## Prerequisites

- **Node.js** (v14 or higher)
- **MongoDB** (local or cloud instance)
- **npm** or **yarn** package manager

## Setup Instructions

### 1. Install Dependencies

```bash
cd HireLink
npm install
```

### 2. Configure Environment Variables

Edit `.env` file and update MongoDB connection string:

```env
MONGODB_URI=mongodb://localhost:27017/hirelink
JWT_SECRET=your_jwt_secret_key_change_this_in_production
NODE_ENV=development
PORT=5000
SESSION_SECRET=your_session_secret_key_change_this
```

**For MongoDB Atlas (Cloud):**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hirelink
```

### 3. Start MongoDB

**Local MongoDB:**
```bash
# Windows
mongod

# macOS
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

**MongoDB Atlas:** Connection string already set in `.env`

### 4. Start the Server

```bash
npm start
```

Or with automatic restart on file changes:
```bash
npm run dev
```

Server will run on `http://localhost:5000`

## Features

### User Types & Authentication

1. **Students**
   - Register with roll number, college, and major
   - Browse job postings
   - Apply for jobs
   - Track application status
   - Update profile and skills
   - View placement status

2. **Recruiters**
   - Register with company information
   - Post job openings
   - Manage applicants
   - Schedule interviews
   - Shortlist candidates
   - Company profile management

3. **Institute Admins**
   - Verify student and recruiter accounts
   - Monitor placement statistics
   - Manage placement drives
   - View reports and analytics
   - Track department-wise placements

### MongoDB Schema

**User Collection:**
- Common fields: fullname, email, phone, password, userType, isVerified, isActive
- Student profile: rollNumber, college, major, cgpa, skills, placedStatus
- Recruiter profile: company, position, companyEmail, hiringFor, approvedStatus
- Institute profile: instituteName, designation, department

**Connection Pool Configuration:**
- Max Pool Size: 20 (moderate traffic)
- Min Pool Size: 5 (always ready)
- Max Idle Time: 10 minutes
- Connect Timeout: 10 seconds
- Socket Timeout: 45 seconds

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-token` - Verify JWT token
- `GET /api/auth/profile` - Get user profile

### Response Format

**Success Response:**
```json
{
  "success": true,
  "message": "Operation successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "fullname": "User Name",
    "email": "user@example.com",
    "userType": "student"
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "message": "Error description"
}
```

## Authentication Flow

1. **Registration**
   - User selects user type (student/recruiter/institute)
   - Fills required fields
   - Password is hashed with bcryptjs
   - User stored in MongoDB
   - JWT token generated and returned

2. **Login**
   - User enters email and password
   - Password validated using bcryptjs compare
   - JWT token generated for 7 days
   - Token stored in localStorage

3. **Dashboard Access**
   - Token verified on dashboard load
   - User redirected to appropriate dashboard
   - Token sent with API requests in Authorization header

## Dashboard Features

### Student Dashboard
- Profile completion percentage
- Application statistics
- Job browsing and search
- Application tracking
- Profile editing
- Notification settings

### Recruiter Dashboard
- Active job postings count
- Applicant management
- Job posting creation
- Applicant shortlisting
- Interview scheduling
- Company profile management

### Institute Dashboard
- Total students and placement statistics
- Recruiter verification management
- Placement drive tracking
- Department-wise analytics
- Student records management
- Reports and exports

## Frontend Features

- **Responsive Design**: Works on desktop, tablet, and mobile
- **Real-time Form Validation**: Email, phone, password strength checking
- **Dynamic User Type Selection**: Form fields change based on selected user type
- **Toast Notifications**: Success and error messages
- **Secure Token Storage**: JWT stored in localStorage
- **Automatic Redirection**: Users sent to correct dashboard based on role

## Security Features

- **Password Hashing**: bcryptjs with salt rounds
- **JWT Authentication**: 7-day expiration
- **Email Validation**: RFC 5322 compliant pattern
- **Phone Validation**: 10-digit Indian format
- **Password Requirements**: Min 8 chars, uppercase, lowercase, numbers
- **Account Verification**: Recruiters and institutes require admin approval

## Common Issues & Solutions

### Connection Refused Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:** Ensure MongoDB is running (see Start MongoDB section)

### JWT Token Expired
**Solution:** User will be redirected to login page. Login again to get new token.

### CORS Errors
**Solution:** Make sure API URLs in frontend match backend server address and port

### Port Already in Use
**Solution:** Change PORT in .env file or kill existing process on that port

## Future Enhancements

- [ ] Email verification for new accounts
- [ ] Password reset functionality
- [ ] Job recommendations using AI
- [ ] Interview scheduling and management
- [ ] Resume uploads and parsing
- [ ] Video interview integration
- [ ] Email notifications
- [ ] Advanced analytics and reporting
- [ ] Multi-language support
- [ ] Mobile app version

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit changes
4. Push to branch
5. Submit pull request

## License

This project is licensed under the MIT License - see LICENSE file for details.

## Support

For issues, questions, or suggestions, please contact the development team.

## MongoDB Connection Optimization

The project uses optimized MongoDB connection pooling configured for typical web server workloads:

- **Min Pool Size (5)**: Maintains 5 ready connections for immediate use
- **Max Pool Size (20)**: Allows up to 20 concurrent operations with headroom
- **Max Idle Time (10 min)**: Stable server benefits from persistent connections
- **Timeouts**: 10s connect, 45s socket to prevent hanging operations

This configuration balances performance and resource usage for a campus recruitment platform.

---

**Last Updated:** April 2024
**Version:** 1.0.0
