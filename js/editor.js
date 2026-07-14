/* =========================================================
   editor.js — logic for editor.html only.

   The trick behind this "editor": a transparent <textarea> sits
   exactly on top of a <pre> that shows the syntax-highlighted
   version of the same text. Every time the user types, we copy
   the textarea's text into the <pre> through PyHighlighter.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  var textarea = document.getElementById('editorInput');
  var highlightBox = document.getElementById('editorHighlight');
  var highlightCode = highlightBox.querySelector('code');
  var lineNumbers = document.getElementById('lineNumbers');
  var snippetSelect = document.getElementById('snippetSelect');
  var resetBtn = document.getElementById('resetBtn');

  // A few ready-made snippets the student can load from the dropdown
  var SNIPPETS = {
    hello: 'print("Hello, World!")\nprint("Welcome to Python.")',
    variables: '# Variables example\nname = "Ahmed"\nage = 15\nheight = 1.72\n\nprint(name)\nprint(age)\nprint(height)',
    conditionals: 'age = 15\n\nif age < 13:\n    print("You are a child")\nelif age < 18:\n    print("You are a teenager")\nelse:\n    print("You are an adult")',
    loops: 'for i in range(1, 6):\n    print("Count:", i)\n\nn = 3\nwhile n > 0:\n    print(n)\n    n = n - 1',
    functions: 'def greet(name):\n    return "Hello, " + name + "!"\n\nprint(greet("Sara"))\n\ndef add(a, b):\n    return a + b\n\nprint(add(4, 7))',
    lists: 'fruits = ["apple", "banana", "mango"]\n\nprint(fruits[0])\nfruits.append("kiwi")\nprint(fruits)\n\nfor fruit in fruits:\n    print(fruit)'
  };

  // Rebuild the colored code and the line-number gutter from the current text
  function render() {
    var code = textarea.value;
    highlightCode.innerHTML = PyHighlighter.highlight(code);

    var lineCount = code.split('\n').length;
    var numbers = [];
    for (var i = 1; i <= lineCount; i++) numbers.push(i);
    lineNumbers.textContent = numbers.join('\n');
  }

  // Keep the highlighted layer and line numbers scrolling with the textarea
  function syncScroll() {
    highlightBox.scrollTop = textarea.scrollTop;
    highlightBox.scrollLeft = textarea.scrollLeft;
    lineNumbers.scrollTop = textarea.scrollTop;
  }

  // Make the Tab key insert 4 spaces instead of jumping to the next control,
  // which is how real code editors behave
  function handleTabKey(event) {
    if (event.key !== 'Tab') return;
    event.preventDefault();

    var start = textarea.selectionStart;
    var end = textarea.selectionEnd;
    textarea.value = textarea.value.substring(0, start) + '    ' + textarea.value.substring(end);
    textarea.selectionStart = textarea.selectionEnd = start + 4;
    render();
  }

  function loadSnippet(key) {
    textarea.value = SNIPPETS[key] || '';
    render();
  }

  textarea.addEventListener('input', render);
  textarea.addEventListener('scroll', syncScroll);
  textarea.addEventListener('keydown', handleTabKey);

  snippetSelect.addEventListener('change', function () {
    loadSnippet(snippetSelect.value);
  });

  resetBtn.addEventListener('click', function () {
    snippetSelect.value = 'hello';
    loadSnippet('hello');
    textarea.focus();
  });

  // Start with the Hello World example already loaded
  loadSnippet('hello');
});
