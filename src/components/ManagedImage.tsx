import { useEffect, useState } from "react";
import { getDownloadURL, ref } from "firebase/storage";
import { storage } from "@/lib/firebase";

const allowedImageUrl = (url?: string) => (url && (url.startsWith("/assets/") || url.startsWith("/images/") || /^https:\/\//i.test(url)) ? url : "");
const downloadUrlCache = new Map<string, Promise<string>>();

function getCachedDownloadUrl(path: string): Promise<string> {
  const existing = downloadUrlCache.get(path);
  if (existing) return existing;
  if (!storage) return Promise.reject(new Error("Storage unavailable"));
  const request = getDownloadURL(ref(storage, path));
  request.catch(() => {
    downloadUrlCache.delete(path);
  });
  downloadUrlCache.set(path, request);
  return request;
}

export default function ManagedImage({ path, src, alt, decoding = "async", ...props }: React.ImgHTMLAttributes<HTMLImageElement> & { path?: string; src?: string }) {
  const [url, setUrl] = useState(() => allowedImageUrl(src));

  useEffect(() => {
    if (!path || !storage) {
      setUrl(allowedImageUrl(src));
      return;
    }
    let active = true;
    getCachedDownloadUrl(path)
      .then((resolvedUrl) => {
        if (active) setUrl(resolvedUrl);
      })
      .catch(() => {
        if (active) setUrl(allowedImageUrl(src));
      });
    return () => { active = false; };
  }, [path, src]);

  return url
    ? <img {...props} src={url} alt={alt ?? ""} decoding={decoding} />
    : <span className="managed-image-placeholder" role="img" aria-label={alt || "Image unavailable"} />;
}
