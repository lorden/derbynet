<link rel="stylesheet" type="text/css" href="css/global.css"/>
<link rel="stylesheet" type="text/css" href="css/theme-modern.css"/>
<script>
// Apply saved theme immediately (before render) to prevent flash of unstyled content.
// Sets class on <html> first (body may not exist yet), then theme-toggle.js ensures
// body gets the class on DOMContentLoaded.
(function() {
  var t = localStorage.getItem('derbynet-theme') || 'classic';
  if (t === 'modern') document.documentElement.classList.add('theme-modern');
})();
</script>
<script src="js/theme-toggle.js"></script>
