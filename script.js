// Admin Credentials
const ADMIN_CREDENTIALS = {
    username: 'SRPTC',
    password: '1209'
};

// Storage Management
let materials = {
    year1: [],
    year2: [],
    year3: [],
    year4: []
};

let loginRecords = [];
let currentUser = null;
let currentYear = 'year1';
let loginChart = null;

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    loadMaterialsFromStorage();
    loadLoginRecordsFromStorage();
});

// ========== LOGIN FUNCTIONS ==========

function switchLoginType(type) {
    const studentForm = document.getElementById('studentLoginForm');
    const adminForm = document.getElementById('adminLoginForm');
    const studentBtn = document.getElementById('studentTypeBtn');
    const adminBtn = document.getElementById('adminTypeBtn');

    if (type === 'student') {
        studentForm.classList.add('active');
        adminForm.classList.remove('active');
        studentBtn.classList.add('active');
        adminBtn.classList.remove('active');
    } else {
        adminForm.classList.add('active');
        studentForm.classList.remove('active');
        adminBtn.classList.add('active');
        studentBtn.classList.remove('active');
    }
}

function studentLogin(event) {
    event.preventDefault();

    const name = document.getElementById('studentName').value.trim();
    const registerNumber = document.getElementById('registerNumber').value.trim();

    if (!name || !registerNumber) {
        alert('⚠️ Please fill in all fields');
        return;
    }

    currentUser = {
        type: 'student',
        name: name,
        registerNumber: registerNumber
    };

    // Track login
    trackStudentLogin(name, registerNumber);

    showStudentDashboard();
}

function adminLogin(event) {
    event.preventDefault();

    const username = document.getElementById('adminUsername').value.trim();
    const password = document.getElementById('adminPassword').value.trim();

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
        currentUser = {
            type: 'admin',
            username: username
        };
        showAdminDashboard();
    } else {
        alert('❌ Invalid username or password!');
        document.getElementById('adminPassword').value = '';
    }
}

function logout() {
    currentUser = null;
    currentYear = 'year1';
    
    document.getElementById('loginContainer').classList.remove('hidden');
    document.getElementById('studentDashboard').classList.add('hidden');
    document.getElementById('adminDashboard').classList.add('hidden');
    
    // Clear forms
    document.getElementById('studentLoginForm').reset();
    document.getElementById('adminLoginForm').reset();
    
    switchLoginType('student');
}

// ========== STUDENT DASHBOARD FUNCTIONS ==========

function showStudentDashboard() {
    document.getElementById('loginContainer').classList.add('hidden');
    document.getElementById('studentDashboard').classList.remove('hidden');
    document.getElementById('adminDashboard').classList.add('hidden');

    document.getElementById('studentGreeting').textContent = `Welcome, ${currentUser.name}! (${currentUser.registerNumber})`;
    
    loadYear('year1');
}

function loadYear(year) {
    currentYear = year;

    // Update active year button
    document.querySelectorAll('.year-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    displayMaterials(year);
}

function displayMaterials(year) {
    const materialsList = document.getElementById('materialsList');
    const yearMaterials = materials[year] || [];

    materialsList.innerHTML = '';

    if (yearMaterials.length === 0) {
        materialsList.innerHTML = '<div class="empty-state"><p>📭 No materials available for this year yet.</p></div>';
        return;
    }

    yearMaterials.forEach((material, index) => {
        const card = createMaterialCard(material, index, year);
        materialsList.appendChild(card);
    });
}

function createMaterialCard(material, index, year) {
    const div = document.createElement('div');
    div.className = 'material-card';

    const iconMap = {
        'pdf': '📄',
        'image': '🖼️',
        'document': '📋'
    };

    const icon = iconMap[material.type] || '📎';

    div.innerHTML = `
        <div class="material-icon">${icon}</div>
        <h4>${material.title}</h4>
        <span class="material-type">${material.type.toUpperCase()}</span>
        <p class="material-description">${material.description || 'No description provided'}</p>
        <button class="btn-download" onclick="downloadMaterial(${index}, '${year}')">⬇️ Download</button>
    `;

    return div;
}

function downloadMaterial(index, year) {
    const material = materials[year][index];
    alert(`📥 Material "${material.title}" is ready for download!\n\nIn a real application, this would download the file.`);
}

// ========== ADMIN DASHBOARD FUNCTIONS ==========

function showAdminDashboard() {
    document.getElementById('loginContainer').classList.add('hidden');
    document.getElementById('studentDashboard').classList.add('hidden');
    document.getElementById('adminDashboard').classList.remove('hidden');

    displayUploadedMaterials();
    displayLoginAnalytics();
}

function uploadMaterial(event) {
    event.preventDefault();

    const year = document.getElementById('uploadYear').value;
    const title = document.getElementById('materialTitle').value.trim();
    const type = document.getElementById('materialType').value;
    const fileInput = document.getElementById('materialFile');
    const description = document.getElementById('materialDescription').value.trim();

    // Validate
    if (!year || !title || !type || !fileInput.files[0]) {
        alert('⚠️ Please fill in all required fields and select a file');
        return;
    }

    const file = fileInput.files[0];
    const validFileTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

    if (!validFileTypes.includes(file.type)) {
        alert('❌ Invalid file type. Please upload PDF, Image, or Document files only.');
        return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
        alert('❌ File size must be less than 10MB');
        return;
    }

    // Create material object
    const material = {
        title: title,
        type: type,
        fileName: file.name,
        fileSize: formatFileSize(file.size),
        description: description,
        uploadedAt: new Date().toLocaleDateString(),
        fileType: file.type
    };

    // Add to materials
    if (!materials[year]) {
        materials[year] = [];
    }
    materials[year].push(material);

    // Save to storage
    saveMaterialsToStorage();

    // Show success message
    showAlert(`✅ "${title}" uploaded successfully to ${year.toUpperCase().replace('YEAR', 'Year ')}!`, 'success');

    // Reset form
    document.getElementById('uploadForm').reset();
    document.getElementById('uploadYear').value = '';
    document.getElementById('materialType').value = '';

    // Refresh materials list
    displayUploadedMaterials();
}

function displayUploadedMaterials(filter = '') {
    const container = document.getElementById('uploadedMaterialsList');
    container.innerHTML = '';

    let allMaterials = [];

    // Collect all materials
    Object.keys(materials).forEach(year => {
        if (!filter || filter === year) {
            materials[year].forEach((material, index) => {
                allMaterials.push({
                    ...material,
                    year: year,
                    index: index
                });
            });
        }
    });

    if (allMaterials.length === 0) {
        container.innerHTML = '<div class="empty-state"><p>📭 No materials uploaded yet.</p></div>';
        return;
    }

    allMaterials.forEach(material => {
        const card = document.createElement('div');
        card.className = 'material-card';

        const iconMap = {
            'pdf': '📄',
            'image': '🖼️',
            'document': '📋'
        };

        const icon = iconMap[material.type] || '📎';

        card.innerHTML = `
            <div class="material-icon">${icon}</div>
            <h4>${material.title}</h4>
            <span class="material-type">${material.type.toUpperCase()}</span>
            <p style="color: #999; font-size: 12px; margin: 5px 0;">
                📁 ${material.fileName} (${material.fileSize})
            </p>
            <p style="color: #999; font-size: 12px; margin: 5px 0;">
                📅 ${material.uploadedAt}
            </p>
            <p class="material-description">${material.description || 'No description'}</p>
            <p style="color: #667eea; font-weight: 600; font-size: 12px; margin-bottom: 10px;">
                Year: ${material.year.replace('year', 'Year ')}
            </p>
            <button class="btn-delete" onclick="deleteMaterial('${material.year}', ${material.index})">🗑️ Delete</button>
        `;

        container.appendChild(card);
    });
}

function filterUploadedMaterials() {
    const filterYear = document.getElementById('filterYear').value;
    displayUploadedMaterials(filterYear);
}

function deleteMaterial(year, index) {
    if (confirm('Are you sure you want to delete this material?')) {
        materials[year].splice(index, 1);
        saveMaterialsToStorage();
        showAlert('✅ Material deleted successfully!', 'success');
        displayUploadedMaterials();
    }
}

// ========== LOGIN ANALYTICS FUNCTIONS ==========

function trackStudentLogin(name, registerNumber) {
    const loginRecord = {
        name: name,
        registerNumber: registerNumber,
        loginTime: new Date().toLocaleString('en-IN'),
        timestamp: new Date().getTime()
    };

    loginRecords.push(loginRecord);
    saveLoginRecordsToStorage();
}

function displayLoginAnalytics() {
    updateLoginStats();
    displayLoginChart();
    displayLoginRecordsTable();
}

function updateLoginStats() {
    const totalLogins = loginRecords.length;
    const uniqueStudents = new Set(loginRecords.map(record => record.registerNumber)).size;

    document.getElementById('totalLogins').textContent = totalLogins;
    document.getElementById('uniqueStudents').textContent = uniqueStudents;
}

function displayLoginChart() {
    const ctx = document.getElementById('loginChart').getContext('2d');
    
    // Count logins by date
    const loginsByDate = {};
    loginRecords.forEach(record => {
        const date = record.loginTime.split(',')[0];
        loginsByDate[date] = (loginsByDate[date] || 0) + 1;
    });

    const dates = Object.keys(loginsByDate).sort();
    const counts = dates.map(date => loginsByDate[date]);

    // Destroy previous chart if exists
    if (loginChart) {
        loginChart.destroy();
    }

    loginChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: dates.length > 0 ? dates : ['No Data'],
            datasets: [{
                label: 'Student Logins',
                data: counts.length > 0 ? counts : [0],
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(118, 75, 162, 0.8)',
                ],
                borderColor: [
                    'rgba(102, 126, 234, 1)',
                    'rgba(118, 75, 162, 1)',
                ],
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1
                    }
                }
            }
        }
    });
}

function displayLoginRecordsTable() {
    const tbody = document.getElementById('loginRecords');
    tbody.innerHTML = '';

    if (loginRecords.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-table">📭 No student logins yet</td></tr>';
        return;
    }

    // Sort by timestamp (newest first)
    const sortedRecords = [...loginRecords].sort((a, b) => b.timestamp - a.timestamp);

    sortedRecords.forEach((record, index) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${sortedRecords.length - index}</td>
            <td>${record.name}</td>
            <td>${record.registerNumber}</td>
            <td>${record.loginTime}</td>
            <td><span class="status-badge status-active">✓ Logged In</span></td>
        `;
        tbody.appendChild(tr);
    });
}

function filterLoginRecords() {
    const searchTerm = document.getElementById('searchStudent').value.toLowerCase();
    const tbody = document.getElementById('loginRecords');
    const rows = tbody.querySelectorAll('tr');

    rows.forEach(row => {
        if (row.classList.contains('empty-table')) {
            return;
        }
        
        const name = row.cells[1].textContent.toLowerCase();
        const registerNumber = row.cells[2].textContent.toLowerCase();

        if (name.includes(searchTerm) || registerNumber.includes(searchTerm)) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// ========== STORAGE FUNCTIONS ==========

function saveLoginRecordsToStorage() {
    localStorage.setItem('srptcLoginRecords', JSON.stringify(loginRecords));
}

function loadLoginRecordsFromStorage() {
    const stored = localStorage.getItem('srptcLoginRecords');
    if (stored) {
        try {
            loginRecords = JSON.parse(stored);
        } catch (e) {
            console.log('Could not load login records from storage');
        }
    }
}

function saveMaterialsToStorage() {
    localStorage.setItem('srptcMaterials', JSON.stringify(materials));
}

function loadMaterialsFromStorage() {
    const stored = localStorage.getItem('srptcMaterials');
    if (stored) {
        try {
            materials = JSON.parse(stored);
        } catch (e) {
            console.log('Could not load materials from storage');
        }
    }
}

// ========== UTILITY FUNCTIONS ==========

function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

function showAlert(message, type) {
    // Create alert element
    const alert = document.createElement('div');
    alert.className = `alert alert-${type}`;
    alert.textContent = message;

    // Check which section to add alert to
    const dashboard = !document.getElementById('studentDashboard').classList.contains('hidden') 
        ? document.getElementById('studentDashboard') 
        : document.getElementById('adminDashboard');

    const content = dashboard.querySelector('.dashboard-content') || dashboard.querySelector('.admin-content');
    content.insertBefore(alert, content.firstChild);

    // Remove alert after 4 seconds
    setTimeout(() => {
        alert.remove();
    }, 4000);
}
