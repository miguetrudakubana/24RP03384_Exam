const API_URL = '/api/employees';

const form = document.getElementById('employeeForm');
const employeeIdInput = document.getElementById('employeeId');
const btnSave = document.getElementById('btnSave');
const btnUpdate = document.getElementById('btnUpdate');
const btnClear = document.getElementById('btnClear');
const searchInput = document.getElementById('searchInput');
const btnSearch = document.getElementById('btnSearch');
const tableBody = document.getElementById('employeeTableBody');
const alertBox = document.getElementById('alertBox');

function showAlert(message, type = 'success') {
    alertBox.textContent = message;
    alertBox.className = `alert ${type}`;
    setTimeout(() => alertBox.classList.add('hidden'), 3500);
}

function getFormData() {
    const genderEl = document.querySelector('input[name="gender"]:checked');
    return {
        employeeCode: document.getElementById('employeeCode').value.trim(),
        firstname: document.getElementById('firstname').value.trim(),
        lastname: document.getElementById('lastname').value.trim(),
        gender: genderEl ? genderEl.value : '',
        dateofbirth: document.getElementById('dateofbirth').value,
        email: document.getElementById('email').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        department: document.getElementById('department').value,
        position: document.getElementById('position').value.trim(),
        salary: document.getElementById('salary').value,
        hireddate: document.getElementById('hireddate').value,
        address: document.getElementById('address').value.trim()
    };
}

function clearForm() {
    form.reset();
    employeeIdInput.value = '';
    btnSave.disabled = false;
    btnUpdate.disabled = true;
}

async function loadEmployees(search = '') {
    try {
        const res = await fetch(`${API_URL}?search=${encodeURIComponent(search)}`);
        const employees = await res.json();

        tableBody.innerHTML = '';
        if (employees.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;">No employees found.</td></tr>`;
            return;
        }

        employees.forEach(emp => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${emp.employeeCode}</td>
                <td>${emp.firstname} ${emp.lastname}</td>
                <td>${emp.department}</td>
                <td>${emp.position}</td>
                <td class="action-cell">
                    <button class="btn btn-edit" data-id="${emp.id}">Edit</button>
                    <button class="btn btn-delete" data-id="${emp.id}">Delete</button>
                </td>
            `;
            tableBody.appendChild(row);
        });
    } catch (err) {
        showAlert('Failed to load employees.', 'error');
    }
}

async function editEmployee(id) {
    try {
        const res = await fetch(`${API_URL}/${id}`);
        const emp = await res.json();

        if (!res.ok) return showAlert(emp.error, 'error');

        employeeIdInput.value = emp.id;
        document.getElementById('employeeCode').value = emp.employeeCode;
        document.getElementById('firstname').value = emp.firstname;
        document.getElementById('lastname').value = emp.lastname;
        const genderRadio = document.querySelector(`input[name="gender"][value="${emp.gender}"]`);
        if (genderRadio) genderRadio.checked = true;
        document.getElementById('dateofbirth').value = emp.dateofbirth;
        document.getElementById('email').value = emp.email;
        document.getElementById('phone').value = emp.phone;
        document.getElementById('department').value = emp.department;
        document.getElementById('position').value = emp.position;
        document.getElementById('salary').value = emp.salary;
        document.getElementById('hireddate').value = emp.hireddate;
        document.getElementById('address').value = emp.address;

        btnSave.disabled = true;
        btnUpdate.disabled = false;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
        showAlert('Error loading employee details.', 'error');
    }
}

async function deleteEmployee(id) {
    if (!confirm('Are you sure you want to delete this employee?')) return;

    try {
        const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const data = await res.json();

        if (!res.ok) return showAlert(data.error, 'error');

        showAlert(data.message, 'success');
        loadEmployees(searchInput.value);
    } catch (err) {
        showAlert('Error deleting employee.', 'error');
    }
}

// Event delegation for Edit and Delete buttons
tableBody.addEventListener('click', (e) => {
    const id = e.target.dataset.id;
    if (!id) return;

    if (e.target.classList.contains('btn-edit')) {
        editEmployee(id);
    } else if (e.target.classList.contains('btn-delete')) {
        deleteEmployee(id);
    }
});

btnSave.addEventListener('click', async () => {
    if (!form.checkValidity()) {
        form.reportValidity();
        return;
    }

    try {
        const res = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getFormData())
        });
        const data = await res.json();

        if (!res.ok) return showAlert(data.error, 'error');

        showAlert(data.message, 'success');
        clearForm();
        loadEmployees();
    } catch (err) {
        showAlert('Error saving employee.', 'error');
    }
});

btnUpdate.addEventListener('click', async () => {
    const id = employeeIdInput.value;
    if (!id || !form.checkValidity()) {
        form.reportValidity();
        return;
    }

    try {
        const res = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(getFormData())
        });
        const data = await res.json();

        if (!res.ok) return showAlert(data.error, 'error');

        showAlert(data.message, 'success');
        clearForm();
        loadEmployees();
    } catch (err) {
        showAlert('Error updating employee.', 'error');
    }
});

btnClear.addEventListener('click', clearForm);
btnSearch.addEventListener('click', () => loadEmployees(searchInput.value.trim()));
searchInput.addEventListener('keyup', () => loadEmployees(searchInput.value.trim()));
