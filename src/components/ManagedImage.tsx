import { useEffect, useState } from "react";
import { getBlob, ref } from "firebase/storage";
import { storage } from "@/lib/firebase";

const allowedImageUrl = (url?: string) => url && (url.startsWith("/assets/") || /^https:\/\//i.test(url)) ? url : "";

export default function ManagedImage({ path, src, alt, ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { path?: string; src?: string }) {
  const [url, setUrl] = useState(allowedImageUrl(src));
  useEffect(() => {
    if (!path || !storage) { setUrl(allowedImageUrl(src)); return; }
    let active = true; let objectUrl = "";
    getBlob(ref(storage, path)).then((blob) => {
      if (!active) return;
      objectUrl = URL.createObjectURL(blob); setUrl(objectUrl);
    }).catch(() => { if (active) setUrl(allowedImageUrl(src)); });
    return () => { active = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [path, src]);
  return url ? <img {...props} src={url} alt={alt ?? ""} /> : <span className="managed-image-placeholder" role="img" aria-label={alt || "Image unavailable"} />;
}
