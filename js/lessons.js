/* =========================================================
   lessons.js — logic for lessons.html only:
   1) switch between Beginner / Intermediate / Advanced panels
   2) run every code block through the shared syntax highlighter
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  // ---- 1. Level tab switching ----
  var tabs = document.querySelectorAll('.level-tab');
  var panels = document.querySelectorAll('[data-level-panel]');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var level = tab.getAttribute('data-level');

      // Update which tab button looks "active"
      tabs.forEach(function (t) { t.classList.remove('active'); });
      tab.classList.add('active');

      // Show only the panel whose id matches the clicked level
      panels.forEach(function (panel) {
        panel.classList.toggle('active', panel.id === level);
      });
    });
  });

  // ---- 2. Apply syntax highlighting to every <pre class="code-block"><code> ----
  document.querySelectorAll('.code-block code').forEach(function (block) {
    block.innerHTML = PyHighlighter.highlight(block.textContent);
  });
});
