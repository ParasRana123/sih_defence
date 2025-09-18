import express from "express";
import multer from "multer";
import cors from "cors";
import { create } from "ipfs-http-client";
import fs from "fs";

const app = express();
const upload = multer({ dest: "uploads/" });
app.use(cors());
app.use(express.json());

const client = create({ url: "http://127.0.0.1:5001/api/v0" });

app.post("/upload", upload.single("file"), async (req, res) => {
  try {
    if (req.file) {
      const filePath = req.file.path;
      const fileName = req.file.originalname;

      const data = fs.readFileSync(filePath);
      const result = await client.add({ path: fileName, content: data });

      fs.unlinkSync(filePath);

      return res.json({
        type: "file",
        cid: result.cid.toString(),
        path: result.path,
        size: result.size,
      });
    } else if (req.body.text) {
      const textData = req.body.text;
      const result = await client.add({
        path: "note.txt",
        content: textData,
      });

      return res.json({
        type: "text",
        cid: result.cid.toString(),
        path: result.path,
        size: result.size,
      });
    } else {
      return res.status(400).json({ error: "No file or text provided" });
    }
  } catch (err) {
    console.error("Error uploading to IPFS:", err);
    res.status(500).json({ error: "Upload failed" });
  }
});

app.listen(5000, () =>
  console.log("Server on http://localhost:5000")
);