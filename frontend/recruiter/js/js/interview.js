(function() {
    if (window.emailjs) emailjs.init("YOUR_PUBLIC_KEY");
})();

const addBtn = document.getElementById('addInterviewBtn');
const modal = document.getElementById('scheduleModal');
const closeModal = document.getElementById('closeModal');
const interviewForm = document.getElementById('interviewForm');
const interviewList = document.getElementById('interviewList');
const modeSelect = document.getElementById('interviewMode');
const venueInput = document.getElementById('venue');
const meetingBox = document.getElementById('meetingBox');
const meetingLinkInput = document.getElementById('meetingLink');

let interviews = [];
const token = localStorage.getItem('authToken');

async function loadInterviews() {
    const response = await fetch('/api/interviews', { headers: { Authorization: `Bearer ${token}` } });
    const data = await response.json();
    interviews = data.interviews || [];
    interviewList.innerHTML = '';
    interviews.forEach(item => renderInterviewCard(item, false));
}

modeSelect.addEventListener('change', (e) => {
    if (e.target.value === 'offline') {
        venueInput.classList.remove('hidden');
        venueInput.required = true;
        meetingBox.classList.add('hidden');
    } else {
        venueInput.classList.add('hidden');
        venueInput.required = false;
        meetingBox.classList.remove('hidden');
    }
});

function generateLink() {
    return `https://meet.google.com/${Math.random().toString(36).substring(2,5)}-${Math.random().toString(36).substring(5,9)}-${Math.random().toString(36).substring(9,12)}`;
}

addBtn.addEventListener('click', () => {
    meetingLinkInput.value = generateLink();
    modal.classList.replace('hidden', 'flex');
});

const hideModal = () => {
    modal.classList.replace('flex', 'hidden');
    interviewForm.reset();
    venueInput.classList.add('hidden');
    meetingBox.classList.remove('hidden');
};

closeModal.addEventListener('click', hideModal);

interviewForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const submitBtn = document.getElementById('submitBtn');

    const data = {
        application: document.getElementById('applicationId')?.value || '',
        scheduledAt: `${document.getElementById('interviewDate').value}T${document.getElementById('interviewTime').value}`,
        mode: modeSelect.value,
        location: modeSelect.value === 'offline' ? venueInput.value : 'Online Video Call',
        interviewer: document.getElementById('interviewerId')?.value || ''
    };

    submitBtn.innerText = 'Processing...';
    submitBtn.disabled = true;

    try {
        await fetch('/api/interviews', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        await loadInterviews();
        hideModal();
    } catch (err) {
        alert('Error creating interview: ' + err.message);
    } finally {
        submitBtn.innerText = 'Send Invite';
        submitBtn.disabled = false;
    }
});

function renderInterviewCard(data, animate) {
    const card = document.createElement('div');
    card.setAttribute('data-id', data._id);
    card.className = `bg-white rounded-2xl p-6 shadow-xl border border-slate-100 transition hover:scale-[1.02] ${animate ? 'animate-fade-in' : ''}`;
    
    const isOffline = data.mode === 'offline';
    const badgeClass = isOffline ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700';

    card.innerHTML = `
        <div class="flex justify-between items-start mb-4">
            <h4 class="font-bold text-xl text-slate-800">${data.candidate?.fullname || 'Candidate'}</h4>
            <span class="${badgeClass} text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider">
                ${data.mode}
            </span>
        </div>
        <p class="text-blue-600 text-sm font-bold mb-3">${data.application?.job?.title || 'Interview'}</p>
        
        <div class="bg-slate-50 p-3 rounded-lg text-xs space-y-2 mb-4">
            <div class="flex justify-between">
                <span class="text-slate-400">Location:</span>
                <span class="font-bold text-slate-700">${data.location || 'Online'}</span>
            </div>
            <div class="flex justify-between">
                <span class="text-slate-400">Schedule:</span>
                <span class="font-bold text-slate-700">${new Date(data.scheduledAt).toLocaleString()}</span>
            </div>
        </div>

        <div class="flex flex-col gap-2">
            ${!isOffline ? 
                `<a href="https://meet.google.com" target="_blank" class="text-center bg-blue-600 text-white py-2.5 rounded-xl text-xs font-bold">Join Meeting</a>` : 
                `<span class="text-center bg-slate-100 text-slate-500 py-2.5 rounded-xl text-xs font-bold">Offline Drive</span>`
            }
            <button onclick="deleteCard('${data._id}')" class="text-[10px] font-bold text-red-400 uppercase tracking-widest hover:text-red-600 transition">Remove Record</button>
        </div>
    `;
    interviewList.prepend(card);
}

window.deleteCard = async (id) => {
    if(confirm('Delete this schedule?')) {
        await fetch(`/api/interviews/${id}`, {
            method: 'DELETE',
            headers: { Authorization: `Bearer ${token}` }
        });
        await loadInterviews();
    }
};

document.addEventListener('DOMContentLoaded', loadInterviews);