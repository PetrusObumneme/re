// === CONFIG ===
// Replace this with your Formspree endpoint or your own API endpoint.
// Example Formspree endpoint: "https://formspree.io/f/abcd1234"
const FORMSPREE_ENDPOINT = "https://formspree.io/f/mgvnkpvz"; // <<-- REPLACE THIS

// If you later add a backend, change the endpoint to e.g., '/api/submit'

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('reportForm');
  const fileInput = document.getElementById('evidence');
  const fileList = document.getElementById('fileList');
  const status = document.getElementById('status');
  const submitBtn = document.getElementById('submitBtn');
  const clearBtn = document.getElementById('clearBtn');

  document.getElementById('year').textContent = new Date().getFullYear();

  clearBtn.addEventListener('click', () => {
    form.reset();
    fileList.innerHTML = '';
    status.innerHTML = '';
  });

  fileInput.addEventListener('change', () => {
    fileList.innerHTML = '';
    const files = Array.from(fileInput.files).slice(0, 5);
    files.forEach((f) => {
      const div = document.createElement('div');
      div.textContent = `${f.name} — ${(f.size / 1024 / 1024).toFixed(2)} MB`;
      fileList.appendChild(div);
    });
    if (fileInput.files.length > 5) {
      const warn = document.createElement('div');
      warn.style.color = '#b45309';
      warn.style.fontSize = '13px';
      warn.textContent = 'Only first 5 files will be uploaded.';
      fileList.appendChild(warn);
    }
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.innerHTML = '';
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';

    if (!document.getElementById('consent').checked) {
      status.innerHTML = '<span class="err">Please give consent before submitting.</span>';
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit report';
      return;
    }

    // Build FormData
    const fd = new FormData(form);
    const files = Array.from(fileInput.files).slice(0, 5);
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f.size > 5 * 1024 * 1024) {
        status.innerHTML = '<span class="err">One or more files exceed 5MB. Remove large files and try again.</span>';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Submit report';
        return;
      }
      fd.append('evidence', f, f.name);
    }

    try {
      if (FORMSPREE_ENDPOINT.includes('YOUR_FORMSPREE_ENDPOINT')) {
        throw new Error('Formspree endpoint not configured. Replace FORMSPREE_ENDPOINT in script.js with your endpoint.');
      }

      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: fd,
        headers: { 'Accept': 'application/json' }
      });

      if (res.ok) {
        status.innerHTML = '<span class="ok">Submitted — we will contact you. Check the email you provided for our message.</span>';
        form.reset();
        fileList.innerHTML = '';
      } else {
        const j = await res.json().catch(() => null);
        const errMsg = j && j.error ? j.error : 'Submission failed. Try again later.';
        status.innerHTML = `<span class="err">${errMsg}</span>`;
      }
    } catch (err) {
      status.innerHTML = `<span class="err">${err.message || 'Error sending form.'}</span>`;
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit report';
    }
  });
});
