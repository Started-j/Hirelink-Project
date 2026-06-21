const events = [
    { date: '2026-02-28', company: 'SAP Labs', type: 'Technical Interview', time: '11:00 AM' },
    { date: '2026-02-15', company: 'Google', type: 'Coding Test', time: '04:00 PM' }
];

function generateCalendar() {
    const daysContainer = document.getElementById('calendarDays');
    const totalDays = 28; // Feb 2026
    
    for (let i = 1; i <= totalDays; i++) {
        const dateStr = `2026-02-${i < 10 ? '0' + i : i}`;
        const dayCell = document.createElement('div');
        dayCell.className = 'date-cell';
        
        let eventHTML = '';
        const dayEvent = events.find(e => e.date === dateStr);
        if (dayEvent) {
            eventHTML = `<div class="cal-event-tag">${dayEvent.company}</div>`;
        }

        dayCell.innerHTML = `
            <div class="date-num">${i}</div>
            ${eventHTML}
        `;
        daysContainer.appendChild(dayCell);
    }

    renderSidebar();
}

function renderSidebar() {
    const sidebar = document.getElementById('eventList');
    sidebar.innerHTML = events.map(e => `
        <div class="event-item">
            <h4>${e.company} - ${e.type}</h4>
            <p>📅 ${e.date} | ⏰ ${e.time}</p>
        </div>
    `).join('');
}

window.onload = generateCalendar;