
const apiBase = '/api/students';

const form = document.getElementById('student-form');
const statusEl = document.getElementById('status');
const tbody = document.querySelector('#students-table tbody');
const formTitle = document.getElementById('form-title');
const saveBtn = document.getElementById('save-btn');
const cancelBtn = document.getElementById('cancel-btn');
const formErrors = document.getElementById('form-errors');

async function fetchStudents(){
  statusEl.textContent = 'Loading...';
  try{
    const res = await fetch(apiBase);
    if(!res.ok) throw new Error('Failed to fetch students');
    const students = await res.json();
    renderTable(students);
    statusEl.textContent = '';
  }catch(err){
    statusEl.textContent = 'Unable to load students.';
    console.error(err);
  }
}

function renderTable(students){
  tbody.innerHTML = '';
  if(!Array.isArray(students) || students.length === 0){
    tbody.innerHTML = `<tr><td colspan="6" class="muted">No students found.</td></tr>`;
    return;
  }
  students.forEach(s => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${escapeHtml(s.name)}</td>
      <td>${escapeHtml(s.roll)}</td>
      <td>${escapeHtml(s.email)}</td>
      <td>${escapeHtml(s.course)}</td>
      <td>${s.age ?? ''}</td>
      <td>
        <button class="small" data-action="edit" data-id="${s._id}">Edit</button>
        <button class="small" data-action="delete" data-id="${s._id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeHtml(str){
  if(!str && str !== 0) return '';
  return String(str).replace(/[&<>\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]||c));
}

function getFormData(){
  return {
    name: document.getElementById('name').value.trim(),
    roll: document.getElementById('roll').value.trim(),
    email: document.getElementById('email').value.trim(),
    course: document.getElementById('course').value.trim(),
    age: Number(document.getElementById('age').value) || null
  };
}

function validate(data){
  const errors = [];
  if(!data.name || data.name.length < 2) errors.push('Name must be at least 2 characters.');
  if(!data.roll) errors.push('Roll No is required.');
  if(!data.email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email)) errors.push('Valid email required.');
  if(!data.course) errors.push('Course is required.');
  if(data.age !== null && (data.age < 15 || data.age > 100)) errors.push('Age must be between 15 and 100.');
  return errors;
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  formErrors.textContent = '';
  saveBtn.disabled = true;

  const id = document.getElementById('student-id').value || null;
  const payload = getFormData();
  const errors = validate(payload);
  if(errors.length){
    formErrors.textContent = errors.join(' ');
    saveBtn.disabled = false;
    return;
  }

  try{
    const method = id ? 'PUT' : 'POST';
    const url = id ? `${apiBase}/${id}` : apiBase;
    const res = await fetch(url, {
      method,
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.message || 'Server error');
    await fetchStudents();
    resetForm();
  }catch(err){
    formErrors.textContent = err.message || 'Unable to save.';
    console.error(err);
  }finally{
    saveBtn.disabled = false;
  }
});

cancelBtn.addEventListener('click', () => resetForm());

tbody.addEventListener('click', async (e) =>{
  const btn = e.target.closest('button');
  if(!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;
  if(action === 'edit'){
    await loadStudentIntoForm(id);
  }else if(action === 'delete'){
    if(confirm('Delete this student?')){
      try{
        const res = await fetch(`${apiBase}/${id}`, {method:'DELETE'});
        if(!res.ok) throw new Error('Delete failed');
        await fetchStudents();
      }catch(err){
        alert('Unable to delete: ' + (err.message||''));
      }
    }
  }
});

async function loadStudentIntoForm(id){
  try{
    const res = await fetch(`${apiBase}/${id}`);
    if(!res.ok) throw new Error('Not found');
    const s = await res.json();
    document.getElementById('student-id').value = s._id;
    document.getElementById('name').value = s.name || '';
    document.getElementById('roll').value = s.roll || '';
    document.getElementById('email').value = s.email || '';
    document.getElementById('course').value = s.course || '';
    document.getElementById('age').value = s.age ?? '';
    formTitle.textContent = 'Edit Student';
    window.scrollTo({top:0,behavior:'smooth'});
  }catch(err){
    alert('Unable to load student.');
    console.error(err);
  }
}

function resetForm(){
  form.reset();
  document.getElementById('student-id').value = '';
  formTitle.textContent = 'Add Student';
  formErrors.textContent = '';
}

fetchStudents();
