document.addEventListener("DOMContentLoaded", async function() {
  const jobForm = document.getElementById("jobForm");
  const jobTableBody = document.querySelector("#jobTable tbody");

  const token = localStorage.getItem("authToken");
  let jobs = [];

  async function loadJobs() {
    const response = await fetch("/api/jobs", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await response.json();
    jobs = data.jobs || [];
    renderJobs();
  }

  function renderJobs() {
    jobTableBody.innerHTML = "";
    jobs.forEach((job) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${job.title}</td>
        <td>${job.location}</td>
        <td>₹${job.salaryRange ? `${job.salaryRange.min}-${job.salaryRange.max}` : 'N/A'}</td>
        <td>${(job.skills || []).join(', ')}</td>
        <td>${job.status}</td>
        <td>
          <button class="action-btn edit-btn" data-id="${job._id}">Edit</button>
          <button class="action-btn delete-btn" data-id="${job._id}">Delete</button>
        </td>
      `;
      jobTableBody.appendChild(row);
    });
  }

  await loadJobs();

  jobForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    const newJob = {
      title: document.getElementById("title").value,
      location: document.getElementById("location").value,
      description: document.getElementById("eligibility").value,
      jobType: 'full-time',
      skills: document.getElementById("skills").value.split(',').map(item => item.trim()).filter(Boolean),
      salaryRange: {
        min: Number(document.getElementById("salary").value) || 0,
        max: Number(document.getElementById("salary").value) || 0
      },
      // do not mark active immediately; admin approval required
      status: 'draft'
    };

    await fetch("/api/jobs", {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(newJob)
    });
    jobForm.reset();
    await loadJobs();
  });

  jobTableBody.addEventListener("click", async function(e) {
    if (e.target.classList.contains("delete-btn")) {
      await fetch(`/api/jobs/${e.target.dataset.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      await loadJobs();
    }
  });
});
