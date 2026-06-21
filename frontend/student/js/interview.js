let interviews = [];

async function init() {
    const listContainer = document.getElementById('interviewList');
    if (!listContainer) return;

    const token = localStorage.getItem('authToken');
    const response = await fetch('/api/dashboard/student', {
        headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    interviews = (data.interviews || []).map(item => ({
        id: item._id,
        company: item.application?.company?.name || 'Company',
        role: item.application?.job?.title || 'Interview',
        date: new Date(item.scheduledAt).toLocaleDateString(),
        time: new Date(item.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        interviewer: item.interviewer?.fullname || 'Recruiter',
        status: item.status,
        currentRound: 1,
        rounds: ['Screening', 'Technical', 'HR'],
        prep: ['Review your resume', 'Prepare for the round']
    }));

    interviews.forEach(int => {
        const card = document.createElement('div');
        card.className = 'int-card';
        card.onclick = () => showInterview(int.id, card);
        card.innerHTML = `
            <h4>${int.company}</h4>
            <p>${int.role}</p>
            <p><strong>${int.date} | ${int.time}</strong></p>
        `;
        listContainer.appendChild(card);
    });
}

function showInterview(id, cardElement) {
    document.querySelectorAll('.int-card').forEach(c => c.classList.remove('active'));
    cardElement.classList.add('active');
    document.getElementById('placeholder').style.display = 'none';
    document.getElementById('contentArea').style.display = 'block';

    const data = interviews.find(i => i.id === id);
    if (!data) return;

    document.getElementById('compName').innerText = data.company;
    document.getElementById('roleName').innerText = data.role;
    document.getElementById('meetDate').innerText = data.date;
    document.getElementById('meetTime').innerText = data.time;
    document.getElementById('interviewer').innerText = data.interviewer;
    document.getElementById('statusTag').innerText = data.status;

    const roadmap = document.getElementById('roadmapSteps');
    roadmap.innerHTML = data.rounds.map((round, idx) => {
        let statusClass = "";
        if (idx + 1 < data.currentRound) statusClass = "completed";
        if (idx + 1 === data.currentRound) statusClass = "current";
        return `
            <div class="step ${statusClass}">
                <div class="step-circle">${idx + 1}</div>
                <div class="step-label">${round}</div>
            </div>
        `;
    }).join('');

    const prepList = document.getElementById('prepList');
    prepList.innerHTML = data.prep.map(item => `<li>✅ ${item}</li>`).join('');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
