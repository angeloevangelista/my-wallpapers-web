const fs = require("fs");
const path = require("path");

const projectName = "gallery-web";
const projectPath = path.join(process.cwd(), projectName);

const files = {
  "package.json": `{
  "name": "my-wallpaper-gallery",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "axios": "^1.6.7",
    "react": "^18.3.0",
    "react-dom": "^18.3.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.0.0",
    "vite": "^5.0.0"
  }
}`,
  "vite.config.js": `import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()]
})`,
  "index.html": `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Wallpaper Gallery</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>`,

  "src/main.jsx": `import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)`,

  "src/App.jsx": `import { useState } from "react";
import FolderTabs from "./components/FolderTabs";
import Gallery from "./components/Gallery";

export default function App() {
  const [folder, setFolder] = useState("wallpapers");

  return (
    <div className="container">
      <h1>My Wallpapers</h1>

      <FolderTabs current={folder} onChange={setFolder} />

      <Gallery folder={folder} />
    </div>
  );
}`,

  "src/styles.css": `body {
  margin: 0;
  background: #f2f2f2;
  font-family: system-ui, sans-serif;
  color: #333;
}
h1 {
  text-align: center;
  margin-top: 20px;
}
.container {
  max-width: 1200px;
  margin: auto;
  padding: 20px;
}
.gallery-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}
.image-card {
  background: white;
  border-radius: 10px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  cursor: pointer;
  transition: 0.2s;
}
.image-card:hover { transform: scale(1.03); }
.image-card img { width: 100%; height: auto; }
.filename {
  text-align: center;
  padding: 8px;
  font-size: 14px;
  color: #555;
  background: #fafafa;
  border-top: 1px solid #eee;
}
.folder-tabs { text-align: center; margin-bottom: 20px; }
.folder-btn {
  margin: 0 8px;
  padding: 8px 14px;
  font-weight: bold;
  border-radius: 6px;
  background: #555;
  color: white;
  border: none;
  cursor: pointer;
}
.folder-btn.active { background: #007bff; }
.filter-box { display: flex; justify-content: center; margin-bottom: 20px; }
.filter-input { width: 260px; padding: 10px; border-radius: 8px; border: 1px solid #ccc; }
.modal-bg {
  position: fixed; top:0; left:0; width:100%; height:100%; background: rgba(0,0,0,0.85);
  display:flex; justify-content:center; align-items:center;
}
.modal-img {
  max-width:90%; max-height:90%; border-radius:8px; box-shadow:0 4px 16px rgba(0,0,0,0.4);
}`,

  "src/api/github.js": `import axios from "axios";

const OWNER = "angeloevangelista";
const REPO = "my-wallpapers";

export const fetchImagesFromFolder = async (folder) => {
  const url = \`https://api.github.com/repos/\${OWNER}/\${REPO}/contents/\${folder}\`;
  try {
    const response = await axios.get(url);
    return response.data.filter(file =>
      file.name.match(/\\.(jpg|jpeg|png|gif|bmp|webp)$/i)
    );
  } catch (err) {
    console.error("GitHub fetch failed:", err);
    return [];
  }
};`,

  "src/components/FolderTabs.jsx": `export default function FolderTabs({ current, onChange }) {
  const folders = ["wallpapers", "rejected"];
  return (
    <div className="folder-tabs">
      {folders.map(folder => (
        <button
          key={folder}
          className={\`folder-btn \${current===folder?"active":""}\`}
          onClick={()=>onChange(folder)}
        >
          {folder.toUpperCase()}
        </button>
      ))}
    </div>
  );
}`,

  "src/components/ImageModal.jsx": `export default function ImageModal({ src, onClose }) {
  if (!src) return null;
  return (
    <div className="modal-bg" onClick={onClose}>
      <img src={src} className="modal-img"/>
    </div>
  );
}`,

  "src/components/Gallery.jsx": `import { useState, useEffect } from "react";
import { fetchImagesFromFolder } from "../api/github";
import ImageModal from "./ImageModal";

export default function Gallery({ folder }) {
  const [images, setImages] = useState([]);
  const [filter, setFilter] = useState("");
  const [modalImg, setModalImg] = useState(null);

  useEffect(() => {
    const load = async () => {
      const files = await fetchImagesFromFolder(folder);
      setImages(files);
    };
    load();
  }, [folder]);

  const filtered = images.filter(img => img.name.toLowerCase().includes(filter.toLowerCase()));

  return (
    <>
      <div className="filter-box">
        <input
          className="filter-input"
          placeholder="Search images..."
          value={filter}
          onChange={e=>setFilter(e.target.value)}
        />
      </div>

      <div className="gallery-grid">
        {filtered.map(file=>(
          <div key={file.sha} className="image-card" onClick={()=>setModalImg(file.download_url)}>
            <img src={file.download_url}/>
            <div className="filename">{file.name}</div>
          </div>
        ))}
      </div>

      <ImageModal src={modalImg} onClose={()=>setModalImg(null)}/>
    </>
  );
}`,
};

// helper to create dirs recursively
const ensureDir = (dir) => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
};

for (const filePath in files) {
  const fullPath = path.join(projectPath, filePath);
  ensureDir(path.dirname(fullPath));
  fs.writeFileSync(fullPath, files[filePath]);
}
