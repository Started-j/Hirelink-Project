const alumniData = [
    { name: "Saurabh Bhosale", year: "2023", company: "Microsoft", phone: "+91 98765 43210", initials: "AM" },
    { name: "Tanmay Dahivalikar", year: "2022", company: "Google", phone: "+91 99887 76655", initials: "SR" },
    { name: "Bhageshree Giri", year: "2024", company: "TCS", phone: "+91 91234 56789", initials: "RD" },
    { name: "Omkar Ingale", year: "2021", company: "Amazon", phone: "+91 90000 11111", initials: "PS" },
    { name: "Vikram Singh", year: "2023", company: "SAP Labs", phone: "+91 88888 99999", initials: "VS" }
];

function displayAlumni(data) {
    const grid = document.getElementById('alumniGrid');
    grid.innerHTML = data.map(person => `
        <div class="alumni-card">
            <div class="avatar-circle">${person.initials}</div>
            <h3>${person.name}</h3>
            <span class="company-tag">Current: ${person.company}</span>
            <p class="info-row">🎓 Batch of ${person.year}</p>
            <p class="info-row">📞 ${person.phone}</p>
            <button class="contact-btn" onclick="window.open('https://wa.me/${person.phone.replace(/\s/g, '')}')">
                Connect on WhatsApp
            </button>
        </div>
    `).join('');
}

function filterAlumni() {
    const term = document.getElementById('alumniSearch').value.toLowerCase();
    const filtered = alumniData.filter(person => 
        person.name.toLowerCase().includes(term) || 
        person.company.toLowerCase().includes(term)
    );
    displayAlumni(filtered);
}

// Initial Load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => displayAlumni(alumniData));
} else {
    displayAlumni(alumniData);
}
