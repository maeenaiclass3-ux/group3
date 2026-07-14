/* =========================================================
   contact.js — logic for contact.html only:
   simple client-side validation for the contact form.

   Note: this site is plain static files with no backend server,
   so the form cannot actually send an email. Submitting it just
   validates the fields and shows a confirmation message — that's
   intentional, and clearly labeled in the success message too.
   ========================================================= */

document.addEventListener('DOMContentLoaded', function () {

  var form = document.getElementById('contactForm');
  var nameInput = document.getElementById('nameInput');
  var emailInput = document.getElementById('emailInput');
  var messageInput = document.getElementById('messageInput');
  var successBox = document.getElementById('formSuccess');

  // A simple (not perfect, but good enough for teaching) email pattern:
  // something@something.something
  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function showError(input, errorId, message) {
    input.classList.toggle('invalid', Boolean(message));
    document.getElementById(errorId).textContent = message || '';
  }

  function validate() {
    var isValid = true;

    if (nameInput.value.trim().length < 2) {
      showError(nameInput, 'nameError', 'Please enter your name.');
      isValid = false;
    } else {
      showError(nameInput, 'nameError', '');
    }

    if (!EMAIL_PATTERN.test(emailInput.value.trim())) {
      showError(emailInput, 'emailError', 'Please enter a valid email address.');
      isValid = false;
    } else {
      showError(emailInput, 'emailError', '');
    }

    if (messageInput.value.trim().length < 10) {
      showError(messageInput, 'messageError', 'Message should be at least 10 characters.');
      isValid = false;
    } else {
      showError(messageInput, 'messageError', '');
    }

    return isValid;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault(); // stop the browser from trying to send the form anywhere
    successBox.classList.add('hidden');

    if (validate()) {
      successBox.classList.remove('hidden');
      form.reset();
    }
  });
});
