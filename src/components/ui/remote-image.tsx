"use client";
import { useState } from "react";
import Image from "next/image";
import { cn } from "@/lib/cn";
import { imageSrcSet, optimizeImageUrl } from "@/lib/media-url";

function canOptimize(src: string) {
  if (src.startsWith("/projects/")) return false;
  if (!src.startsWith("http://") && !src.startsWith("https://")) return true;
  try {
    const host = new URL(src).hostname;
    return (
      host === "res.cloudinary.com" ||
      host === "avatars.githubusercontent.com" ||
      host === "play-lh.googleusercontent.com" ||
      host.endsWith(".googleusercontent.com") ||
      host.endsWith(".mzstatic.com")
    );
  } catch {
    return false;
  }
}

function canResize(src: string) {
  try {
    const host = new URL(src).hostname;
    return (
      host === "res.cloudinary.com" ||
      host === "avatars.githubusercontent.com" ||
      host === "github.com" ||
      host === "play-lh.googleusercontent.com" ||
      host.endsWith(".googleusercontent.com") ||
      host.endsWith(".mzstatic.com")
    );
  } catch {
    return false;
  }
}

export function RemoteImage({
  src,
  alt,
  fill,
  sizes,
  className,
  width,
  height,
  priority = false,
  fallback,
}: {
  src: string;
  alt: string;
  fill?: boolean;
  sizes?: string;
  className?: string;
  width?: number;
  height?: number;
  priority?: boolean;
  fallback?: string;
}) {
  const [failed, setFailed] = useState("");
  if (!src || src.startsWith("/projects/") || failed === src) {
    if (fallback)
      return (
        <Image
          src={fallback}
          alt={alt}
          sizes={sizes}
          fill={fill}
          width={width}
          height={height}
          className={className}
          unoptimized
        />
      );
    return (
      <span
        role="img"
        aria-label={alt}
        className={cn(
          "grid place-content-center bg-bg-soft p-4 text-center text-sm text-muted",
          fill && "absolute inset-0",
        )}
      >
        {alt}
      </span>
    );
  }
  const loading = priority ? "eager" : "lazy";
  const fetchPriority = priority ? "high" : "low";
  // Remote URLs load from the CDN directly. `/_next/image` needs outbound
  // fetches from the VPS and fails when TLS/proxy is misconfigured.
  if (canOptimize(src) && !src.startsWith("http://") && !src.startsWith("https://")) {
    return (
      <Image
        src={src}
        alt={alt}
        fill={fill}
        sizes={sizes}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        className={className}
        priority={priority}
        loading={priority ? undefined : "lazy"}
      />
    );
  }
  const resized = canResize(src);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resized ? optimizeImageUrl(src, width ?? 800) : src}
      onError={() => setFailed(src)}
      ref={(el) => {
        if (el?.complete && !el.naturalWidth) setFailed(src);
      }}
      srcSet={resized ? imageSrcSet(src) : undefined}
      sizes={resized ? (sizes ?? (fill ? "100vw" : undefined)) : undefined}
      alt={alt}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      className={cn(fill && "absolute inset-0 h-full w-full", className)}
    />
  );
}
