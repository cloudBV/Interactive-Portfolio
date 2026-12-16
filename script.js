// Wait for the page to load before running the script
document.addEventListener('DOMContentLoaded', () => {
  const button = document.getElementById('action-button');
  const message = document.getElementById('message');

  // Add an event listener to the button
  button.addEventListener('click', () => {
    message.textContent = "Thanks for clicking! The page is now interactive.";
  });
});
