import express from "express";
import multer from "multer";
import cors from "cors";
import { create } from "ipfs-http-client";

const app = express();
const upload = multer({ dest: "uploads/" });
app.use(cors());

const client = create({ url: "http://127.0.0.1:5001/api/v0" });

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    const filePath = req.file.path;
    const fileName = req.file.originalname;

    const fs = await import("fs");
    const data = fs.readFileSync(filePath);

    const result = await client.add({ path: fileName, content: data });

    fs.unlinkSync(filePath);

    res.json({
      cid: result.cid.toString(),
      path: result.path,
      size: result.size,
    });
  } catch (err) {
    console.error("Error uploading to IPFS:", err);
    res.status(500).json({ error: "Upload failed" });
  }
});

app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));