function showSection(event, sectionId) {
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(sec => sec.classList.remove('active'));

    const menuItems = document.querySelectorAll('.menu-item');
    menuItems.forEach(item => item.classList.remove('active'));

    const activeSection = document.getElementById(sectionId);
    if (activeSection) {
        activeSection.classList.add('active');
    }

    event.currentTarget.classList.add('active');
}

const imageInput = document.getElementById('imageInput');
const profileDisplay = document.getElementById('profileDisplay');
const plusIcon = document.getElementById('plusIcon');

if (imageInput) {
    imageInput.addEventListener('change', function() {
        const file = this.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                profileDisplay.src = e.target.result;
                profileDisplay.style.display = 'block';
                plusIcon.style.display = 'none';
            }
            reader.readAsDataURL(file);
        }
    });
}
