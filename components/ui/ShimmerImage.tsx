"use client";

import React, { useEffect, useRef, useState } from "react";

export interface ShimmerImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  aspectClassName?: string;
  containerClassName?: string;
  imgClassName?: string;
  imgStyle?: React.CSSProperties;
  priority?: boolean;
  onError?: () => void;
  onLoad?: () => void;
}

export function ShimmerImage({
  src,
  alt,
  width,
  height,
  aspectClassName = "",
  containerClassName = "",
  imgClassName = "h-full w-full object-cover object-top",
  imgStyle,
  priority = false,
  onError,
  onLoad,
}: ShimmerImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  const handleLoad = () => {
    setLoaded(true);
    onLoad?.();
  };

  const handleError = () => {
    setLoaded(true);
    onError?.();
  };

  return (
    <div
      data-shimmer-wrapper="true"
      data-loaded={loaded ? "true" : "false"}
      className={`relative overflow-hidden bg-[#EFE7DA] ${aspectClassName} ${containerClassName}`}
    >
      <div
        aria-hidden="true"
        data-shimmer-skeleton="true"
        className={`opp-shimmer absolute inset-0 pointer-events-none transition-opacity duration-300 ${
          loaded ? "opacity-0" : "opacity-100"
        }`}
      />
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        onLoad={handleLoad}
        onError={handleError}
        style={imgStyle}
        className={`transition-opacity duration-300 ease-out ${
          loaded ? "opacity-100" : "opacity-0"
        } ${imgClassName}`}
      />
    </div>
  );
}
