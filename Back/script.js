const searchInput = document.getElementById("searchInput");
const deleteBtn = document.getElementById("deleteBtn");
const confirmModal = document.getElementById("confirmModal");
const confirmDelete = document.getElementById("confirmDelete");
const cancelDelete = document.getElementById("cancelDelete");
const editor = document.getElementById("editor");
const saveBtn = document.getElementById("saveBtn");
const notesList = document.getElementById("notesList");
const newNoteBtn = document.getElementById("newNoteBtn");
const darkModeToggle = document.getElementById("darkModeToggle");
const noteTitleInput = document.getElementById("noteTitle");

let notes = JSON.parse(localStorage.getItem("notes")) || [];
let currentNoteIndex = null;
let noteCounter = notes.length;

/* ---------- Formatting ---------- */
function formatText(command, value = null) {
    document.execCommand(command, false, value);
}

/* ---------- Save Note ---------- */
saveBtn.addEventListener("click", () => {
    let title = noteTitleInput.value.trim();
    const content = editor.innerHTML;

    if (content.trim() === "") return;

    if (title === "") {
        noteCounter++;
        title = "note" + noteCounter;
    }

    if (currentNoteIndex !== null) {
        // Editing existing note
        notes[currentNoteIndex] = { title, content };
    } else {
        // New note
        notes.push({ title, content });
    }

    localStorage.setItem("notes", JSON.stringify(notes));

    // Download as txt file
    const blob = new Blob([editor.innerText], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = title + ".txt";
    link.click();

    renderNotes();

    // Reset editor
    editor.innerHTML = "";
    noteTitleInput.value = "";
    currentNoteIndex = null;
});

/* ---------- Render Sidebar ---------- */
function renderNotes(filter = "") {
    notesList.innerHTML = "";

    notes.forEach((note, index) => {
        if (note.title.toLowerCase().includes(filter.toLowerCase())) {

            const li = document.createElement("li");
            li.textContent = note.title;
            li.dataset.index = index;

            li.addEventListener("click", () => {
                editor.innerHTML = note.content;
                noteTitleInput.value = note.title;
                currentNoteIndex = index;
            });

            addSwipeToDelete(li, index);

            notesList.appendChild(li);
        }
    });
}

renderNotes();

/* ---------- New Note ---------- */
newNoteBtn.addEventListener("click", () => {
    editor.innerHTML = "";
    noteTitleInput.value = "";
    currentNoteIndex = null;
});

/* ---------- Dark Mode Persistent ---------- */

// Load saved theme on startup
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark");
    darkModeToggle.checked = true;
}

// Toggle and save preference
darkModeToggle.addEventListener("change", () => {
    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {
        localStorage.setItem("theme", "dark");
    } else {
        localStorage.setItem("theme", "light");
    }
});

/* ---------- Delete Logic ---------- */

// Open modal
deleteBtn.addEventListener("click", () => {
    if (currentNoteIndex === null) return;
    confirmModal.style.display = "flex";
});

// Cancel delete
cancelDelete.addEventListener("click", () => {
    confirmModal.style.display = "none";
});

// Confirm delete
confirmDelete.addEventListener("click", () => {
    if (currentNoteIndex !== null) {
        notes.splice(currentNoteIndex, 1);
        localStorage.setItem("notes", JSON.stringify(notes));

        editor.innerHTML = "";
        noteTitleInput.value = "";
        currentNoteIndex = null;

        renderNotes();
    }

    confirmModal.style.display = "none";
});

searchInput.addEventListener("input", (e) => {
    renderNotes(e.target.value);
});

function addSwipeToDelete(element, index) {
    let startX = 0;
    let currentX = 0;
    let isSwiping = false;

    element.addEventListener("touchstart", (e) => {
        startX = e.touches[0].clientX;
        isSwiping = true;
    });

    element.addEventListener("touchmove", (e) => {
        if (!isSwiping) return;

        currentX = e.touches[0].clientX;
        let diff = currentX - startX;

        if (diff < 0) { // Swipe left only
            element.style.transform = `translateX(${diff}px)`;
            element.style.background = "#ffebee";
        }
    });

    element.addEventListener("touchend", () => {
        let diff = currentX - startX;

        if (diff < -100) { // If swiped enough
            notes.splice(index, 1);
            localStorage.setItem("notes", JSON.stringify(notes));
            renderNotes(searchInput.value);

            if (currentNoteIndex === index) {
                editor.innerHTML = "";
                noteTitleInput.value = "";
                currentNoteIndex = null;
            }
        } else {
            element.style.transform = "translateX(0)";
            element.style.background = "";
        }

        isSwiping = false;
    });
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/service-worker.js")
    .then(() => console.log("Service Worker Registered"))
    .catch(err => console.log("SW registration failed:", err));
}