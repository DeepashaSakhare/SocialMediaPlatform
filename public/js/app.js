document.addEventListener('DOMContentLoaded', () => {
  const preview = document.querySelector('input[type="file"]');
  if (preview) {
    preview.addEventListener('change', (event) => {
      const file = event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = document.createElement('img');
        img.src = reader.result;
        img.className = 'img-fluid rounded-3 mt-3';
        preview.parentNode.appendChild(img);
      };
      if (file.type.startsWith('image/')) {
        reader.readAsDataURL(file);
      }
    });
  }

  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-mode');
      const isDark = document.body.classList.contains('dark-mode');
      themeToggle.textContent = isDark ? '☀️' : '🌙';
    });
  }
});
