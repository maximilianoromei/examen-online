// Bloquear clic derecho
document.addEventListener('contextmenu', e => e.preventDefault());
// Bloquear atajos de teclado (Ctrl+C, Ctrl+V, F12, etc)
document.addEventListener('keydown', function(e) {
    if ((e.ctrlKey || e.metaKey) && ['c','v','a','u','p'].includes(e.key.toLowerCase())) e.preventDefault();
    if (e.key === 'F12' || (e.ctrlKey && e.shiftKey && ['I','J'].includes(e.key))) e.preventDefault();
});