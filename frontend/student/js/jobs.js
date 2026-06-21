let jobs = [];
let applications = [];
let selectedJobId = null;
let currentListView = 'all';

async function loadJobsFromApi() {
    const token = localStorage.getItem('authToken');
    const [dashboardResponse, applicationsResponse] = await Promise.all([
        fetch('/api/dashboard/student', {
            headers: { Authorization: `Bearer ${token}` }
        }),
        fetch('/api/applications', {
            headers: { Authorization: `Bearer ${token}` }
        })
    ]);
    const dashboardData = await dashboardResponse.json();
    const applicationsData = await applicationsResponse.json();
    applications = applicationsData.applications || [];
    jobs = (dashboardData.jobs || []).map(job => ({
        id: job._id,
        title: job.title,
        company: job.company?.name || 'Company',
        location: job.location,
        type: job.jobType,
        posted: new Date(job.createdAt).toLocaleDateString(),
        ctc: job.salaryRange ? `${job.salaryRange.min}-${job.salaryRange.max} LPA` : 'Not disclosed',
        category: job.skills?.join(', ') || 'General',
        description: job.description,
        workflow: job.requirements || ['Application Review'],
        criteria: job.requirements || ['Check job details'],
        applied: applications.some(app => app.job?._id === job._id || app.job === job._id)
    }));
    renderJobList();
}

function initJobPage() {
    loadJobsFromApi();
}

function renderJobList() {
    const container = document.getElementById('jobCardsContainer');
    if (!container) return;
    container.innerHTML = '';

    const filteredJobs = currentListView === 'all' ? jobs : jobs.filter(j => j.applied);
    filteredJobs.forEach(job => {
        const card = document.createElement('div');
        card.className = `job-card ${selectedJobId === job.id ? 'selected' : ''}`;
        card.onclick = () => selectJob(job.id);
        card.innerHTML = `
            <h4>${job.title}</h4>
            <p>${job.company} | ${job.location}</p>
            <p>${job.type}</p>
            <p class="time">${job.posted}</p>
        `;
        container.appendChild(card);
    });
}

function selectJob(id) {
    selectedJobId = id;
    const job = jobs.find(j => j.id === id);
    if (!job) return;
    const title = document.getElementById('viewTitle');
    const meta = document.getElementById('viewMeta');

    if (title) title.innerText = job.title;
    if (meta) meta.innerText = `${job.company} | ${job.location} | ${job.type}`;

    const banner = document.getElementById('statusBanner');
    if (banner) {
        const existingApplication = applications.find(app => app.job?._id === job.id || app.job === job.id);
        if (existingApplication) {
            banner.innerHTML = `✅ You already applied. Stage: <strong>${existingApplication.stage || existingApplication.status || 'Applied'}</strong>`;
            document.getElementById('applyFooter').style.display = 'none';
        } else {
            banner.innerHTML = "! Applications are currently open. Check eligibility before applying.";
            document.getElementById('applyFooter').style.display = 'block';
        }
    }

    const description = document.getElementById('jobDescText');
    if (description) description.innerText = job.description;

    const workflowList = document.getElementById('workflowList');
    if (workflowList) workflowList.innerHTML = job.workflow.map((step, index) => `<li><strong>Round ${index+1}:</strong> ${step}</li>`).join('');

    const criteriaList = document.getElementById('criteriaList');
    if (criteriaList) criteriaList.innerHTML = job.criteria.map(c => `<li>${c}</li>`).join('');

    renderJobList();
}

function switchList(view) {
    currentListView = view;
    document.querySelectorAll('.list-tab').forEach(t => t.classList.toggle('active'));
    renderJobList();
}

function switchDetailTab(event, tabId) {
    document.querySelectorAll('.det-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    event.currentTarget.classList.add('active');
    document.getElementById(tabId).classList.add('active');
}

async function applyToJob() {
    if (!selectedJobId) return;
    const token = localStorage.getItem('authToken');
    const response = await fetch('/api/applications', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ job: selectedJobId, coverLetter: 'Applied from student jobs page' })
    });
    const data = await response.json();
    if (response.ok) {
        alert('Application submitted successfully!');
        await loadJobsFromApi();
    } else {
        alert(data.message || 'Unable to submit application');
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initJobPage);
} else {
    initJobPage();
}
