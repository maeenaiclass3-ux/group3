/* =========================================================
   highlighter.js — a small, from-scratch Python syntax
   highlighter. Used by lessons.js, exercises.js and editor.js
   so all three pages color code the same way.

   How it works: we search the code text with one regular
   expression that looks for (in priority order) comments,
   strings, numbers, keywords, and built-in function names.
   Whichever pattern matches first gets wrapped in a <span>
   with a color class from style.css (.tok-keyword etc).
   ========================================================= */

var PyHighlighter = (function () {

  // Python reserved words
  var KEYWORDS = [
    'def', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not',
    'and', 'or', 'import', 'from', 'as', 'class', 'try', 'except',
    'finally', 'with', 'pass', 'break', 'continue', 'True', 'False',
    'None', 'lambda', 'is', 'global', 'nonlocal', 'yield', 'assert',
    'del', 'raise'
  ].join('|');

  // Common built-in functions
  var BUILTINS = [
    'print', 'len', 'range', 'input', 'int', 'str', 'float', 'list',
    'dict', 'set', 'tuple', 'bool', 'type', 'sum', 'min', 'max',
    'sorted', 'enumerate', 'zip', 'map', 'filter', 'open', 'abs', 'round'
  ].join('|');

  // One combined pattern; group order = priority when things overlap
  var TOKEN_REGEX = new RegExp(
    '(#.*$)' +                                                     // 1: comment
    '|("""[\\s\\S]*?"""|\'\'\'[\\s\\S]*?\'\'\'' +                  // 2: triple-quoted string
    '|"(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\')' +           //    or single/double-quoted string
    '|(\\b\\d+\\.?\\d*\\b)' +                                      // 3: number
    '|(\\b(?:' + KEYWORDS + ')\\b)' +                              // 4: keyword
    '|(\\b(?:' + BUILTINS + ')\\b)',                                // 5: built-in function
    'gm'
  );

  // Escape HTML-sensitive characters first so raw code is safe to inject
  function escapeHtml(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlight(code) {
    var escaped = escapeHtml(code);

    return escaped.replace(TOKEN_REGEX, function (match, comment, string, number, keyword, builtin) {
      if (comment) return '<span class="tok-comment">' + comment + '</span>';
      if (string) return '<span class="tok-string">' + string + '</span>';
      if (number) return '<span class="tok-number">' + number + '</span>';
      if (keyword) return '<span class="tok-keyword">' + keyword + '</span>';
      if (builtin) return '<span class="tok-builtin">' + builtin + '</span>';
      return match;
    });
  }

  // Public API: PyHighlighter.highlight(code)
  return { highlight: highlight };
})();
