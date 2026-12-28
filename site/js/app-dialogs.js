// Opens the in-app About and Privacy panels and supports dismissing them from the backdrop.
const dialogBindings = [
  ["about", "about-card"],
  ["privacy", "card"],
];

for (const [buttonId, dialogId] of dialogBindings) {
  const opener = document.getElementById(buttonId);
  const dialog = document.getElementById(dialogId);
  if (!opener || !dialog || typeof dialog.showModal !== "function") continue;

  opener.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
  });

  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
}
