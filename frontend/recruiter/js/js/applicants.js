document.addEventListener("DOMContentLoaded", async () => {
  const applicantCards = document.getElementById("applicantCards");
  const shortlistedCards = document.getElementById("shortlistedCards");

  const filterName = document.getElementById("filterName");
  const filterSkill = document.getElementById("filterSkill");
  const filterStatus = document.getElementById("filterStatus");
  const applyFilter = document.getElementById("applyFilter");

  let applicants = [];
  const stageOptions = [
    'Applied',
    'Aptitude Cleared',
    'GD Cleared',
    'Technical Interview',
    'HR Interview',
    'Selected',
    'Rejected'
  ];

  const token = localStorage.getItem("authToken");
  const loadApplicants = async () => {
    const response = await fetch("/api/applications", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    applicants = (data.applications || []).map(app => ({
      _id: app._id,
      name: app.applicant?.fullname || 'Applicant',
      college: app.applicant?.studentProfile?.college || 'N/A',
      skills: (app.applicant?.studentProfile?.skills || []).join(', '),
      cgpa: app.applicant?.studentProfile?.cgpa || 'N/A',
      stage: app.stage || app.status || 'Applied',
      score: app.interviewScore || 0
    }));
    renderApplicants(applicants);
  };

  const updateStatus = async (id, stage) => {
    await fetch(`/api/applications/${id}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ stage })
    });
    await loadApplicants();
  };

  function renderApplicants(list) {
    applicantCards.innerHTML = "";
    shortlistedCards.innerHTML = "";

    list.forEach((a) => {
      const card = document.createElement("div");
      card.classList.add("applicant-card");

      card.innerHTML = `
        <div class="applicant-header">
          <h4>${a.name}</h4>
          <span class="status-label status-${(a.stage || '').replace(/\s+/g, "")}">${a.stage}</span>
        </div>
        <p><strong>College:</strong> ${a.college}</p>
        <p><strong>Skills:</strong> ${a.skills}</p>
        <p><strong>CGPA:</strong> ${a.cgpa}</p>
        <p class="score">ATS Resume Score: ${a.score}%</p>
        <div class="action-buttons">
          <label for="stage-${a._id}">Recruitment Stage</label>
          <select class="stage-select" data-id="${a._id}" id="stage-${a._id}">
            ${stageOptions.map(option => `<option value="${option}" ${option === a.stage ? 'selected' : ''}>${option}</option>`).join('')}
          </select>
        </div>
      `;

      applicantCards.appendChild(card);

      if (['Aptitude Cleared', 'GD Cleared', 'Technical Interview', 'HR Interview', 'Selected'].includes(a.stage)) {
        const shortCard = card.cloneNode(true);
        shortlistedCards.appendChild(shortCard);
      }
    });
  }

  await loadApplicants();

  applyFilter.addEventListener("click", () => {
    const name = filterName.value.toLowerCase();
    const skill = filterSkill.value.toLowerCase();
    const stage = filterStatus.value;

    const filtered = applicants.filter(a =>
      (a.name || '').toLowerCase().includes(name) &&
      (a.skills || '').toLowerCase().includes(skill) &&
      (stage === "" || (a.stage || '').toLowerCase() === stage.toLowerCase())
    );

    renderApplicants(filtered);
  });

  applicantCards.addEventListener("change", async (e) => {
    if (e.target.classList.contains("stage-select")) {
      const id = e.target.dataset.id;
      const stage = e.target.value;
      await updateStatus(id, stage);
    }
  });
});
