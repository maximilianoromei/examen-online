const student = JSON.parse(localStorage.getItem('student'));
if(!student) window.location.href = 'index.html';

const exam = JSON.parse(localStorage.getItem('activeExam') || '[]');
const config = JSON.parse(localStorage.getItem('examConfig') || '{time:2700}');
if(exam.length === 0) { alert('No hay examen activo.'); window.location.href='index.html'; }

document.getElementById('studentDisplay').innerText = student.nombre;
let currentQ = 0;
let answers = {};
let timeLeft = config.time;

// Render Pregunta
function render() {
    const q = exam[currentQ];
    document.getElementById('qCounter').innerText = `${currentQ + 1} / ${exam.length}`;
    const area = document.getElementById('quizArea');
    let html = `<h3>${q.text}</h3>`;
    
    q.options.forEach((opt, idx) => {
        const type = q.type === 'single' ? 'radio' : 'checkbox';
        const name = q.type === 'single' ? 'opt' : `opt_${idx}`;
        html += `<div class="option-card" onclick="selectOpt(this, ${idx}, '${q.type}')">
            <input type="${type}" name="q${currentQ}" value="${idx}"> ${opt}
        </div>`;
    });
    area.innerHTML = html;
    
    document.getElementById('btnSubmit').style.display = currentQ === exam.length - 1 ? 'inline-block' : 'none';
    document.getElementById('btnNext').style.display = currentQ === exam.length - 1 ? 'none' : 'inline-block';
}

window.selectOpt = function(el, idx, type) {
    const input = el.querySelector('input');
    if(type === 'single') {
        document.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
        input.checked = true;
        el.classList.add('selected');
        answers[currentQ] = [idx];
    } else {
        input.checked = !input.checked;
        el.classList.toggle('selected', input.checked);
        if(!answers[currentQ]) answers[currentQ] = [];
        if(input.checked) answers[currentQ].push(idx);
        else answers[currentQ] = answers[currentQ].filter(i => i !== idx);
    }
}

window.nextQ = () => { if(currentQ < exam.length-1) { currentQ++; render(); } };
window.prevQ = () => { if(currentQ > 0) { currentQ--; render(); } };

// Timer
const timerInt = setInterval(() => {
    timeLeft--;
    const m = Math.floor(timeLeft/60);
    const s = timeLeft%60;
    document.getElementById('timer').innerText = `⏱️ ${m}:${s<10?'0'+s:s}`;
    if(timeLeft <= 0) { clearInterval(timerInt); submitExam(); }
}, 1000);

// Enviar
window.submitExam = async function() {
    clearInterval(timerInt);
    if(!confirm('¿Finalizar examen?')) return;

    // Calcular nota y preparar datos
    let totalScore = 0;
    let maxScore = 0;
    const details = exam.map((q, idx) => {
        maxScore += q.points;
        const userAns = answers[idx] || [];
        // Lógica de puntaje parcial/resta
        let score = 0;
        const correctSet = new Set(q.correct);
        const userSet = new Set(userAns);
        
        // Si es single choice
        if(q.type === 'single') {
            score = userAns[0] === q.correct[0] ? q.points : 0;
        } else {
            // Múltiple: Aciertos valen, Errores restan
            let hits = 0, errors = 0;
            userSet.forEach(u => correctSet.has(u) ? hits++ : errors++);
            score = Math.max(0, (hits - errors) * (q.points / q.correct.length));
        }
        totalScore += score;

        // Preparar feedback detallado para Sheets
        return {
            question: q.text,
            studentAnswer: userAns.map(i => q.options[i]),
            correctAnswer: q.correct.map(i => q.options[i]),
            score: score,
            max: q.points
        };
    });

    const finalNote = (totalScore / maxScore * 10).toFixed(2);
    const payload = {
        student: student,
        score: finalNote,
        details: details,
        timestamp: new Date().toISOString()
    };

    // Enviar a Google Sheets
    const GAS_URL = "https://script.google.com/macros/s/AKfycbwsTntMa-p92ydffaJUoBPvnaQhCnrQCiAebDVrDPys2r72rIcNCIHf2pDBxgStEKqEUg/exec"; // <--- CAMBIAR ESTO
    await fetch(GAS_URL, { method: 'POST', mode: 'no-cors', body: JSON.stringify(payload) });
    
    alert('Examen enviado correctamente.');
    window.location.href = 'feedback.html';
}

render();