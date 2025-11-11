// Configuración: actualiza aquí si cambian los endpoints o la contraseña
const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbzbRmu_OtbfEwATrTYgtSWcc4eefhGkRLp4I452JwIDZIYg_nJmoqXFXrP6ZLqH60fmmQ/exec';
const REQUIRED_PASSWORD = 'example1234';
const SHEET_PUB_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRSzLogq8JGSLo-Z9UvsEMcr4SlcYjcQDUZCqUX5V-UT7iugGcZUfcqhWrfQud38lj_7NikaOkXydUJ/pubhtml?widget=true&headers=true';

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('uploadForm');
  const msg = document.getElementById('message');
  const iframe = document.getElementById('sheetFrame');

  // Ensure iframe uses provided (or updated) published URL
  iframe.src = SHEET_PUB_URL;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    msg.textContent = '';
    const name = document.getElementById('studentName').value.trim();
    const subject = document.getElementById('subject').value.trim();
    const link = document.getElementById('projectLink').value.trim();
    const password = document.getElementById('password').value;

    // Validaciones
    if (!name || !subject || !link || !password) {
      msg.textContent = '❌ Todos los campos son obligatorios.';
      return;
    }

    if (password !== REQUIRED_PASSWORD) {
      msg.textContent = '❌ Contraseña incorrecta';
      return;
    }

    // Fecha en formato dd/mm/yyyy hh:mm:ss
    const now = new Date();
    const pad = (n) => n.toString().padStart(2,'0');
    const formattedDate = `${pad(now.getDate())}/${pad(now.getMonth()+1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;

    // Preparar payload application/x-www-form-urlencoded
    const payload = new URLSearchParams();
    payload.append('studentName', name);
    payload.append('subject', subject);
    payload.append('projectLink', link);
    payload.append('timestamp', formattedDate);
    // Si tu Apps Script requiere un parámetro específico para distinguir acción, agrega uno aquí, p.ej. 'action':'add'
    // payload.append('action','add');

    try {
      // fetch con application/x-www-form-urlencoded — evita cabeceras no-simples para prevenir preflight
      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        cache: 'no-cache',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8'
        },
        body: payload.toString()
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error('Error en servidor: ' + response.status + ' — ' + text);
      }

      // Asumimos que el Apps Script escribió la fila correctamente
      msg.textContent = '✅ Trabajo subido con éxito';

      // Limpiar formulario
      form.reset();

      // Forzar recarga del iframe para que se actualice (si la hoja pública se actualiza inmediatamente)
      // Añadimos un pequeño retardo para dar tiempo al Apps Script a escribir
      setTimeout(()=> {
        // reload by changing src (with timestamp to force cache-bypass)
        iframe.src = SHEET_PUB_URL + '&_=' + new Date().getTime();
      }, 800);

    } catch (err) {
      console.error(err);
      // Si hay problema de CORS o network, mostramos mensaje claro
      msg.textContent = '❌ Error al enviar: ' + err.message;
    }
  });
});
