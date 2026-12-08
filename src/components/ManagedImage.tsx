import { useEffect, useState } from "react";
import { getDownloadURL, ref } from "firebase/storage";
import { firebaseConfigured, storage } from "@/lib/firebase";
import { localFallbackPhotoFor, OFFLINE_FALLBACK_PHOTO } from "@/lib/warehousePhotos";

const allowedImageUrl = (url?: string) =>
  url && (url.startsWith("/assets/") || url.startsWith("/images/") || url.startsWith("/frames/") || /^https:\/\//i.test(url)) ? url : "";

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

function resolveInitialUrl(src?: string, fallbackSrc?: string): string {
  const safe = allowedImageUrl(src);
  if (
    safe &&
    import.meta.env.MODE !== "test" &&
    !firebaseConfigured &&
    /^\/images\/warehouse\/photo-(?!00\.png$)/i.test(safe)
  ) {
    return fallbackSrc || localFallbackPhotoFor(safe);
  }
  return safe;
}

export default function ManagedImage({
  path,
  src,
  fallbackSrc,
  alt,
  decoding = "async",
  onError,
  ...props
}: React.ImgHTMLAttributes<HTMLImageElement> & {
  path?: string;
  src?: string;
  fallbackSrc?: string;
}) {
  const [url, setUrl] = useState(() => resolveInitialUrl(src, fallbackSrc));
  const [fallbackUsed, setFallbackUsed] = useState(false);

  useEffect(() => {
    setFallbackUsed(false);
    const initial = resolveInitialUrl(src, fallbackSrc);
    if (!path || !storage) {
      setUrl(initial);
      return;
    }
    let active = true;
    getCachedDownloadUrl(path)
      .then((resolvedUrl) => {
        if (active) setUrl(resolvedUrl);
      })
      .catch(() => {
        if (active) setUrl(initial);
      });
    return () => {
      active = false;
    };
  }, [path, src, fallbackSrc]);

  const handleError: React.ReactEventHandler<HTMLImageElement> = (event) => {
    onError?.(event);
    if (!fallbackUsed) {
      const nextFallback = fallbackSrc || localFallbackPhotoFor(src) || OFFLINE_FALLBACK_PHOTO;
      if (nextFallback && nextFallback !== url) {
        setFallbackUsed(true);
        setUrl(nextFallback);
        return;
      }
    }
    if (url !== OFFLINE_FALLBACK_PHOTO) {
      setFallbackUsed(true);
      setUrl(OFFLINE_FALLBACK_PHOTO);
    }
  };

  return url ? (
    <img {...props} src={url} alt={alt ?? ""} decoding={decoding} onError={handleError} />
  ) : (
    <span className="managed-image-placeholder" role="img" aria-label={alt || "Image unavailable"} />
  );
}
