/* ============================================
   Authentication JavaScript
   Handles login, registration, and form validation
   ============================================ */

// Wait for DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🔍 DOM Loaded - Initializing auth...');
    
    // ========== REGISTRATION PAGE FUNCTIONALITY ==========
    
    // Get all type buttons and the register form
    const typeButtons = document.querySelectorAll('.type-btn');
    const registerForm = document.getElementById('registerForm');
    const studentFields = document.querySelector('.student-fields');
    const recruiterFields = document.querySelector('.recruiter-fields');
    const instituteFields = document.querySelector('.institute-fields');
    
    // Current selected user type
    let currentUserType = 'student';
    
    // Check for role parameter in URL
    const urlParams = new URLSearchParams(window.location.search);
    const roleFromURL = urlParams.get('role');
    if (roleFromURL && ['student', 'recruiter', 'institute'].includes(roleFromURL)) {
        currentUserType = roleFromURL;
    }
    
    // Also check sessionStorage for selectedRole
    const storedRole = sessionStorage.getItem('selectedRole');
    if (storedRole && ['student', 'recruiter', 'institute'].includes(storedRole)) {
        currentUserType = storedRole;
        sessionStorage.removeItem('selectedRole'); // Clear after use
    }
    
    console.log('✅ Form elements found:', { 
        typeButtons: typeButtons.length, 
        registerForm: !!registerForm, 
        studentFields: !!studentFields,
        selectedRole: currentUserType
    });
    
    // Add event listeners to type buttons
    if (typeButtons.length > 0) {
        typeButtons.forEach(button => {
            button.addEventListener('click', function() {
                console.log('📌 Type button clicked:', this.getAttribute('data-type'));
                // Remove active class from all buttons
                typeButtons.forEach(btn => btn.classList.remove('active'));
                
                // Add active class to clicked button
                this.classList.add('active');
                
                // Update current user type
                currentUserType = this.getAttribute('data-type');
                
                // Update form fields visibility
                updateFormFields();
            });
        });
        
        // Pre-select the appropriate button based on currentUserType
        typeButtons.forEach(button => {
            if (button.getAttribute('data-type') === currentUserType) {
                button.classList.add('active');
            }
        });
    }
    
    // Initialize form fields for pre-selected role
    updateFormFields();

// Function to update visible fields based on user type
function updateFormFields() {
    // Hide all field groups
    if (studentFields) studentFields.classList.remove('active-fields');
    if (recruiterFields) recruiterFields.classList.remove('active-fields');
    if (instituteFields) instituteFields.classList.remove('active-fields');
    
    // Show selected field group
    switch(currentUserType) {
        case 'student':
            if (studentFields) studentFields.classList.add('active-fields');
            break;
        case 'recruiter':
            if (recruiterFields) recruiterFields.classList.add('active-fields');
            break;
        case 'institute':
            if (instituteFields) instituteFields.classList.add('active-fields');
            break;
    }
}

// ========== FORM VALIDATION ==========

// Password validation
function validatePassword(password) {
    const minLength = 8;
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    
    return password.length >= minLength && hasUpperCase && hasLowerCase && hasNumbers;
}

// Email validation
function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Phone validation
function validatePhone(phone) {
    const phoneRegex = /^[0-9]{10}$/;
    return phoneRegex.test(phone.replace(/\D/g, ''));
}

    // ========== LOGIN FORM HANDLING ==========
    
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        console.log('✅ Login form found, attaching submit listener...');
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('📤 Login form submitted!');
            
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value.trim();
            
            // Validation
            if (!email || !password) {
                showErrorMessage('Please fill in all fields');
                return;
            }
            
            if (!validateEmail(email)) {
                showErrorMessage('Please enter a valid email address');
                return;
            }
            
            if (password.length < 6) {
                showErrorMessage('Password must be at least 6 characters');
                return;
            }
            
            try {
                // Send login request to backend
                const response = await fetch('/api/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (response.ok) {
                    // Save token
                    localStorage.setItem('authToken', data.token);
                    
                    showSuccessMessage('Login successful! Redirecting...');
                    
                    // Redirect to appropriate dashboard based on user type
                    setTimeout(() => {
                        if (data.user.userType === 'student') {
                                window.location.href = '/student/dashboard-student.html';
                            } else if (data.user.userType === 'recruiter') {
                                window.location.href = '/recruiter/dashboard-recruiter.html';
                            } else if (data.user.userType === 'institute') {
                                // institute users are admins — route to admin console
                                window.location.href = '/admin/admin.html';
                            }
                    }, 1500);
                } else {
                    showErrorMessage(data.message || data.error || 'Login failed');
                }
            } catch (error) {
                console.error('Login error:', error);
                showErrorMessage('Error during login: ' + error.message);
            }
        });
    }

    // ========== REGISTRATION FORM HANDLING ==========
    
    if (registerForm) {
        console.log('✅ Registration form found, attaching submit listener...');
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            console.log('📤 Registration form submitted!');
            
            // Common fields
            const fullname = document.getElementById('fullname').value.trim();
            const email = document.getElementById('email').value.trim();
            const phone = document.getElementById('phone').value.trim();
            const password = document.getElementById('password').value.trim();
            const confirmPassword = document.getElementById('confirm_password').value.trim();
            const termsAccepted = document.querySelector('input[name="terms"]').checked;
        
        // Validation
        if (!fullname || !email || !phone || !password || !confirmPassword) {
            showErrorMessage('Please fill in all required fields');
            return;
        }
        
        if (!validateEmail(email)) {
            showErrorMessage('Please enter a valid email address');
            return;
        }
        
        if (!validatePhone(phone)) {
            showErrorMessage('Please enter a valid 10-digit phone number');
            return;
        }
        
        if (!validatePassword(password)) {
            showErrorMessage('Password must have at least 8 characters with uppercase, lowercase, and numbers');
            return;
        }
        
        if (password !== confirmPassword) {
            showErrorMessage('Passwords do not match');
            return;
        }
        
        if (!termsAccepted) {
            showErrorMessage('Please agree to the terms and conditions');
            return;
        }
        
        // Prepare registration data
        const registrationData = {
            fullname,
            email,
            phone,
            password,
            confirmPassword,
            userType: currentUserType
        };
        
        // Add user-type specific fields
        if (currentUserType === 'student') {
            const rollNumber = document.getElementById('roll_number').value.trim();
            const college = document.getElementById('college').value.trim();
            const major = document.getElementById('major').value.trim();
            
            if (!rollNumber || !college || !major) {
                showErrorMessage('Please fill in all student fields');
                return;
            }
            
            registrationData.rollNumber = rollNumber;
            registrationData.college = college;
            registrationData.major = major;
        } 
        else if (currentUserType === 'recruiter') {
            const company = document.getElementById('company').value.trim();
            const position = document.getElementById('position').value.trim();
            const companyEmail = document.getElementById('company_email').value.trim();
            
            if (!company || !position || !companyEmail) {
                showErrorMessage('Please fill in all recruiter fields');
                return;
            }
            
            if (!validateEmail(companyEmail)) {
                showErrorMessage('Please enter a valid company email');
                return;
            }
            
            registrationData.company = company;
            registrationData.position = position;
            registrationData.companyEmail = companyEmail;
        } 
        else if (currentUserType === 'institute') {
            const instituteName = document.getElementById('institute_name').value.trim();
            const designation = document.getElementById('designation').value.trim();
            const dept = document.getElementById('dept').value.trim();
            
            if (!instituteName || !designation || !dept) {
                showErrorMessage('Please fill in all institute admin fields');
                return;
            }
            
            registrationData.instituteName = instituteName;
            registrationData.designation = designation;
            registrationData.department = dept;
        }
        
        try {
            // Send registration data to backend
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(registrationData)
            });

            const data = await response.json();

            if (response.ok) {
                // Save token for dashboard authentication
                if (data.token) {
                    localStorage.setItem('authToken', data.token);
                }

                showSuccessMessage(`Account created successfully! Redirecting...`);
                this.reset();
                
                // Redirect to appropriate dashboard based on user type
                setTimeout(() => {
                    if (currentUserType === 'student') {
                        window.location.href = '/student/dashboard-student.html';
                    } else if (currentUserType === 'recruiter') {
                        window.location.href = '/recruiter/dashboard-recruiter.html';
                    } else if (currentUserType === 'institute') {
                        // After registration, institute users should land on admin console
                        window.location.href = '/admin/admin.html';
                    }
                }, 2000);
            } else {
                showErrorMessage(data.error || data.message || 'Registration failed');
            }
        } catch (error) {
            console.error('Registration error:', error);
            showErrorMessage('Error during registration: ' + error.message);
        }
    });
}

// ========== MESSAGE HANDLING ==========

function showSuccessMessage(message) {
    const successMessage = document.getElementById('successMessage');
    const successText = document.getElementById('successText');
    
    if (successMessage && successText) {
        successText.textContent = message;
        successMessage.style.display = 'flex';
        
        // Auto hide after 5 seconds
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
        
        // Auto hide after 5 seconds
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 5000);
    }
}

function closeMessage() {
    const successMessage = document.getElementById('successMessage');
    if (successMessage) {
        successMessage.style.display = 'none';
    }
}

function closeErrorMessage() {
    const errorMessage = document.getElementById('errorMessage');
    if (errorMessage) {
        errorMessage.style.display = 'none';
    }
    }

    // ========== PASSWORD STRENGTH INDICATOR (OPTIONAL) ==========
    
    const passwordInput = document.getElementById('password');
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            const password = this.value;
            const strength = calculatePasswordStrength(password);
            // Could add visual indicator here
            console.log('Password strength:', strength);
        });
    }

function calculatePasswordStrength(password) {
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/\d/.test(password)) strength++;
    if (/[^a-zA-Z0-9]/.test(password)) strength++;
    
    return ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][strength];
}

    // ========== REAL-TIME FORM VALIDATION ==========
    
    // Email validation on blur
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value && !validateEmail(this.value)) {
                this.style.borderColor = '#ef4444';
            } else {
                this.style.borderColor = '#e5e7eb';
            }
        });
    });
    
    // Phone validation on blur
    const phoneInputs = document.querySelectorAll('input[type="tel"]');
    phoneInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.value && !validatePhone(this.value)) {
                this.style.borderColor = '#ef4444';
            } else {
                this.style.borderColor = '#e5e7eb';
            }
        });
    });
    
    // Password match validation
    const confirmPasswordInput = document.getElementById('confirm_password');
    if (confirmPasswordInput && passwordInput) {
        confirmPasswordInput.addEventListener('blur', function() {
            if (this.value && this.value !== passwordInput.value) {
                this.style.borderColor = '#ef4444';
            } else {
                this.style.borderColor = '#e5e7eb';
            }
        });
    }
    
    console.log('✅ Auth.js fully loaded and initialized!');
}); // End DOMContentLoaded
