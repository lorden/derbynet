// Theme toggle: switches between 'classic' and 'modern' themes.
// Theme preference is stored in localStorage.
// This script is vanilla JS (no jQuery dependency) so it can be loaded early.

document.addEventListener('DOMContentLoaded', function() {
  var current_theme = localStorage.getItem('derbynet-theme') || 'classic';

  // Ensure body class matches
  apply_theme(current_theme);

  // Insert toggle button into the banner if one exists
  var banner = document.querySelector('.banner');
  if (banner) {
    var btn = document.createElement('button');
    btn.id = 'theme-toggle';
    btn.textContent = current_theme === 'modern' ? 'Classic' : 'Racing';
    btn.addEventListener('click', toggle_theme);
    banner.appendChild(btn);
  }
});

function apply_theme(theme) {
  var body = document.body;
  var html = document.documentElement;
  if (theme === 'modern') {
    body.classList.add('theme-modern');
    html.classList.add('theme-modern');
  } else {
    body.classList.remove('theme-modern');
    html.classList.remove('theme-modern');
  }
}

function toggle_theme() {
  var current = localStorage.getItem('derbynet-theme') || 'classic';
  var next = current === 'modern' ? 'classic' : 'modern';

  localStorage.setItem('derbynet-theme', next);
  apply_theme(next);

  // Button label shows what you'll switch TO
  var btn = document.getElementById('theme-toggle');
  if (btn) {
    btn.textContent = next === 'modern' ? 'Classic' : 'Racing';
  }
}
