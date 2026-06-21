# HireLink Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Step 1: Install MongoDB (if not already installed)

**Windows:**
1. Download from: https://www.mongodb.com/try/download/community
2. Run installer and follow setup wizard
3. MongoDB will be installed as a service

**macOS:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
sudo apt-get update
sudo apt-get install mongodb
sudo systemctl start mongodb
```

### Step 2: Install Node.js Dependencies

```bash
cd c:\Users\bhage\Hirelink
npm install
```

Expected output: ~150 packages installed

### Step 3: Start the Backend Server

```bash
npm start
```

Expected output:
```
Server running on port 5000
MongoDB Connected: localhost
```

### Step 4: Open the Application

1. Open your browser
2. Go to: `http://localhost:5000/index.html`
3. Or directly visit: `http://localhost:5000/register.html` to create an account

## 📝 Test Credentials (After Setup)

### Create Test Accounts:

**1. Student Account:**
- Navigate to: `http://localhost:5000/register.html`
- Select: "Student"
- Fill Form:
  - Full Name: John Student
  - Email: john@example.com
  - Phone: 1234567890
  - Roll Number: CS2021001
  - College: XYZ University
  - Major: Computer Science
  - Password: Test@123456

**2. Recruiter Account:**
- Navigate to: `http://localhost:5000/register.html`
- Select: "Recruiter"
- Fill Form:
  - Full Name: Jane Recruiter
  - Email: jane@example.com
  - Phone: 9876543210
  - Company: Tech Corp
  - Position: HR Manager
  - Company Email: jane@techcorp.com
  - Password: Test@123456

**3. Institute Admin Account:**
- Navigate to: `http://localhost:5000/register.html`
- Select: "Institute Admin"
- Fill Form:
  - Full Name: Admin Officer
  - Email: admin@example.com
  - Phone: 5555555555
  - Institute Name: ABC University
  - Designation: Training & Placement Officer
  - Department: T&P
  - Password: Test@123456

## 🔑 Key Features to Test

### 1. Login & Registration
- ✅ Fill all fields with validation
- ✅ Password strength requirements
- ✅ Automatic dashboard redirect based on user type
- ✅ Token stored in browser (localStorage)

### 2. Student Dashboard
- ✅ View profile completion
- ✅ Browse available jobs
- ✅ Apply for jobs
- ✅ Update profile information
- ✅ Check application status

### 3. Recruiter Dashboard
- ✅ Post new job openings
- ✅ View job postings
- ✅ Manage applicants
- ✅ Shortlist candidates
- ✅ Update company profile

### 4. Institute Dashboard
- ✅ View placement statistics
- ✅ Manage students
- ✅ Approve/verify recruiters
- ✅ Schedule placement drives
- ✅ View analytics and reports

## 🐛 Troubleshooting

### Problem: "Cannot connect to MongoDB"
**Solution:**
```bash
# Check if MongoDB is running
mongo

# If not, start it:
# Windows: mongod
# Mac: brew services start mongodb-community
```

### Problem: "Port 5000 already in use"
**Solution:**
1. Edit `.env` file
2. Change `PORT=5000` to `PORT=3000`
3. Restart server
4. Access at `http://localhost:3000`

### Problem: "CORS error in console"
**Solution:**
- Frontend and backend must be on same network
- Check `.env` MONGODB_URI is correct
- Restart server after changes

### Problem: Registration fails silently
**Solution:**
1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Check Network tab to see API response
4. Ensure MongoDB is running

## 📊 Database Setup

The database is automatically created on first use.

**Database Name:** `hirelink`

**Collections Created:**
- `users` - Stores all user accounts
- (Future: `jobs`, `applications`, `drives`, etc.)

### View Database in MongoDB

```bash
# Open MongoDB shell
mongo

# Switch to hirelink database
use hirelink

# View all users
db.users.find()

# View specific user
db.users.findOne({email: "john@example.com"})

# Count total users
db.users.countDocuments()
```

## 🔐 Security Notes

⚠️ **Important for Production:**
1. Change JWT_SECRET in `.env` to a strong random string
2. Change SESSION_SECRET in `.env` 
3. Use MongoDB Atlas (cloud) instead of local MongoDB
4. Enable HTTPS for production
5. Add rate limiting to prevent brute force
6. Implement email verification
7. Add refresh token mechanism

**Development Only:**
Current setup is for local development testing only.

## 📱 Access Dashboard Directly

After login, access dashboards at:
- Student: `http://localhost:5000/dashboard-student.html`
- Recruiter: `http://localhost:5000/dashboard-recruiter.html`
- Institute: `http://localhost:5000/dashboard-institute.html`

Note: You must be logged in (token in localStorage)

## 🎯 Next Steps

1. **Add Job Posts** (as recruiter):
   - Login as recruiter
   - Go to "Post Job" section
   - Fill form and submit

2. **Apply for Jobs** (as student):
   - Login as student
   - Go to "Browse Jobs"
   - Click "Apply Now"

3. **Verify Accounts** (as admin):
   - Login as institute admin
   - Go to "Recruiters" section
   - Approve pending applications

4. **Check Stats** (as admin):
   - View placement rates
   - Monitor student placements
   - Track recruitment drives

## 📞 Support

If you encounter issues:
1. Check console errors (F12)
2. Check server logs (terminal)
3. Verify MongoDB is running
4. Restart the server
5. Clear browser cache and localStorage

## 🎉 Success!

Your HireLink platform is now running! Visit `http://localhost:5000` to get started.

---
**Happy Coding! 🚀**
