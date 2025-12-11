/**
 * Comic-Con Registration Form Validation
 * Handles form submission, validation, and localStorage management
 */

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const successMessage = document.getElementById('successMessage');
    
    // Form elements
    const attendeeName = document.getElementById('attendeeName');
    const email = document.getElementById('email');
    const sessionTitle = document.getElementById('sessionTitle');
    const timeSlot = document.getElementById('timeSlot');
    const fandomCategory = document.getElementById('fandomCategory');
    
    // Error message elements
    const nameError = document.getElementById('nameError');
    const emailError = document.getElementById('emailError');
    const sessionError = document.getElementById('sessionError');
    const timeError = document.getElementById('timeError');
    const fandomError = document.getElementById('fandomError');
    const generalError = document.getElementById('generalError');

    /**
     * Validate required text field
     */
    function validateRequired(value, errorElement, fieldName) {
        if (!value.trim()) {
            errorElement.textContent = `${fieldName} is required`;
            errorElement.classList.add('show');
            return false;
        } else {
            errorElement.classList.remove('show');
            return true;
        }
    }

    /**
     * Validate email format
     */
    function validateEmail(emailValue) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailValue.trim()) {
            emailError.textContent = 'Email is required';
            emailError.classList.add('show');
            return false;
        } else if (!emailRegex.test(emailValue)) {
            emailError.textContent = 'Please enter a valid email address';
            emailError.classList.add('show');
            return false;
        } else {
            emailError.classList.remove('show');
            return true;
        }
    }

    /**
     * Validate select dropdown
     */
    function validateSelect(value, errorElement, fieldName) {
        if (!value) {
            errorElement.textContent = `${fieldName} is required`;
            errorElement.classList.add('show');
            return false;
        } else {
            errorElement.classList.remove('show');
            return true;
        }
    }

    /**
     * Check for time slot conflicts in localStorage
     */
    function checkTimeSlotConflict(timeSlot, sessionTitle) {
        const sessions = JSON.parse(localStorage.getItem('comicconSessions')) || [];
        const conflict = sessions.some(session => {
            return session.timeSlot === timeSlot;
        });
        return conflict;
    }

    /**
     * Save session to localStorage
     */
    function saveSessionToLocalStorage(sessionData) {
        const sessions = JSON.parse(localStorage.getItem('comicconSessions')) || [];
        sessions.push(sessionData);
        localStorage.setItem('comicconSessions', JSON.stringify(sessions));
    }

    /**
     * Handle form submission
     */
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Clear previous general errors
        generalError.classList.remove('show');
        generalError.textContent = '';

        // Validate all fields
        const isNameValid = validateRequired(attendeeName.value, nameError, 'Attendee Name');
        const isEmailValid = validateEmail(email.value);
        const isSessionValid = validateSelect(sessionTitle.value, sessionError, 'Session Title');
        const isTimeValid = validateSelect(timeSlot.value, timeError, 'Time Slot');
        const isFandomValid = validateSelect(fandomCategory.value, fandomError, 'Fandom Category');

        // Check if all fields are valid
        if (!isNameValid || !isEmailValid || !isSessionValid || !isTimeValid || !isFandomValid) {
            return;
        }

        // Check for time slot conflicts (optional feature)
        if (checkTimeSlotConflict(timeSlot.value, sessionTitle.value)) {
            generalError.textContent = 'Warning: You already have a session at this time slot.';
            generalError.classList.add('show');
            // Continue anyway - user can choose to override
        }

        // Prepare session data
        const sessionData = {
            id: Date.now(), // Unique ID for this session
            attendeeName: attendeeName.value.trim(),
            email: email.value.trim(),
            sessionTitle: sessionTitle.value,
            timeSlot: timeSlot.value,
            fandomCategory: fandomCategory.value,
            cosplayNotes: document.getElementById('cosplayNotes').value.trim(),
            registeredAt: new Date().toLocaleString()
        };

        // Save to localStorage
        saveSessionToLocalStorage(sessionData);

        // Show success message
        form.classList.add('hidden');
        form.style.display = 'none';
        successMessage.classList.remove('hidden');
        successMessage.style.display = 'block';

        // Redirect after 2 seconds
        setTimeout(function() {
            window.location.href = 'schedule.html';
        }, 2000);
    });

    /**
     * Real-time validation on input change
     */
    attendeeName.addEventListener('blur', function() {
        validateRequired(this.value, nameError, 'Attendee Name');
    });

    email.addEventListener('blur', function() {
        validateEmail(this.value);
    });

    sessionTitle.addEventListener('change', function() {
        validateSelect(this.value, sessionError, 'Session Title');
    });

    timeSlot.addEventListener('change', function() {
        validateSelect(this.value, timeError, 'Time Slot');
    });

    fandomCategory.addEventListener('change', function() {
        validateSelect(this.value, fandomError, 'Fandom Category');
    });

    // Clear error messages when user starts typing
    attendeeName.addEventListener('input', function() {
        nameError.classList.remove('show');
    });

    email.addEventListener('input', function() {
        emailError.classList.remove('show');
    });

    /**
     * Log to console for debugging (optional)
     */
    console.log('✨ Comic-Con Registration Form Loaded ✨');
});
