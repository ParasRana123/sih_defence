import React, { useState } from "react";

function UploadComponent() {
  const [file, setFile] = useState(null);
  const [text, setText] = useState("");
  const [cid, setCid] = useState("");

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleUploadFile = async () => {
    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://localhost:5000/upload", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    setCid(data.cid);
  };

  const handleUploadText = async () => {
    const res = await fetch("http://localhost:5000/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    const data = await res.json();
    setCid(data.cid);
  };

  return (
    <div>
      <h2>Upload to IPFS</h2>

      {/* File upload */}
      <input type="file" onChange={handleFileChange} />
      <button onClick={handleUploadFile}>Upload File</button>

      <br />
      <br />

      {/* Text upload */}
      <textarea
        rows="4"
        cols="50"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type your incident details..."
      />
      <br />
      <button onClick={handleUploadText}>Upload Text</button>

      {cid && (
        <p>
          ✅ Uploaded! CID: <strong>{cid}</strong> <br />
          View:{" "}
          <a
            href={`https://ipfs.io/ipfs/${cid}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            https://ipfs.io/ipfs/{cid}
          </a>
        </p>
      )}
    </div>
  );
}

export default UploadComponent;
