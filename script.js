const STORAGE_KEY = "notes-app.notes";

const form = document.getElementById("note-form");
const textBox = document.getElementById("note-text");
const list = document.getElementById("note-list");
const emptyMessage = document.getElementById("empty-message");
const errorMessage = document.getElementById("error-message");
const offlineMessage = document.getElementById("offline-message");

// Notes are saved as a list of strings, newest first.
function loadNotes() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved === null) return [];
  const notes = JSON.parse(saved);
  if (!Array.isArray(notes)) throw new Error("Saved notes are not a list");
  return notes;
}

function showNotes(notes) {
  const items = notes.map((note) => {
    const item = document.createElement("li");
    item.textContent = note; // Plain text, so typed HTML cannot run.
    return item;
  });
  list.replaceChildren(...items);
  emptyMessage.hidden = notes.length > 0;
}

function showError(text) {
  errorMessage.textContent = text;
  errorMessage.hidden = text === "";
}

function refresh() {
  try {
    showNotes(loadNotes());
  } catch (error) {
    console.error(error);
    showError("Your saved notes could not be read.");
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = textBox.value.trim();
  textBox.focus();
  if (text === "") return;

  try {
    // Read again first, in case another tab added a note.
    const notes = [text, ...loadNotes()];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    showNotes(notes);
    textBox.value = "";
    showError("");
  } catch (error) {
    console.error(error);
    showError("This note could not be saved. Your text is still in the box.");
  }
});

// Keep the list up to date when another tab changes it.
window.addEventListener("storage", refresh);

function updateOfflineMessage() {
  offlineMessage.hidden = navigator.onLine;
}

window.addEventListener("online", updateOfflineMessage);
window.addEventListener("offline", updateOfflineMessage);

refresh();
updateOfflineMessage();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(console.error);
}
