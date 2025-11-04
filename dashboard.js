// Utility functions
function qs(s) {
    return document.querySelector(s);
}

function qsa(s) {
    return document.querySelectorAll(s);
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser') || '{}');
}

function getStudents() {
    return JSON.parse(localStorage.getItem('students') || '[]');
}

// Get updated student data from the students list
function getUpdatedStudentData() {
    const currentUser = getCurrentUser();
    const students = getStudents();
    
    if (!currentUser.id) return currentUser;
    
    // Find the latest student data from the students list
    const updatedStudent = students.find(student => student.id === currentUser.id);
    
    if (updatedStudent) {
        // Update currentUser in localStorage with latest data
        localStorage.setItem('currentUser', JSON.stringify(updatedStudent));
        return updatedStudent;
    }
    
    return currentUser;
}

// Render student profile
function renderProfile() {
    const user = getUpdatedStudentData();
    const container = qs('#studentProfile');
    
    if (!user.id) {
        container.innerHTML = '<p>No user data found. Please login again.</p>';
        return;
    }
    
    container.innerHTML = `
        <div class="profile-field">
            <label>Name:</label>
            <span>${user.name}</span>
        </div>
        <div class="profile-field">
            <label>Email:</label>
            <span>${user.email}</span>
        </div>
        <div class="profile-field">
            <label>Course:</label>
            <span>${user.course}</span>
        </div>
        <div class="profile-field">
            <label>Elective Subjects:</label>
            <span>${user.electives.join(', ')}</span>
        </div>
    `;
}

// Render marks
function renderMarks() {
    const user = getUpdatedStudentData();
    const container = qs('#marksContainer');
    
    if (!user.id) {
        container.innerHTML = '<p>No user data found.</p>';
        return;
    }
    
    if (!user.electives || user.electives.length === 0) {
        container.innerHTML = '<p>No elective subjects registered.</p>';
        return;
    }
    
    if (!user.marks || Object.keys(user.marks).length === 0) {
        container.innerHTML = '<p>No marks assigned yet. Please contact administrator.</p>';
        return;
    }
    
    let html = '';
    let hasMarks = false;
    
    user.electives.forEach(subject => {
        const mark = user.marks[subject];
        if (mark !== undefined && mark !== null) {
            hasMarks = true;
            html += `
                <div class="mark-item">
                    <span class="subject-name">${subject}</span>
                    <span class="mark-value">${mark}%</span>
                </div>
            `;
        }
    });
    
    if (!hasMarks) {
        container.innerHTML = '<p>No marks assigned yet. Please contact administrator.</p>';
    } else {
        container.innerHTML = html;
        
        // Calculate and display average if we have marks
        const marks = user.electives
            .map(subject => user.marks[subject])
            .filter(mark => mark !== undefined && mark !== null)
            .map(mark => parseInt(mark));
        
        if (marks.length > 0) {
            const average = marks.reduce((sum, mark) => sum + mark, 0) / marks.length;
            container.innerHTML += `
                <div class="mark-item average-mark">
                    <span class="subject-name"><strong>Overall Average</strong></span>
                    <span class="mark-value"><strong>${average.toFixed(1)}%</strong></span>
                </div>
            `;
        }
    }
}

// Render attendance
function renderAttendance() {
    const user = getUpdatedStudentData();
    const container = qs('#attendanceContainer');
    
    if (!user.id) {
        container.innerHTML = '<p>No user data found.</p>';
        return;
    }
    
    if (!user.electives || user.electives.length === 0) {
        container.innerHTML = '<p>No elective subjects registered.</p>';
        return;
    }
    
    if (!user.attendance || Object.keys(user.attendance).length === 0) {
        container.innerHTML = '<p>No attendance recorded yet. Please contact administrator.</p>';
        return;
    }
    
    let html = '';
    let hasAttendance = false;
    
    user.electives.forEach(subject => {
        const attendance = user.attendance[subject];
        if (attendance !== undefined && attendance !== null) {
            hasAttendance = true;
            // Determine attendance status color
            let statusClass = 'good-attendance';
            if (attendance < 75) statusClass = 'poor-attendance';
            else if (attendance < 85) statusClass = 'average-attendance';
            
            html += `
                <div class="attendance-item ${statusClass}">
                    <span class="subject-name">${subject}</span>
                    <span class="attendance-value">${attendance}%</span>
                </div>
            `;
        }
    });
    
    if (!hasAttendance) {
        container.innerHTML = '<p>No attendance recorded yet. Please contact administrator.</p>';
    } else {
        container.innerHTML = html;
        
        // Calculate and display overall attendance
        const attendances = user.electives
            .map(subject => user.attendance[subject])
            .filter(att => att !== undefined && att !== null)
            .map(att => parseInt(att));
        
        if (attendances.length > 0) {
            const overallAttendance = attendances.reduce((sum, att) => sum + att, 0) / attendances.length;
            let overallStatusClass = 'good-attendance';
            if (overallAttendance < 75) overallStatusClass = 'poor-attendance';
            else if (overallAttendance < 85) overallStatusClass = 'average-attendance';
            
            container.innerHTML += `
                <div class="attendance-item ${overallStatusClass} overall-attendance">
                    <span class="subject-name"><strong>Overall Attendance</strong></span>
                    <span class="attendance-value"><strong>${overallAttendance.toFixed(1)}%</strong></span>
                </div>
            `;
        }
    }
}

// Tab functionality
function initTabs() {
    const tabBtns = qsa('.tab-btn');
    const tabContents = qsa('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all buttons and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked button
            btn.classList.add('active');
            
            // Show corresponding content
            const tabId = btn.dataset.tab + 'Tab';
            qs(`#${tabId}`).classList.add('active');
            
            // Refresh the content when switching tabs
            if (btn.dataset.tab === 'marks') {
                renderMarks();
            } else if (btn.dataset.tab === 'attendance') {
                renderAttendance();
            }
        });
    });
}

// Refresh dashboard data
function refreshDashboard() {
    renderProfile();
    renderMarks();
    renderAttendance();
}

// Initialize dashboard
function initDashboard() {
    refreshDashboard();
    initTabs();
    
    // Logout functionality
    qs('#logout').addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        location.href = 'index.html';
    });
    
    // Add refresh button functionality (optional)
    const refreshBtn = document.createElement('button');
    refreshBtn.textContent = 'Refresh Data';
    refreshBtn.className = 'btn refresh-btn';
    refreshBtn.style.marginTop = '15px';
    refreshBtn.addEventListener('click', refreshDashboard);
    qs('.academic-card').appendChild(refreshBtn);
}

// Run when DOM is loaded
document.addEventListener('DOMContentLoaded', initDashboard);