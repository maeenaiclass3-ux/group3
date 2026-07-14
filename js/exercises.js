/* =========================================================
   exercises.js — logic for exercises.html only:
   1) toggle each exercise's solution code block open/closed
   2) run every solution through the shared syntax highlighter
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  // ---- Highlight every solution's code first ----
  document.querySelectorAll('.solution code').forEach(function (block) {
    block.innerHTML = PyHighlighter.highlight(block.textContent);
  });

  // ---- "Show Solution" / "Hide Solution" buttons ----
  // Each button lives right before its <pre class="solution"> block,
  // so we can find the matching solution using nextElementSibling.
  document.querySelectorAll('.toggle-solution').forEach(function (button) {
    button.addEventListener('click', function () {
      var solution = button.nextElementSibling;
      var isHidden = solution.classList.toggle('hidden');
      button.textContent = isHidden ? 'Show Solution' : 'Hide Solution';
    });
  });
});
