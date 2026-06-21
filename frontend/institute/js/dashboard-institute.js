// js/dashboard-institute.js

const API_URL = '/api';
let currentUser = null;

// Initialize dashboard
document.addEventListener('DOMContentLoaded', async () => {
    await checkAuthentication();
    setupEventListeners();
    loadUserProfile();
    loadDashboardStats();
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

        // Check if user is institute admin
        if (currentUser.userType !== 'institute') {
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

            // Update sidebar
            document.getElementById('instituteName').textContent = user.instituteProfile?.instituteName || 'Institute';
            document.getElementById('adminDesignation').textContent = user.instituteProfile?.designation || 'Admin';
            document.getElementById('instituteInitial').textContent = 
                (user.instituteProfile?.instituteName?.charAt(0) || 'I').toUpperCase();

            // Update settings form
            document.getElementById('instituteNameInput').value = user.instituteProfile?.instituteName || '';
            document.getElementById('designationInput').value = user.instituteProfile?.designation || '';
            document.getElementById('departmentInput').value = user.instituteProfile?.department || '';
        }
    } catch (error) {
        console.error('Error loading profile:', error);
    }
}

let instituteDashboardData = null;

// Load dashboard statistics
async function loadDashboardStats() {
    const token = localStorage.getItem('authToken');
    try {
        const response = await fetch(`${API_URL}/dashboard/institute`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!response.ok) throw new Error('Failed to load institute stats');
        instituteDashboardData = await response.json();
        const stats = instituteDashboardData.stats || {};

        document.getElementById('totalStudents').textContent = stats.totalStudents ?? 0;
        document.getElementById('placedStudents').textContent = stats.placedStudents ?? 0;
        document.getElementById('placementRate').textContent = `${stats.placementRate ?? 0}%`;
        document.getElementById('registeredRecruiters').textContent = stats.registeredRecruiters ?? 0;
        document.getElementById('pendingVerifications').textContent = stats.pendingVerifications ?? 0;
        document.getElementById('ongoingDrives').textContent = stats.ongoingDrives ?? 0;
        document.getElementById('completedDrives').textContent = stats.completedDrives ?? 0;
    } catch (error) {
        console.error('Error loading stats:', error);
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
    document.getElementById('studentsLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        switchSection('students');
    });
    document.getElementById('recruitersLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        switchSection('recruiters');
    });

    // Logout buttons
    document.getElementById('logoutBtn').addEventListener('click', logout);
    document.getElementById('logoutBtnSidebar').addEventListener('click', logout);

    // Institute settings form
    document.getElementById('instituteSettingsForm').addEventListener('submit', updateSettings);

    // Search functionality
    document.querySelector('.search-box')?.addEventListener('input', searchStudents);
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
    if (sectionName === 'students') {
        loadStudents();
    } else if (sectionName === 'recruiters') {
        loadRecruiters();
    } else if (sectionName === 'drives') {
        loadDrives();
    }
}

// Load students
async function loadStudents() {
    const table = document.getElementById('studentsTable');
    table.innerHTML = '<tr><td colspan="5">Loading students...</td></tr>';

    try {
        const data = instituteDashboardData || await (await fetch(`${API_URL}/dashboard/institute`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` } })).json();
        const students = (data.students || []).map(student => ({
            id: student._id,
            name: student.fullname,
            rollNumber: student.studentProfile?.rollNumber || 'N/A',
            email: student.email,
            status: student.studentProfile?.placedStatus ? 'Placed' : 'Active'
        }));

        if (students.length === 0) {
            table.innerHTML = '<tr><td colspan="5" class="empty-state">No students found</td></tr>';
            return;
        }

        table.innerHTML = students.map(student => `
            <tr>
                <td>${student.name}</td>
                <td>${student.rollNumber}</td>
                <td>${student.email}</td>
                <td><span class="badge badge-active">${student.status}</span></td>
                <td>
                    <button class="view-btn" onclick="viewStudentProfile(${student.id})">View</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading students:', error);
    }
}

// Load recruiters
async function loadRecruiters() {
    const table = document.getElementById('recruitersTable');
    table.innerHTML = '<tr><td colspan="5">Loading recruiters...</td></tr>';

    try {
        const data = instituteDashboardData || await (await fetch(`${API_URL}/dashboard/institute`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` } })).json();
        const recruiters = (data.recruiters || []).map(recruiter => ({
            id: recruiter._id,
            company: recruiter.recruiterProfile?.company || 'Company',
            recruiterName: recruiter.fullname,
            email: recruiter.email,
            status: recruiter.recruiterProfile?.approvedStatus ? 'Approved' : 'Pending'
        }));

        if (recruiters.length === 0) {
            table.innerHTML = '<tr><td colspan="5" class="empty-state">No recruiters found</td></tr>';
            return;
        }

        table.innerHTML = recruiters.map(recruiter => `
            <tr>
                <td>${recruiter.company}</td>
                <td>${recruiter.recruiterName}</td>
                <td>${recruiter.email}</td>
                <td><span class="badge badge-pending">${recruiter.status}</span></td>
                <td>
                    <button onclick="approveRecruiter(${recruiter.id})">Approve</button>
                    <button onclick="rejectRecruiter(${recruiter.id})">Reject</button>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading recruiters:', error);
    }
}

// Load placement drives
async function loadDrives() {
    const drivesList = document.getElementById('drivesList');
    drivesList.innerHTML = '<p class="empty-state">Loading drives...</p>';

    try {
        const data = instituteDashboardData || await (await fetch(`${API_URL}/dashboard/institute`, { headers: { 'Authorization': `Bearer ${localStorage.getItem('authToken')}` } })).json();
        const drives = (data.placementDrives || []).map(drive => ({
            id: drive._id,
            title: drive.title,
            company: drive.company?.name || 'Company',
            date: drive.driveDate,
            status: drive.status,
            roles: drive.description || 'Placement Drive'
        }));

        if (drives.length === 0) {
            drivesList.innerHTML = '<p class="empty-state">No drives scheduled yet. <button class="btn" onclick="openDriveForm()">Schedule New Drive</button></p>';
            return;
        }

        drivesList.innerHTML = drives.map(drive => `
            <div class="drive-card">
                <span class="drive-date">${new Date(drive.date).toLocaleDateString()}</span>
                <h3 class="drive-title">${drive.title}</h3>
                <p class="drive-company">${drive.company}</p>
                <div class="drive-info">
                    <span>📋 ${drive.roles}</span>
                </div>
                <span class="drive-status status-${drive.status}">${drive.status}</span>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading drives:', error);
    }
}

// Search students
function searchStudents(e) {
    const searchTerm = e.target.value.toLowerCase();
    document.querySelectorAll('#studentsTable tr').forEach(row => {
        const name = row.querySelector('td')?.textContent.toLowerCase() || '';
        row.style.display = name.includes(searchTerm) ? '' : 'none';
    });
}

// Update settings
async function updateSettings(e) {
    e.preventDefault();
    const token = localStorage.getItem('authToken');

    const formData = new FormData(e.target);
    const settings = Object.fromEntries(formData);

    try {
        // Update API endpoint needed on backend
        showSuccessMessage('Settings updated successfully!');
    } catch (error) {
        showErrorMessage('Error updating settings: ' + error.message);
    }
}

// Additional functions (stubs)
function viewStudentProfile(id) {
    alert('View student profile: ' + id);
}

function approveRecruiter(id) {
    showSuccessMessage('Recruiter approved');
}

function rejectRecruiter(id) {
    showErrorMessage('Recruiter rejected');
}

function openDriveForm() {
    switchSection('drives');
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

console.log('Institute Dashboard loaded successfully');
