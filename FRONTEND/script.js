const chatBox = document.getElementById("chatBox");
const fileInput = document.getElementById("fileUpload");

function addMessage(text, sender) {
    const div = document.createElement("div");
    div.className = "message " + sender;
    div.innerText = text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function sendMessage() {
    const input = document.getElementById("userInput");
    const text = input.value.trim();
    const file = fileInput.files[0];

    if (!text && !file) return;

    if (text) addMessage(text, "user");
    input.value = "";

    addMessage("Analyzing... 🌱", "bot");

    const formData = new FormData();
    formData.append("farmerName", "Farmer");
    formData.append("cropName", "Unknown");
    if (text) formData.append("problem", text);
    if (file) formData.append("image", file);

    fetch("http://localhost:4000/api/query/ask", {
        method: "POST",
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        chatBox.lastChild.innerText = data.answer || "No issues detected 🌾";
        fileInput.value = "";
    })
    .catch(err => {
        console.error("Fetch error:", err);
        chatBox.lastChild.innerText = "Server error.";
    });
}

// File upload preview
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    const msg = document.createElement("div");
    msg.className = "message user";

    if (file.type.startsWith("image/")) {
        const imgURL = URL.createObjectURL(file);
        msg.innerHTML = `📎 ${file.name}<div class="attachment">Uploaded</div><img src="${imgURL}" width="120" style="margin-top:5px;border-radius:6px;">`;
    } else {
        msg.innerHTML = `📎 ${file.name}<div class="attachment">Uploaded</div>`;
    }

    chatBox.appendChild(msg);
    addMessage("File received. Analyzing field disease... 🌾", "bot");
});

// Voice assistant
function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Voice input not supported");

    const recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();
    recognition.onstart = () => addMessage("🎤 Listening...", "bot");
    recognition.onresult = (event) => document.getElementById("userInput").value = event.results[0][0].transcript;
    recognition.onerror = (event) => alert("Voice recognition error: " + event.error);
}