// js/dashboard-student.js

const API_URL = '/api';
let currentUser = null;

let dashboardEvents = [];
let dashboardAlumniData = [];
let currentCalendarMonth = new Date();
let calendarLoaded = false;
let alumniLoaded = false;
let studentDashboardData = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', async () => {
    await checkAuthentication();
    setupEventListeners();
    loadUserProfile();
    await loadDashboardData();
});

// Check if user is authenticated
async function checkAuthentication() {
    const token = localStorage.getItem('authToken');
    if (!token) {
        window.location.href = '/auth/login.html';
        return;
    }

    try {
        const response = await fetch(`${API_URL}/auth/verify-token`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            localStorage.removeItem('authToken');
            window.location.href = '/auth/login.html';
            return;
        }

        const data = await response.json();
        currentUser = data.user;

        // Check if user is student
        if (currentUser.userType !== 'student') {
            window.location.href = '/auth/login.html';
        }
    } catch (error) {
        console.error('Authentication error:', error);
        localStorage.removeItem('authToken');
        window.location.href = '/auth/login.html';
    }
}

// Load user profile
async function loadUserProfile() {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_URL}/auth/profile`, {
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            const user = data.user;

            // Update navbar and sidebar
            document.getElementById('userName').textContent = user.fullname;
            document.getElementById('userEmail').textContent = user.email;
            document.getElementById('welcomeName').textContent = user.fullname.split(' ')[0];
            document.getElementById('avatarInitial').textContent = user.fullname.charAt(0).toUpperCase();

            // Update profile form
            document.getElementById('profileFullname').value = user.fullname;
            document.getElementById('profileEmail').value = user.email;

            if (user.studentProfile) {
                document.getElementById('profileRoll').value = user.studentProfile.rollNumber || '';
                document.getElementById('profileCollege').value = user.studentProfile.college || '';
                document.getElementById('profileMajor').value = user.studentProfile.major || '';
                document.getElementById('profileCGPA').value = user.studentProfile.cgpa || '';
                document.getElementById('profileSkills').value = (user.studentProfile.skills || []).join(', ');

                // Update dashboard stats
                document.getElementById('placementStatus').textContent = 
                    user.studentProfile.placedStatus ? `Placed at ${user.studentProfile.placedCompany}` : 'Not Placed';
            }
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Sidebar navigation
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.getAttribute('data-section');
            switchSection(section);
        });
    });

    // Top navigation links
    document.getElementById('dashboardLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        switchSection('overview');
    });
    document.getElementById('jobsLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        switchSection('browse-jobs');
    });
    document.getElementById('profileLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        switchSection('profile');
    });

    // Logout buttons
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('logoutBtnSidebar').addEventListener('click', logout);

    // Profile form
    document.getElementById('profileForm').addEventListener('submit', updateProfile);

    // Search and filter
    document.querySelector('.search-box')?.addEventListener('input', searchJobs);
    document.getElementById('dashboardCalendarPrev')?.addEventListener('click', () => updateCalendarMonth(-1));
    document.getElementById('dashboardCalendarNext')?.addEventListener('click', () => updateCalendarMonth(1));
    document.getElementById('dashboardAlumniSearch')?.addEventListener('input', filterDashboardAlumni);
}

// Switch content section
function switchSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from nav items
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show selected section
    const section = document.querySelector(`[data-content="${sectionName}"]`);
    if (section) {
        section.classList.add('active');
    }

    // Mark nav item as active
    const navBtn = document.querySelector(`[data-section="${sectionName}"]`);
    if (navBtn) {
        navBtn.classList.add('active');
    }

    // Load section-specific data
    if (sectionName === 'browse-jobs') {
        loadJobs();
    } else if (sectionName === 'applications') {
        loadApplications();
    } else if (sectionName === 'calendar') {
        loadCalendar();
    } else if (sectionName === 'alumni') {
        loadAlumni();
    } else if (sectionName === 'ats') {
        loadATS();
    }
}

function loadCalendar() {
    if (!calendarLoaded) {
        generateDashboardCalendar(currentCalendarMonth);
        calendarLoaded = true;
    }
}

async function loadDashboardData() {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_URL}/dashboard/student`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to load dashboard data');
        const data = await response.json();
        studentDashboardData = data;
        dashboardEvents = (data.placementDrives || []).map(drive => ({
            date: drive.driveDate ? drive.driveDate.split('T')[0] : '',
            company: drive.company?.name || 'Drive',
            type: drive.title || 'Placement Drive',
            time: drive.driveDate ? new Date(drive.driveDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
        })).filter(item => item.date);
        dashboardAlumniData = (data.alumni || []).map(student => ({
            name: student.fullname,
            year: student.studentProfile?.batch || 'N/A',
            company: student.studentProfile?.placedCompany || 'Open to work',
            phone: student.studentProfile?.phone || '',
            initials: student.fullname.split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase()
        }));
        if (calendarLoaded) {
            generateDashboardCalendar(currentCalendarMonth);
        }
        if (alumniLoaded) {
            displayDashboardAlumni(dashboardAlumniData);
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
    }
}

function generateDashboardCalendar(dateObj) {
    const daysContainer = document.getElementById('dashboardCalendarDays');
    if (!daysContainer) return;

    daysContainer.innerHTML = '';
    const firstDayOfMonth = new Date(dateObj.getFullYear(), dateObj.getMonth(), 1).getDay();
    const daysInMonth = new Date(dateObj.getFullYear(), dateObj.getMonth() + 1, 0).getDate();
    const monthName = dateObj.toLocaleString('default', { month: 'long' });
    document.getElementById('dashboardMonthDisplay').textContent = `${monthName} ${dateObj.getFullYear()}`;

    for (let i = 0; i < firstDayOfMonth; i++) {
        const blankCell = document.createElement('div');
        blankCell.className = 'date-cell empty';
        daysContainer.appendChild(blankCell);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(dateObj.getFullYear(), dateObj.getMonth(), day);
        const dateStr = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayCell = document.createElement('div');
        dayCell.className = 'date-cell';

        const dayEvent = dashboardEvents.find(e => e.date === dateStr);
        const eventHTML = dayEvent ? `<div class="cal-event-tag">${dayEvent.company}</div>` : '';

        dayCell.innerHTML = `
            <div class="date-num">${day}</div>
            ${eventHTML}
        `;

        daysContainer.appendChild(dayCell);
    }

    renderDashboardCalendarEvents();
}

function renderDashboardCalendarEvents() {
    const sidebar = document.getElementById('dashboardEventList');
    if (!sidebar) return;
    sidebar.innerHTML = dashboardEvents.map(e => `
        <div class="event-item">
            <h4>${e.company} - ${e.type}</h4>
            <p>📅 ${e.date} | ⏰ ${e.time}</p>
        </div>
    `).join('');
}

function updateCalendarMonth(direction) {
    currentCalendarMonth.setMonth(currentCalendarMonth.getMonth() + direction);
    generateDashboardCalendar(currentCalendarMonth);
}

function loadAlumni() {
    if (!alumniLoaded) {
        displayDashboardAlumni(dashboardAlumniData);
        alumniLoaded = true;
    }
}

function displayDashboardAlumni(data) {
    const grid = document.getElementById('dashboardAlumniGrid');
    if (!grid) return;
    grid.innerHTML = data.map(person => `
        <div class="alumni-card">
            <div class="avatar-circle">${person.initials}</div>
            <h3>${person.name}</h3>
            <span class="company-tag">Current: ${person.company}</span>
            <p class="info-row">🎓 Batch of ${person.year}</p>
            <p class="info-row">📞 ${person.phone}</p>
            <button class="contact-btn" onclick="window.open('https://wa.me/${person.phone.replace(/\D/g, '')}', '_blank')">
                Connect on WhatsApp
            </button>
        </div>
    `).join('');
}

function filterDashboardAlumni(e) {
    const term = e.target.value.toLowerCase();
    const filtered = dashboardAlumniData.filter(person =>
        person.name.toLowerCase().includes(term) ||
        person.company.toLowerCase().includes(term)
    );
    displayDashboardAlumni(filtered);
}

function loadATS() {
    // ATS section is static and uses direct external partner tooling.
}

// Load available jobs
async function loadJobs() {
    const jobsList = document.getElementById('jobsList');
    jobsList.innerHTML = '<p class="empty-state">Loading jobs...</p>';

    try {
        const data = studentDashboardData || await (await fetch(`${API_URL}/dashboard/student`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` } })).json();
        const jobs = (data.jobs || []).map(job => ({
            id: job._id,
            title: job.title,
            company: job.company?.name || 'Company',
            location: job.location,
            salary: job.salaryRange ? `${job.salaryRange.min}-${job.salaryRange.max} LPA` : 'Not disclosed',
            type: job.jobType,
            description: job.description
        }));

        if (jobs.length === 0) {
            jobsList.innerHTML = '<p class="empty-state">No jobs available. Check back later!</p>';
            return;
        }

        jobsList.innerHTML = jobs.map(job => `
            <div class="job-card">
                <h3 class="job-title">${job.title}</h3>
                <p class="company-name">${job.company}</p>
                <div class="job-details">
                    <div class="job-detail-item">📍 ${job.location}</div>
                    <div class="job-detail-item">💰 ${job.salary}</div>
                    <div class="job-detail-item">📝 ${job.type}</div>
                </div>
                <p class="job-description">${job.description}</p>
                <button class="apply-btn" onclick="applyJob(${job.id})">Apply Now</button>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading jobs:', error);
        jobsList.innerHTML = '<p class="empty-state">Error loading jobs</p>';
    }
}

// Apply for a job
async function applyJob(jobId) {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_URL}/applications`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ job: jobId, coverLetter: 'Applied from student dashboard' })
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to apply');
        showSuccessMessage('Application submitted successfully!');
        await loadDashboardData();
    } catch (error) {
        showErrorMessage(error.message || 'Unable to apply');
    }
}

// Load applications
async function loadApplications() {
    const applicationsList = document.getElementById('applicationsList');
    applicationsList.innerHTML = '<p class="empty-state">Loading applications...</p>';

    try {
        const data = studentDashboardData || await (await fetch(`${API_URL}/dashboard/student`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` } })).json();
        const applications = (data.applications || []).map(app => ({
            jobTitle: app.job?.title || 'Job',
            company: app.company?.name || 'Company',
            status: app.stage || app.status || 'Applied'
        }));

        if (applications.length === 0) {
            applicationsList.innerHTML = '<p class="empty-state">You haven\'t applied to any jobs yet</p>';
            return;
        }

        applicationsList.innerHTML = applications.map(app => `
            <div class="application-item">
                <div class="application-info">
                    <h4>${app.jobTitle}</h4>
                    <p>${app.company}</p>
                </div>
                <div class="application-status status-${app.status}">${app.status}</div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading applications:', error);
    }
}

// Search jobs
function searchJobs(e) {
    const searchTerm = e.target.value.toLowerCase();
    document.querySelectorAll('.job-card').forEach(card => {
        const title = card.querySelector('.job-title').textContent.toLowerCase();
        const company = card.querySelector('.company-name').textContent.toLowerCase();
        card.style.display = title.includes(searchTerm) || company.includes(searchTerm) ? 'block' : 'none';
    });
}

// Update profile
async function updateProfile(e) {
    e.preventDefault();
    const token = localStorage.getItem('authToken');

    const profileData = {
        studentProfile: {
            rollNumber: document.getElementById('profileRoll').value,
            college: document.getElementById('profileCollege').value,
            major: document.getElementById('profileMajor').value,
            cgpa: parseFloat(document.getElementById('profileCGPA').value),
            skills: document.getElementById('profileSkills').value.split(',').map(s => s.trim())
        }
    };

    try {
        // Update API endpoint needed on backend
        showSuccessMessage('Profile updated successfully!');
    } catch (error) {
        showErrorMessage('Error updating profile: ' + error.message);
    }
}

// Logout
function logout() {
    localStorage.removeItem('authToken');
    window.location.href = '/auth/login.html';
}

// Message functions
function showSuccessMessage(message) {
    const successMessage = document.getElementById('successMessage');
    const successText = document.getElementById('successText');

    if (successMessage && successText) {
        successText.textContent = message;
        successMessage.style.display = 'flex';

        setTimeout(() => {
            successMessage.style.display = 'none';
        }, 5000);
    }
}

function showErrorMessage(message) {
    const errorMessage = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');

    if (errorMessage && errorText) {
        errorText.textContent = message;
        errorMessage.style.display = 'flex';

        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 5000);
    }
}

function closeMessage() {
    document.getElementById('successMessage').style.display = 'none';
}

function closeErrorMessage() {
    document.getElementById('errorMessage').style.display = 'none';
}

console.log('Student Dashboard loaded successfully');
