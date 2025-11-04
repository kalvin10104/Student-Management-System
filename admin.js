// Utility functions
function qs(s) {
    return document.querySelector(s);
}

function qsa(s) {
    return document.querySelectorAll(s);
}

function getStudents() {
    return JSON.parse(localStorage.getItem('students') || '[]');
}

function saveStudents(list) {
    localStorage.setItem('students', JSON.stringify(list));
}

// Modal functionality
const modals = {
    edit: qs('#editModal'),
    marks: qs('#marksModal'),
    attendance: qs('#attendanceModal')
};

const closeButtons = qsa('.close');

let editingStudent = null;

// Close modals when clicking X
closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        Object.values(modals).forEach(modal => {
            modal.style.display = 'none';
        });
    });
});

// Close modals when clicking outside
window.addEventListener('click', e => {
    Object.values(modals).forEach(modal => {
        if (e.target === modal) modal.style.display = 'none';
    });
});

// Open edit modal
function openEditModal(student) {
    editingStudent = student;
    const container = qs('#electivesContainer');
    
    // Create checkboxes for all subjects
    const subjects = ["DAA","C","C++","Java","Python","React","NodeJS","MongoDB","Express","HTML","CSS","JavaScript"];
    container.innerHTML = '';
    
    subjects.forEach(subject => {
        const div = document.createElement('div');
        div.className = 'elective-item';
        div.innerHTML = `
            <input type="checkbox" value="${subject}" id="edit-${subject}" 
                   ${student.electives.includes(subject) ? 'checked' : ''}>
            <label for="edit-${subject}">${subject}</label>
        `;
        container.appendChild(div);
    });
    
    modals.edit.style.display = 'block';
}

// Open marks modal
function openMarksModal(student) {
    editingStudent = student;
    const container = qs('#marksFormContainer');
    container.innerHTML = '<p>Enter marks for each subject (0-100):</p>';
    
    // Create input fields for each elective
    student.electives.forEach(subject => {
        const div = document.createElement('div');
        div.className = 'subject-marks';
        div.innerHTML = `
            <span class="subject-name">${subject}</span>
            <input type="number" class="subject-input" min="0" max="100" 
                   value="${student.marks && student.marks[subject] ? student.marks[subject] : ''}" 
                   placeholder="Marks (0-100)">
        `;
        container.appendChild(div);
    });
    
    modals.marks.style.display = 'block';
}

// Open attendance modal
function openAttendanceModal(student) {
    editingStudent = student;
    const container = qs('#attendanceFormContainer');
    container.innerHTML = '<p>Enter attendance percentage for each subject (0-100):</p>';
    
    // Create input fields for each elective
    student.electives.forEach(subject => {
        const div = document.createElement('div');
        div.className = 'subject-attendance';
        div.innerHTML = `
            <span class="subject-name">${subject}</span>
            <input type="number" class="subject-input" min="0" max="100" 
                   value="${student.attendance && student.attendance[subject] ? student.attendance[subject] : ''}" 
                   placeholder="Attendance %">
        `;
        container.appendChild(div);
    });
    
    modals.attendance.style.display = 'block';
}

// Save electives
qs('#saveElectives').addEventListener('click', () => {
    if (!editingStudent) return;
    
    const checkedBoxes = qsa('#electivesContainer input:checked');
    const newElectives = Array.from(checkedBoxes).map(cb => cb.value);
    
    if (newElectives.length === 0) {
        alert('Please select at least one elective subject.');
        return;
    }
    
    if (newElectives.length > 5) {
        alert('Please select up to 5 elective subjects only.');
        return;
    }
    
    editingStudent.electives = newElectives;
    
    // Clear marks and attendance for removed subjects
    if (editingStudent.marks) {
        Object.keys(editingStudent.marks).forEach(subject => {
            if (!newElectives.includes(subject)) {
                delete editingStudent.marks[subject];
            }
        });
    }
    
    if (editingStudent.attendance) {
        Object.keys(editingStudent.attendance).forEach(subject => {
            if (!newElectives.includes(subject)) {
                delete editingStudent.attendance[subject];
            }
        });
    }
    
    const students = getStudents();
    const studentIndex = students.findIndex(s => s.id === editingStudent.id);
    if (studentIndex !== -1) {
        students[studentIndex] = editingStudent;
        saveStudents(students);
    }
    
    render();
    modals.edit.style.display = 'none';
    alert('Electives updated successfully!');
});

// Save marks
qs('#saveMarks').addEventListener('click', () => {
    if (!editingStudent) return;
    
    const marksInputs = qsa('#marksFormContainer .subject-input');
    editingStudent.marks = editingStudent.marks || {};
    
    let hasErrors = false;
    marksInputs.forEach((input, index) => {
        const subject = editingStudent.electives[index];
        const value = input.value.trim();
        
        if (value === '') {
            // Clear the mark if input is empty
            editingStudent.marks[subject] = null;
        } else {
            const markValue = parseInt(value);
            if (isNaN(markValue) || markValue < 0 || markValue > 100) {
                alert(`Invalid marks for ${subject}. Please enter a number between 0 and 100.`);
                hasErrors = true;
                return;
            }
            editingStudent.marks[subject] = markValue;
        }
    });
    
    if (hasErrors) return;
    
    const students = getStudents();
    const studentIndex = students.findIndex(s => s.id === editingStudent.id);
    if (studentIndex !== -1) {
        students[studentIndex] = editingStudent;
        saveStudents(students);
    }
    
    render();
    modals.marks.style.display = 'none';
    alert('Marks saved successfully!');
});

// Save attendance
qs('#saveAttendance').addEventListener('click', () => {
    if (!editingStudent) return;
    
    const attendanceInputs = qsa('#attendanceFormContainer .subject-input');
    editingStudent.attendance = editingStudent.attendance || {};
    
    let hasErrors = false;
    attendanceInputs.forEach((input, index) => {
        const subject = editingStudent.electives[index];
        const value = input.value.trim();
        
        if (value === '') {
            // Clear the attendance if input is empty
            editingStudent.attendance[subject] = null;
        } else {
            const attendanceValue = parseInt(value);
            if (isNaN(attendanceValue) || attendanceValue < 0 || attendanceValue > 100) {
                alert(`Invalid attendance for ${subject}. Please enter a number between 0 and 100.`);
                hasErrors = true;
                return;
            }
            editingStudent.attendance[subject] = attendanceValue;
        }
    });
    
    if (hasErrors) return;
    
    const students = getStudents();
    const studentIndex = students.findIndex(s => s.id === editingStudent.id);
    if (studentIndex !== -1) {
        students[studentIndex] = editingStudent;
        saveStudents(students);
    }
    
    render();
    modals.attendance.style.display = 'none';
    alert('Attendance saved successfully!');
});

// Render students list
function render() {
    const students = getStudents();
    const container = qs('#studentsList');
    container.innerHTML = '';

    if (students.length === 0) {
        container.innerHTML = '<p>No students enrolled yet.</p>';
        return;
    }

    // Create professional table
    const table = document.createElement('table');
    table.className = 'students-table';
    table.innerHTML = `
        <thead>
            <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Course</th>
                <th>Electives</th>
                <th>Marks Status</th>
                <th>Attendance Status</th>
                <th>Actions</th>
            </tr>
        </thead>
        <tbody></tbody>
    `;
    const tbody = table.querySelector('tbody');

    students.forEach(student => {
        const marksStatus = student.marks && Object.keys(student.marks).length > 0 ? 
            '<span style="color: #28a745;">✓ Assigned</span>' : 
            '<span style="color: #dc3545;">✗ Pending</span>';
            
        const attendanceStatus = student.attendance && Object.keys(student.attendance).length > 0 ? 
            '<span style="color: #28a745;">✓ Recorded</span>' : 
            '<span style="color: #dc3545;">✗ Pending</span>';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.course}</td>
            <td>${student.electives.join(', ')}</td>
            <td>${marksStatus}</td>
            <td>${attendanceStatus}</td>
            <td>
                <button class="btn edit" data-id="${student.id}">Edit</button>
                <button class="btn marks" data-id="${student.id}">Marks</button>
                <button class="btn attendance" data-id="${student.id}">Attendance</button>
                <button class="btn delete" data-id="${student.id}">Delete</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    container.appendChild(table);

    // Delete handler
    container.querySelectorAll('.delete').forEach(btn => {
        btn.addEventListener('click', e => {
            const id = e.target.dataset.id;
            if (!confirm('Are you sure you want to delete this student?')) return;
            const updated = students.filter(s => s.id !== id);
            saveStudents(updated);
            render();
        });
    });

    // Edit handler
    container.querySelectorAll('.edit').forEach(btn => {
        btn.addEventListener('click', e => {
            const id = e.target.dataset.id;
            const student = students.find(s => s.id === id);
            if (!student) return alert('Student not found');
            openEditModal(student);
        });
    });

    // Marks handler
    container.querySelectorAll('.marks').forEach(btn => {
        btn.addEventListener('click', e => {
            const id = e.target.dataset.id;
            const student = students.find(s => s.id === id);
            if (!student) return alert('Student not found');
            openMarksModal(student);
        });
    });

    // Attendance handler
    container.querySelectorAll('.attendance').forEach(btn => {
        btn.addEventListener('click', e => {
            const id = e.target.dataset.id;
            const student = students.find(s => s.id === id);
            if (!student) return alert('Student not found');
            openAttendanceModal(student);
        });
    });
}

// Init
document.addEventListener('DOMContentLoaded', () => {
    render();
    qs('#logout').addEventListener('click', () => location.href = 'index.html');
});