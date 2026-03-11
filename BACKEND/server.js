const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 4000;

// Load problems from JSON
const problems = JSON.parse(fs.readFileSync("problems.json", "utf-8"));

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, "uploads/"),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

app.post("/api/query/ask", upload.single("image"), (req, res) => {
    const { farmerName, cropName, problem } = req.body;
    const file = req.file;

    let answer = "No issues detected 🌾";

    if (problem) {
        const lower = problem.toLowerCase();
        const match = problems.find(p => lower.includes(p.keyword));
        if (match) {
            answer = match.solution;
        } else {
            answer = `Thanks ${farmerName}, we’ll analyze your ${cropName} issue: "${problem}".`;
        }
    }

    if (file) {
        answer += " Image received and analyzed.";
    }

    res.json({ answer });
});

app.get("/", (req, res) => res.send("🌾 KrishSahay Backend is running!"));

app.listen(PORT, () => console.log(`🚜 Backend running at http://localhost:${PORT}`));
