let bank = JSON.parse(localStorage.getItem('bank') || '[]');
renderBank();

function switchTab(id) {
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.getElementById('tab-' + id).classList.add('active');
    event.target.classList.add('active');
}

function addOption() {
    const div = document.createElement('div');
    div.innerHTML = `<input type="text" class="opt-input" placeholder="Nueva Opción" style="margin-top:5px;">`;
    document.getElementById('optsList').appendChild(div);
    updateCheckboxes();
}

function updateCheckboxes() {
    const inputs = document.querySelectorAll('.opt-input');
    const container = document.getElementById('correctCheckboxes');
    container.innerHTML = '';
    inputs.forEach((inp, idx) => {
        container.innerHTML += `<label style="display:inline-block; margin-right:15px; font-weight:normal;">
            <input type="checkbox" value="${idx}"> ${inp.placeholder || 'Opción ' + (idx+1)}
        </label>`;
    });
}

function saveQuestion() {
    const text = document.getElementById('qText').value;
    const type = document.getElementById('qType').value;
    const points = parseFloat(document.getElementById('qPoints').value);
    const opts = [...document.querySelectorAll('.opt-input')].map(i => i.value).filter(v => v);
    const correct = [...document.querySelectorAll('#correctCheckboxes input:checked')].map(c => parseInt(c.value));

    if(!text || opts.length < 2 || correct.length === 0) return alert('Completa todos los campos y marca al menos una correcta.');
    
    bank.push({ id: Date.now(), text, type, options: opts, correct, points });
    localStorage.setItem('bank', JSON.stringify(bank));
    alert('Pregunta guardada.');
    location.reload();
}

function renderBank() {
    document.getElementById('bankCount').innerText = bank.length;
    document.getElementById('bankPreview').innerHTML = bank.map(q => 
        `<div style="padding:10px; border-bottom:1px solid #eee;">${q.text.substring(0,50)}... (${q.correct.length} correctas)</div>`
    ).join('');
    updateCheckboxes();
}

function publishExam() {
    const nSingle = parseInt(document.getElementById('qtySingle').value);
    const nMulti = parseInt(document.getElementById('qtyMulti').value);
    const time = parseInt(document.getElementById('timeTotal').value);

    const singles = bank.filter(q => q.type === 'single').sort(() => 0.5 - Math.random()).slice(0, nSingle);
    const multis = bank.filter(q => q.type === 'multiple').sort(() => 0.5 - Math.random()).slice(0, nMulti);
    
    if(singles.length < nSingle || multis.length < nMulti) return alert('No hay suficientes preguntas en el banco.');

    const exam = [...singles, ...multis].sort(() => 0.5 - Math.random()); // Mezclar todo
    localStorage.setItem('activeExam', JSON.stringify(exam));
    localStorage.setItem('examConfig', JSON.stringify({ time: time * 60 }));
    alert('✅ Examen Publicado. Los alumnos pueden ingresar.');
}