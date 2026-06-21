// js/dashboard-recruiter.js

const API_URL = '/api';
let currentUser = null;

let recruiterDashboardData = null;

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

        // Check if user is recruiter
        if (currentUser.userType !== 'recruiter') {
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
            document.getElementById('companyName').textContent = user.recruiterProfile?.company || 'Company';
            document.getElementById('recruiterPosition').textContent = user.recruiterProfile?.position || 'Recruiter';
            document.getElementById('companyInitial').textContent = 
                (user.recruiterProfile?.company?.charAt(0) || 'C').toUpperCase();

            // Update company form
            document.getElementById('companyNameInput').value = user.recruiterProfile?.company || '';
            document.getElementById('recruiterName').value = user.fullname || '';
            document.getElementById('recruiterPositionInput').value = user.recruiterProfile?.position || '';
            document.getElementById('companyEmail').value = user.recruiterProfile?.companyEmail || '';
            document.getElementById('companyWebsite').value = user.recruiterProfile?.companyWebsite || '';
            document.getElementById('companyPhone').value = user.recruiterProfile?.companyPhone || '';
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
        switchSection('job-postings');
    });
    document.getElementById('applicantsLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        switchSection('applicants');
    });

    // Logout buttons
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('logoutBtnSidebar').addEventListener('click', logout);

    // Job form
    document.getElementById('jobForm').addEventListener('submit', postJob);

    // Company form
    document.getElementById('companyForm').addEventListener('submit', updateCompanyProfile);

    // Recruiter tabs
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.getAttribute('data-tab');
            switchRecruiterTab(tab);
        });
    });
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
    if (sectionName === 'job-postings') {
        loadJobPostings();
    } else if (sectionName === 'applicants') {
        loadApplicants();
    }
}

// Post a new job
async function postJob(e) {
    e.preventDefault();
    const token = localStorage.getItem('authToken');

    const formData = new FormData(e.target);
    const jobData = Object.fromEntries(formData);

    try {
        const response = await fetch(`${API_URL}/jobs`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(jobData)
        });

        if (response.ok) {
            showSuccessMessage('Job posted successfully!');
            e.target.reset();
            setTimeout(() => switchSection('job-postings'), 1500);
        } else {
            showErrorMessage('Error posting job');
        }
    } catch (error) {
        showErrorMessage('Error: ' + error.message);
    }
}

async function loadDashboardData() {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_URL}/dashboard/recruiter`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to load recruiter dashboard');
        recruiterDashboardData = await response.json();
        if (document.querySelector('.content-section.active[data-content="job-postings"]')) {
            await loadJobPostings();
        }
        if (document.querySelector('.content-section.active[data-content="applicants"]')) {
            await loadApplicants();
        }
    } catch (error) {
        console.error('Error loading recruiter dashboard:', error);
    }
}

// Load job postings
async function loadJobPostings() {
    const jobsList = document.getElementById('jobsList');
    jobsList.innerHTML = '<p class="empty-state">Loading job postings...</p>';

    try {
        const data = recruiterDashboardData || await (await fetch(`${API_URL}/dashboard/recruiter`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` } })).json();
        const jobs = (data.jobs || []).map(job => ({
            id: job._id,
            title: job.title,
            type: job.jobType,
            salary: job.salaryRange ? `${job.salaryRange.min}-${job.salaryRange.max} LPA` : 'Not disclosed',
            applicants: job.applications?.length || 0
        }));

        if (jobs.length === 0) {
            jobsList.innerHTML = '<p class="empty-state">No job postings yet. <a href="#" onclick="switchSection(\'post-job\')">Post a job</a></p>';
            return;
        }

        jobsList.innerHTML = jobs.map(job => `
            <div class="job-posting">
                <div class="job-posting-info">
                    <h4>${job.title}</h4>
                    <p>${job.type} - ${job.salary}</p>
                    <p>👥 ${job.applicants} applicants</p>
                </div>
                <div class="job-posting-actions">
                    <button class="view-btn">View Applicants</button>
                    <button class="edit-btn">Edit</button>
                    <button class="delete-btn">Delete</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading job postings:', error);
    }
}

// Load applicants
async function loadApplicants() {
    const applicantsList = document.getElementById('applicantsList');
    applicantsList.innerHTML = '<p class="empty-state">Loading applicants...</p>';

    try {
        const data = recruiterDashboardData || await (await fetch(`${API_URL}/dashboard/recruiter`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` } })).json();
        const applicants = (data.applications || []).map(app => ({
            id: app._id,
            name: app.applicant?.fullname || 'Applicant',
            email: app.applicant?.email || '',
            phone: app.applicant?.phone || '',
            jobTitle: app.job?.title || 'Job',
            status: app.stage || app.status || 'Applied'
        }));

        if (applicants.length === 0) {
            applicantsList.innerHTML = '<p class="empty-state">No applicants yet</p>';
            return;
        }

        applicantsList.innerHTML = applicants.map(app => `
            <div class="applicant-card">
                <div class="applicant-info">
                    <h5 class="applicant-name">${app.name}</h5>
                    <div class="applicant-details">
                        <span>📧 ${app.email}</span>
                        <span>📱 ${app.phone}</span>
                        <span>For: ${app.jobTitle}</span>
                    </div>
                </div>
                <div class="applicant-actions">
                    <button class="shortlist-btn">Shortlist</button>
                    <button class="schedule-btn">Schedule</button>
                    <button class="reject-btn">Reject</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading applicants:', error);
    }
}

// Switch recruiter tab
function switchRecruiterTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');
    // Load filtered data based on tab
}

// Update company profile
async function updateCompanyProfile(e) {
    e.preventDefault();
    const token = localStorage.getItem('authToken');

    const formData = new FormData(e.target);
    const profileData = Object.fromEntries(formData);

    try {
        // Update API endpoint needed on backend
        showSuccessMessage('Company profile updated successfully!');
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

console.log('Recruiter Dashboard loaded successfully');
