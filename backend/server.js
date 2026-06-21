const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const authRoutes = require('./routes/auth');
const companyRoutes = require('./routes/companies');
const jobRoutes = require('./routes/jobs');
const applicationRoutes = require('./routes/applications');
const placementDriveRoutes = require('./routes/placement-drives');
const interviewRoutes = require('./routes/interviews');
const selectionRoundRoutes = require('./routes/selection-rounds');
const dashboardRoutes = require('./routes/dashboard');

require('./models/User');
require('./models/Company');
require('./models/Job');
require('./models/Application');
require('./models/PlacementDrive');
require('./models/Interview');
require('./models/SelectionRound');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend')));

connectDB();

app.use('/api/auth', authRoutes);
app.use('/api', authRoutes);
app.use('/api/companies', companyRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/placement-drives', placementDriveRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/selection-rounds', selectionRoundRoutes);
app.use('/api/dashboard', dashboardRoutes);

app.get('/student', (req, res) => {
    res.redirect('/student/dashboard-student.html');
});

app.get('/recruiter', (req, res) => {
    res.redirect('/recruiter/dashboard-recruiter.html');
});

app.get('/admin', (req, res) => {
    res.redirect('/admin/admin.html');
});

app.get('/institute', (req, res) => {
    res.redirect('/institute/dashboard-institute.html');
});

app.get('*', (req, res) => {
    if (req.accepts('html')) {
        res.sendFile(path.join(__dirname, '../frontend/index.html'));
    } else {
        res.status(404).end();
    }
});

app.listen(port, () => {
    console.log(`HireLink backend running at http://localhost:${port}`);
});
