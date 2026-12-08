import fs from "node:fs";
import path from "node:path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import { componentTagger } from "lovable-tagger";

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function localWarehouseImagePlugin(): Plugin {
  return {
    name: "local-warehouse-image-save",
    configureServer(server) {
      server.middlewares.use("/__dev/save-warehouse-image", (req, res, next) => {
        if (req.method !== "POST") return next();
        let totalBytes = 0;
        const chunks: Buffer[] = [];
        const maxBodyBytes = 16 * 1024 * 1024;
        req.on("data", (chunk: Buffer) => {
          totalBytes += chunk.length;
          if (totalBytes > maxBodyBytes) {
            res.statusCode = 413;
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify({ error: "Image payload too large." }));
            req.destroy();
            return;
          }
          chunks.push(chunk);
        });
        req.on("end", () => {
          void (async () => {
            try {
              const payload = JSON.parse(Buffer.concat(chunks).toString("utf8")) as {
                mimeType?: string;
                dataBase64?: string;
                remoteUrl?: string;
                sourceKey?: string;
              };
              const targetDir = path.resolve(__dirname, "public", "images", "warehouse");
              const cacheDir = path.resolve(__dirname, "node_modules", ".vite");
              const mapPath = path.join(cacheDir, "warehouse-saved.json");
              let savedMap: Record<string, string> = {};
              try {
                if (fs.existsSync(mapPath)) {
                  savedMap = JSON.parse(fs.readFileSync(mapPath, "utf8")) as Record<string, string>;
                }
              } catch {
                savedMap = {};
              }

              if (payload.sourceKey && savedMap[payload.sourceKey]) {
                const existingFile = path.join(targetDir, savedMap[payload.sourceKey]);
                if (fs.existsSync(existingFile)) {
                  res.setHeader("Content-Type", "application/json");
                  res.statusCode = 200;
                  res.end(
                    JSON.stringify({
                      fileName: savedMap[payload.sourceKey],
                      publicPath: `/images/warehouse/${savedMap[payload.sourceKey]}`,
                      alreadySaved: true,
                    }),
                  );
                  return;
                }
              }

              let ext = payload.mimeType ? MIME_TO_EXT[payload.mimeType] : undefined;
              let buffer: Buffer | null = null;

              if (typeof payload.dataBase64 === "string" && payload.dataBase64.length > 0 && ext) {
                buffer = Buffer.from(payload.dataBase64, "base64");
              } else if (
                typeof payload.remoteUrl === "string"
                && payload.remoteUrl.startsWith("https://firebasestorage.googleapis.com/")
              ) {
                const remoteRes = await fetch(payload.remoteUrl);
                if (!remoteRes.ok) {
                  res.statusCode = 400;
                  res.setHeader("Content-Type", "application/json");
                  res.end(JSON.stringify({ error: "Could not download remote image." }));
                  return;
                }
                const contentType = remoteRes.headers.get("content-type")?.split(";")[0].trim() ?? "";
                ext = MIME_TO_EXT[contentType] ?? ext;
                if (!ext) {
                  res.statusCode = 400;
                  res.setHeader("Content-Type", "application/json");
                  res.end(JSON.stringify({ error: "Unsupported remote image content type." }));
                  return;
                }
                buffer = Buffer.from(await remoteRes.arrayBuffer());
              }

              if (!ext || !buffer || !buffer.length || buffer.length > 10 * 1024 * 1024) {
                res.statusCode = 400;
                res.setHeader("Content-Type", "application/json");
                res.end(JSON.stringify({ error: "Invalid image payload." }));
                return;
              }

              fs.mkdirSync(targetDir, { recursive: true });
              const existing = fs.readdirSync(targetDir);
              let maxIndex = -1;
              for (const entry of existing) {
                const match = /^photo-(\d+)\.(webp|png|jpe?g|gif)$/i.exec(entry);
                if (match) {
                  const idx = Number.parseInt(match[1], 10);
                  if (idx > maxIndex) maxIndex = idx;
                }
              }
              const nextFileName = `photo-${String(maxIndex + 1).padStart(2, "0")}.${ext}`;
              const targetPath = path.join(targetDir, nextFileName);
              fs.writeFileSync(targetPath, buffer);

              if (payload.sourceKey) {
                savedMap[payload.sourceKey] = nextFileName;
                fs.mkdirSync(cacheDir, { recursive: true });
                fs.writeFileSync(mapPath, JSON.stringify(savedMap, null, 2));
              }

              res.setHeader("Content-Type", "application/json");
              res.statusCode = 200;
              res.end(JSON.stringify({ fileName: nextFileName, publicPath: `/images/warehouse/${nextFileName}` }));
            } catch {
              res.statusCode = 500;
              res.setHeader("Content-Type", "application/json");
              res.end(JSON.stringify({ error: "Failed to save image to project folder." }));
            }
          })();
        });
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
    hmr: {
      overlay: false,
    },
  },
  optimizeDeps: {
    entries: ["index.html"],
  },
  plugins: [react(), mode === "development" && componentTagger(), mode === "development" && localWarehouseImagePlugin()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules/@firebase/firestore") || id.includes("node_modules/firebase/firestore")) return "vendor-firestore";
          if (id.includes("node_modules/@firebase/auth") || id.includes("node_modules/firebase/auth")) return "vendor-auth";
          if (id.includes("node_modules/@firebase/storage") || id.includes("node_modules/firebase/storage")) return "vendor-storage";
          if (id.includes("node_modules/firebase") || id.includes("node_modules/@firebase")) return "vendor-firebase";
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react-router-dom") || id.includes("node_modules/react/")) {
            return "vendor-react";
          }
          if (id.includes("node_modules/three")) return "vendor-three";
          if (id.includes("node_modules/gsap")) return "vendor-gsap";
          if (id.includes("node_modules/lucide-react")) return "vendor-icons";
        },
      },
    },
  },
}));
