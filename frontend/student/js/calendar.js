const REMINDERS_KEY = 'calendarReminders';
let reminders = loadReminders();
let events = [];

function loadReminders() {
    try {
        const raw = localStorage.getItem(REMINDERS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) {
        return [];
    }
}

function saveReminders() {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(reminders));
}

function schedulePendingReminders() {
    // Schedule only reminders that are in the future
    const now = Date.now();
    reminders.forEach(r => {
        if (r.timestamp > now && !r._scheduled) {
            const delay = r.timestamp - now;
            r._scheduled = true;
            setTimeout(() => {
                showReminderNotification(r);
            }, delay);
        }
    });
}

function showReminderNotification(reminder) {
    const title = reminder.title || 'Drive Reminder';
    const body = `${reminder.company} — ${reminder.type} at ${reminder.time} on ${reminder.date}`;
    if (window.Notification && Notification.permission === 'granted') {
        new Notification(title, { body });
    } else if (window.Notification && Notification.permission !== 'denied') {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') new Notification(title, { body });
            else alert(`${title}\n${body}`);
        });
    } else {
        alert(`${title}\n${body}`);
    }
}

async function fetchDrives() {
    try {
        const token = localStorage.getItem('authToken');
        const res = await fetch('/api/dashboard/student', {
            headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) throw new Error('Unable to fetch drives');
        const data = await res.json();
        events = (data.placementDrives || []).map(drive => ({
            id: drive._id,
            date: drive.driveDate ? drive.driveDate.split('T')[0] : '',
            company: drive.company?.name || 'Drive',
            type: drive.title || 'Placement Drive',
            time: drive.driveDate ? new Date(drive.driveDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''
        })).filter(item => item.date);
        return events;
    } catch (e) {
        return events;
    }
}

function clearContainer(node) { while (node.firstChild) node.removeChild(node.firstChild); }

async function generateCalendar() {
    const daysContainer = document.getElementById('calendarDays');
    clearContainer(daysContainer);

    // For simplicity, render February 2026 as in original. Could be made dynamic.
    const year = 2026, month = 1; // 0-based month index: 1 -> February
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const driveEvents = await fetchDrives();

    // add blank cells for first week
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement('div');
        empty.className = 'date-cell empty';
        daysContainer.appendChild(empty);
    }

    for (let i = 1; i <= totalDays; i++) {
        const dateStr = `${year}-${(month+1)<10? '0'+(month+1):(month+1)}-${i < 10 ? '0' + i : i}`;
        const dayCell = document.createElement('div');
        dayCell.className = 'date-cell';
        dayCell.dataset.date = dateStr;

        let eventHTML = '';
        const dayEvent = driveEvents.find(e => e.date === dateStr);
        if (dayEvent) {
            eventHTML = `<div class="cal-event-tag" data-event-id="${dayEvent.id}">${dayEvent.company}</div>`;
        }

        // Reminder badge if any reminders for this date
        const hasRems = reminders.some(r => r.date === dateStr);
        const remBadge = hasRems ? `<div class="rem-badge">🔔</div>` : '';

        dayCell.innerHTML = `
            <div class="date-num">${i}</div>
            ${eventHTML}
            ${remBadge}
        `;

        // click event to show quick actions
        dayCell.addEventListener('click', (ev) => {
            const targetEvent = driveEvents.find(e => e.date === dateStr);
            if (targetEvent) openReminderDialog(targetEvent);
        });

        daysContainer.appendChild(dayCell);
    }

    renderSidebar(driveEvents);
    schedulePendingReminders();
}

function renderSidebar(driveEvents) {
    const sidebar = document.getElementById('eventList');
    clearContainer(sidebar);
    driveEvents.forEach(e => {
        const div = document.createElement('div');
        div.className = 'event-item';
        div.innerHTML = `
            <h4>${e.company} - ${e.type}</h4>
            <p>📅 ${e.date} | ⏰ ${e.time}</p>
        `;

        const btn = document.createElement('button');
        btn.textContent = 'Set Reminder';
        btn.className = 'set-rem-btn';
        btn.addEventListener('click', () => openReminderDialog(e));
        div.appendChild(btn);

        // show existing reminders for this event
        const rems = reminders.filter(r => r.date === e.date && r.eventId === e.id);
        if (rems.length) {
            const list = document.createElement('ul');
            list.className = 'rem-list';
            rems.forEach(r => {
                const li = document.createElement('li');
                li.textContent = `Reminder: ${new Date(r.timestamp).toLocaleString()} (in ${msToHuman(r.timestamp - Date.now())})`;
                list.appendChild(li);
            });
            div.appendChild(list);
        }

        sidebar.appendChild(div);
    });
}

function msToHuman(ms) {
    if (ms <= 0) return 'now';
    const mins = Math.round(ms / 60000);
    if (mins < 60) return `${mins}m`;
    const hours = Math.round(mins / 60);
    if (hours < 24) return `${hours}h`;
    return `${Math.round(hours/24)}d`;
}

function openReminderDialog(eventObj) {
    openReminderModal(eventObj);
}

// Modal-driven reminder creation
function openReminderModal(eventObj) {
    const modal = document.getElementById('reminderModal');
    const info = document.getElementById('modalEventInfo');
    const offsetInput = document.getElementById('modalOffset');
    const dtInput = document.getElementById('modalDatetime');
    const title = document.getElementById('modalTitle');
    title.textContent = `Set Reminder — ${eventObj.company}`;
    info.textContent = `${eventObj.company} • ${eventObj.type} • ${eventObj.date} ${eventObj.time}`;
    offsetInput.value = 30;
    dtInput.value = '';
    modal.className = 'modal-visible';

    const save = document.getElementById('modalSave');
    const cancel = document.getElementById('modalCancel');

    function cleanup() {
        modal.className = 'modal-hidden';
        save.removeEventListener('click', onSave);
        cancel.removeEventListener('click', onCancel);
    }

    function onSave() {
        const datetime = dtInput.value;
        if (datetime) {
            const ts = Date.parse(datetime);
            if (isNaN(ts)) { alert('Invalid datetime'); return; }
            const rem = buildReminder(eventObj, ts);
            reminders.push(rem); saveReminders(); cleanup(); generateCalendar(); alert('Reminder saved');
            return;
        }
        const mins = parseInt(offsetInput.value, 10);
        if (isNaN(mins) || mins <= 0) { alert('Enter a valid minutes offset'); return; }
        const eventDT = parseEventDateTime(eventObj.date, eventObj.time);
        if (!eventDT) { alert('Unable to parse event datetime'); return; }
        const ts = eventDT.getTime() - mins * 60000;
        const rem = buildReminder(eventObj, ts);
        reminders.push(rem); saveReminders(); cleanup(); generateCalendar(); alert('Reminder saved');
    }

    function onCancel() { cleanup(); }

    save.addEventListener('click', onSave);
    cancel.addEventListener('click', onCancel);
}

function buildReminder(eventObj, timestamp) {
    return {
        id: `r_${Date.now()}`,
        eventId: eventObj.id,
        date: eventObj.date,
        company: eventObj.company,
        type: eventObj.type,
        time: eventObj.time,
        timestamp,
        title: `Reminder: ${eventObj.company}`
    };
}

function parseEventDateTime(dateStr, timeStr) {
    // expects dateStr 'YYYY-MM-DD' and timeStr like '11:00 AM' or '16:00'
    try {
        // convert '11:00 AM' to 24h
        const dt = new Date(dateStr + 'T00:00');
        const timeMatch = timeStr.match(/(\d{1,2}:\d{2})\s*(AM|PM)?/i);
        if (!timeMatch) return dt;
        let [_, hm, ampm] = timeMatch;
        let [hh, mm] = hm.split(':').map(Number);
        if (ampm) {
            ampm = ampm.toUpperCase();
            if (ampm === 'PM' && hh < 12) hh += 12;
            if (ampm === 'AM' && hh === 12) hh = 0;
        }
        dt.setHours(hh, mm, 0, 0);
        return dt;
    } catch (e) { return null; }
}

// Initialize
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', generateCalendar);
} else {
    generateCalendar();
}
