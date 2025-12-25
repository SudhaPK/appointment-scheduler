
// Application State
const AppState = {
    currentDate: new Date(),
    appointments: [],
    currentView: 'calendar',
    editingAppointmentId: null,
    filters: {
        patientSearch: '',
        doctorSearch: '',
        dateFrom: '',
        dateTo: ''
    }
};

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    loadAppointments();
    initializeEventListeners();
    renderCalendar();
    updateCurrentMonthDisplay();
    updateDashboard();
});

// Load appointments from localStorage
function loadAppointments() {
    const stored = localStorage.getItem('appointments');
    if (stored) {
        AppState.appointments = JSON.parse(stored);
    }
}

// Save appointments to localStorage
function saveAppointments() {
    localStorage.setItem('appointments', JSON.stringify(AppState.appointments));
}

// Event Listeners
function initializeEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', handleNavigation);
    });

    // Modal controls
    document.getElementById('bookAppointmentBtn').addEventListener('click', openModal);
    document.getElementById('closeModal').addEventListener('click', closeModal);
    document.getElementById('modalOverlay').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);

    // Form submission
    document.getElementById('appointmentForm').addEventListener('submit', handleFormSubmit);

    // Calendar navigation
    document.getElementById('prevMonth').addEventListener('click', () => {
        AppState.currentDate.setMonth(AppState.currentDate.getMonth() - 1);
        renderCalendar();
        updateCurrentMonthDisplay();
    });

    document.getElementById('nextMonth').addEventListener('click', () => {
        AppState.currentDate.setMonth(AppState.currentDate.getMonth() + 1);
        renderCalendar();
        updateCurrentMonthDisplay();
    });

    document.getElementById('todayBtn').addEventListener('click', () => {
        AppState.currentDate = new Date();
        renderCalendar();
        updateCurrentMonthDisplay();
    });

    // Calendar date picker
    document.getElementById('calendarDate').addEventListener('change', (e) => {
        if (e.target.value) {
            AppState.currentDate = new Date(e.target.value);
            renderCalendar();
            updateCurrentMonthDisplay();
        }
    });

    // Dashboard filters
    document.getElementById('patientSearchFilter').addEventListener('input', (e) => {
        AppState.filters.patientSearch = e.target.value;
    });

    document.getElementById('doctorSearchFilter').addEventListener('input', (e) => {
        AppState.filters.doctorSearch = e.target.value;
    });

    document.getElementById('dateFromFilter').addEventListener('change', (e) => {
        AppState.filters.dateFrom = e.target.value;
    });

    document.getElementById('dateToFilter').addEventListener('change', (e) => {
        AppState.filters.dateTo = e.target.value;
    });

    document.getElementById('updateFilterBtn').addEventListener('click', () => {
        updateDashboard();
    });
}

// Navigation Handler
function handleNavigation(e) {
    e.preventDefault();
    const view = e.currentTarget.dataset.view;
    
    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    e.currentTarget.classList.add('active');

    // Show/hide views
    document.querySelectorAll('.view').forEach(viewEl => {
        viewEl.classList.add('hidden');
    });

    if (view === 'calendar') {
        document.getElementById('calendarView').classList.remove('hidden');
        AppState.currentView = 'calendar';
    } else if (view === 'dashboard') {
        document.getElementById('dashboardView').classList.remove('hidden');
        AppState.currentView = 'dashboard';
        updateDashboard();
    }
}

// Modal Functions
function openModal(appointmentId = null) {
    const modal = document.getElementById('appointmentModal');
    const form = document.getElementById('appointmentForm');
    const title = document.getElementById('modalTitle');

    if (appointmentId) {
        // Edit mode
        const appointment = AppState.appointments.find(apt => apt.id === appointmentId);
        if (appointment) {
            title.textContent = 'Edit Appointment';
            populateForm(appointment);
            AppState.editingAppointmentId = appointmentId;
        }
    } else {
        // Create mode
        title.textContent = 'Schedule Appointment';
        form.reset();
        AppState.editingAppointmentId = null;
    }

    modal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.getElementById('appointmentModal');
    const form = document.getElementById('appointmentForm');
    
    modal.classList.remove('show');
    form.reset();
    AppState.editingAppointmentId = null;
    document.body.style.overflow = '';
}

function populateForm(appointment) {
    document.getElementById('appointmentId').value = appointment.id;
    document.getElementById('patientName').value = appointment.patientName;
    document.getElementById('doctorName').value = appointment.doctorName;
    document.getElementById('hospitalName').value = appointment.hospitalName;
    document.getElementById('specialty').value = appointment.specialty;
    document.getElementById('appointmentDate').value = appointment.date;
    document.getElementById('appointmentTime').value = appointment.time;
    document.getElementById('reason').value = appointment.reason || '';
}

// Form Submission
function handleFormSubmit(e) {
    e.preventDefault();

    const formData = {
        id: AppState.editingAppointmentId || generateId(),
        patientName: document.getElementById('patientName').value,
        doctorName: document.getElementById('doctorName').value,
        hospitalName: document.getElementById('hospitalName').value,
        specialty: document.getElementById('specialty').value,
        date: document.getElementById('appointmentDate').value,
        time: document.getElementById('appointmentTime').value,
        reason: document.getElementById('reason').value
    };

    // Validate form
    if (!validateForm(formData)) {
        return;
    }

    if (AppState.editingAppointmentId) {
        // Update existing appointment
        const index = AppState.appointments.findIndex(apt => apt.id === AppState.editingAppointmentId);
        if (index !== -1) {
            AppState.appointments[index] = formData;
        }
    } else {
        // Add new appointment
        AppState.appointments.push(formData);
    }

    saveAppointments();
    renderCalendar();
    updateDashboard();
    closeModal();
    
    showNotification(AppState.editingAppointmentId ? 'Appointment updated successfully!' : 'Appointment scheduled successfully!');
}

function validateForm(formData) {
    let isValid = true;

    // Remove previous error messages
    document.querySelectorAll('.error-message').forEach(msg => msg.remove());
    document.querySelectorAll('.form-error').forEach(field => field.classList.remove('form-error'));

    // Check required fields
    const requiredFields = ['patientName', 'doctorName', 'hospitalName', 'specialty', 'date', 'time'];
    
    requiredFields.forEach(field => {
        const fieldName = field === 'date' ? 'appointmentDate' : field === 'time' ? 'appointmentTime' : field;
        const input = document.getElementById(fieldName);
        
        if (!formData[field]) {
            isValid = false;
            input.classList.add('form-error');
            const errorMsg = document.createElement('div');
            errorMsg.className = 'error-message';
            errorMsg.textContent = 'This field is required';
            input.parentElement.appendChild(errorMsg);
        }
    });

    return isValid;
}

function generateId() {
    return 'apt_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

// Calendar Rendering
function renderCalendar() {
    const grid = document.getElementById('calendarGrid');
    grid.innerHTML = '';

    const year = AppState.currentDate.getFullYear();
    const month = AppState.currentDate.getMonth();

    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const prevLastDay = new Date(year, month, 0);

    const firstDayOfWeek = firstDay.getDay();
    const lastDateOfMonth = lastDay.getDate();
    const prevLastDate = prevLastDay.getDate();

    const today = new Date();
    const isCurrentMonth = today.getMonth() === month && today.getFullYear() === year;

    // Previous month days
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
        const day = prevLastDate - i;
        const dayElement = createDayElement(day, true, false, year, month - 1);
        grid.appendChild(dayElement);
    }

    // Current month days
    for (let day = 1; day <= lastDateOfMonth; day++) {
        const isToday = isCurrentMonth && day === today.getDate();
        const dayElement = createDayElement(day, false, isToday, year, month);
        grid.appendChild(dayElement);
    }

    // Next month days
    const remainingCells = 42 - grid.children.length;
    for (let day = 1; day <= remainingCells; day++) {
        const dayElement = createDayElement(day, true, false, year, month + 1);
        grid.appendChild(dayElement);
    }
}

function createDayElement(day, isOtherMonth, isToday, year, month) {
    const dayElement = document.createElement('div');
    dayElement.className = 'calendar-day';
    
    if (isOtherMonth) {
        dayElement.classList.add('other-month');
    }
    
    if (isToday) {
        dayElement.classList.add('today');
    }

    const dayNumber = document.createElement('div');
    dayNumber.className = 'day-number';
    dayNumber.textContent = day;
    dayElement.appendChild(dayNumber);

    // Add appointments for this day
    const dateStr = formatDate(new Date(year, month, day));
    const dayAppointments = AppState.appointments.filter(apt => apt.date === dateStr);

    dayAppointments.forEach(apt => {
        const indicator = document.createElement('div');
        indicator.className = 'appointment-indicator';
        indicator.innerHTML = `
            <div>${apt.patientName}</div>
            <div class="appointment-time">${formatTime(apt.time)}</div>
        `;
        indicator.addEventListener('click', (e) => {
            e.stopPropagation();
            openModal(apt.id);
        });
        dayElement.appendChild(indicator);
    });

    // Click to add appointment
    dayElement.addEventListener('click', () => {
        openModal();
        document.getElementById('appointmentDate').value = dateStr;
    });

    return dayElement;
}

function updateCurrentMonthDisplay() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    
    const month = monthNames[AppState.currentDate.getMonth()];
    const year = AppState.currentDate.getFullYear();
    const day = AppState.currentDate.getDate();

    document.getElementById('currentMonth').textContent = `${month} ${day}, ${year}`;
}

// Dashboard Functions
function updateDashboard() {
    const tbody = document.getElementById('appointmentsTableBody');
    tbody.innerHTML = '';

    const filtered = getFilteredAppointments();

    if (filtered.length === 0) {
        const row = tbody.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 7;
        cell.className = 'no-appointments';
        cell.textContent = 'No appointments found';
        return;
    }

    // Sort by date and time
    filtered.sort((a, b) => {
        const dateA = new Date(a.date + ' ' + a.time);
        const dateB = new Date(b.date + ' ' + b.time);
        return dateA - dateB;
    });

    filtered.forEach(apt => {
        const row = tbody.insertRow();
        
        row.insertCell().innerHTML = `<span class="appointment-patient">${apt.patientName}</span>`;
        row.insertCell().innerHTML = `<span class="appointment-doctor">${apt.doctorName}</span>`;
        row.insertCell().textContent = apt.hospitalName;
        row.insertCell().textContent = apt.specialty;
        row.insertCell().textContent = formatDateDisplay(apt.date);
        row.insertCell().innerHTML = `<span class="appointment-time-display">${formatTime(apt.time)}</span>`;
        
        const actionsCell = row.insertCell();
        actionsCell.innerHTML = `
            <div class="action-buttons">
                <button class="btn-edit" onclick="editAppointment('${apt.id}')">✏️</button>
                <button class="btn-delete" onclick="deleteAppointment('${apt.id}')">🗑️</button>
            </div>
        `;
    });
}

function getFilteredAppointments() {
    let filtered = [...AppState.appointments];

    // Patient search
    if (AppState.filters.patientSearch) {
        const search = AppState.filters.patientSearch.toLowerCase();
        filtered = filtered.filter(apt => 
            apt.patientName.toLowerCase().includes(search)
        );
    }

    // Doctor search
    if (AppState.filters.doctorSearch) {
        const search = AppState.filters.doctorSearch.toLowerCase();
        filtered = filtered.filter(apt => 
            apt.doctorName.toLowerCase().includes(search)
        );
    }

    // Date range filter
    if (AppState.filters.dateFrom) {
        filtered = filtered.filter(apt => apt.date >= AppState.filters.dateFrom);
    }

    if (AppState.filters.dateTo) {
        filtered = filtered.filter(apt => apt.date <= AppState.filters.dateTo);
    }

    return filtered;
}

// Appointment Actions (exposed globally)
window.editAppointment = function(id) {
    openModal(id);
};

window.deleteAppointment = function(id) {
    if (confirm('Are you sure you want to delete this appointment?')) {
        AppState.appointments = AppState.appointments.filter(apt => apt.id !== id);
        saveAppointments();
        renderCalendar();
        updateDashboard();
        showNotification('Appointment deleted successfully!');
    }
};

// Utility Functions
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatDateDisplay(dateStr) {
    const date = new Date(dateStr);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
}

function formatTime(timeStr) {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background-color: #4caf50;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 4px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        z-index: 3000;
        animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = message;

    // Add animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(400px);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // Remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideIn 0.3s ease-out reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
            document.head.removeChild(style);
        }, 300);
    }, 3000);
}

// Mobile sidebar toggle (optional enhancement)
function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    sidebar.classList.toggle('show');
}

// Add some sample appointments for demo (optional - remove in production)
function addSampleAppointments() {
    if (AppState.appointments.length === 0) {
        const sampleAppointments = [
            {
                id: 'sample1',
                patientName: 'Henry James',
                doctorName: 'James Marry',
                hospitalName: 'Salus Center (General Hospital)',
                specialty: 'Dermatology',
                date: '2025-01-06',
                time: '12:00',
                reason: 'Regular checkup'
            },
            {
                id: 'sample2',
                patientName: 'Henry James',
                doctorName: 'James Marry',
                hospitalName: 'Ultracare (General Hospital)',
                specialty: 'Dermatology',
                date: '2025-01-06',
                time: '12:15',
                reason: 'Follow-up consultation'
            }
        ];
        
        AppState.appointments = sampleAppointments;
        saveAppointments();
        renderCalendar();
        updateDashboard();
    }
}

// Uncomment to add sample data on first load
// addSampleAppointments();