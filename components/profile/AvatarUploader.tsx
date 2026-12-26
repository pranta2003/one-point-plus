"use client";

import React, { useEffect, useRef, useState } from "react";
import { Camera, Loader2, Trash2, Upload, X, ZoomIn } from "lucide-react";

interface AvatarUploaderProps {
  currentAvatarUrl?: string | null;
  initials: string;
  locale: "bn" | "en";
  onSaveAvatar: (avatarUrl: string | null) => Promise<void>;
}

const TARGET_SIZE = 256;
const MAX_DATA_URL_BYTES = 195_000;

function encodeCroppedCanvas(canvas: HTMLCanvasElement): string {
  const webp = canvas.toDataURL("image/webp", 0.82);
  if (webp.startsWith("data:image/webp") && webp.length <= MAX_DATA_URL_BYTES) {
    return webp;
  }
  let quality = 0.8;
  while (quality >= 0.45) {
    const jpeg = canvas.toDataURL("image/jpeg", quality);
    if (jpeg.length <= MAX_DATA_URL_BYTES) {
      return jpeg;
    }
    quality -= 0.1;
  }
  return canvas.toDataURL("image/jpeg", 0.42);
}

export function AvatarUploader({
  currentAvatarUrl,
  initials,
  locale,
  onSaveAvatar,
}: AvatarUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1.1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, ox: 0, oy: 0 });

  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const drawPreview = (
    img: HTMLImageElement,
    currentZoom: number,
    currentOffset: { x: number; y: number }
  ) => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);
    ctx.fillStyle = "#16221F";
    ctx.fillRect(0, 0, size, size);

    const baseScale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
    const scale = baseScale * currentZoom;
    const drawW = img.naturalWidth * scale;
    const drawH = img.naturalHeight * scale;

    const maxPanX = Math.max(0, (drawW - size) / 2);
    const maxPanY = Math.max(0, (drawH - size) / 2);
    const clampedX = Math.max(-maxPanX, Math.min(maxPanX, currentOffset.x));
    const clampedY = Math.max(-maxPanY, Math.min(maxPanY, currentOffset.y));

    const dx = (size - drawW) / 2 + clampedX;
    const dy = (size - drawH) / 2 + clampedY;

    ctx.drawImage(img, dx, dy, drawW, drawH);
  };

  useEffect(() => {
    if (!modalOpen || !imageSrc) return;
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
      drawPreview(img, zoom, offset);
    };
    img.onerror = () => {
      setErrorMsg(
        locale === "bn"
          ? "ছবিটি লোড করা যায়নি। অন্য ছবি চেষ্টা করুন।"
          : "Could not load this image. Please try another file."
      );
    };
    img.src = imageSrc;
  }, [modalOpen, imageSrc]);

  useEffect(() => {
    if (modalOpen && loadedImageRef.current) {
      drawPreview(loadedImageRef.current, zoom, offset);
    }
  }, [modalOpen, zoom, offset]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      setErrorMsg(
        locale === "bn"
          ? "শুধুমাত্র JPG, PNG অথবা WebP ছবি আপলোড করুন।"
          : "Please choose a JPG, PNG, or WebP image."
      );
      setModalOpen(true);
      return;
    }

    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      setImageSrc(String(reader.result || ""));
      setZoom(1.1);
      setOffset({ x: 0, y: 0 });
      setModalOpen(true);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    const canvas = previewCanvasRef.current;
    if (!canvas || !loadedImageRef.current) return;

    setSaving(true);
    setErrorMsg(null);
    try {
      const output = document.createElement("canvas");
      output.width = TARGET_SIZE;
      output.height = TARGET_SIZE;
      const outCtx = output.getContext("2d");
      if (!outCtx) throw new Error("Canvas unavailable");

      outCtx.drawImage(canvas, 0, 0, TARGET_SIZE, TARGET_SIZE);
      const dataUrl = encodeCroppedCanvas(output);
      await onSaveAvatar(dataUrl);
      setModalOpen(false);
      setImageSrc(null);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : locale === "bn"
          ? "ছবি সেভ করা যায়নি।"
          : "Failed to save profile photo."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    setSaving(true);
    setErrorMsg(null);
    try {
      await onSaveAvatar(null);
      setModalOpen(false);
      setImageSrc(null);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error && err.message
          ? err.message
          : locale === "bn"
          ? "ছবি মুছে ফেলা যায়নি।"
          : "Could not remove photo."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0">
        <div className="h-full w-full rounded-full border-4 border-[#F5F1EA] bg-[#16221F] overflow-hidden flex items-center justify-center shadow-sm">
          {currentAvatarUrl ? (
            <img
              src={currentAvatarUrl}
              alt="Profile Avatar"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-brand text-[26px] sm:text-[30px] font-bold text-[#F5F1EA] select-none">
              {initials}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label={
            locale === "bn" ? "প্রোফাইল ছবি পরিবর্তন করুন" : "Change profile photo"
          }
          title={
            locale === "bn" ? "প্রোফাইল ছবি পরিবর্তন করুন" : "Change profile photo"
          }
          className="absolute bottom-0.5 right-0.5 h-8 w-8 rounded-full bg-[#0F4C4B] text-[#16221F] border-2 border-[#F5F1EA] inline-flex items-center justify-center hover:bg-[#217C76] transition-colors shadow-sm"
        >
          <Camera className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="sr-only"
        />
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          data-lenis-prevent
          aria-label={locale === "bn" ? "প্রোফাইল ছবি ক্রপ" : "Crop Profile Photo"}
          className="fixed inset-0 z-50 bg-[#16221F]/70 backdrop-blur-[2px] flex items-center justify-center p-4"
        >
          <div className="w-full max-w-[400px] bg-[#FFFFFF] border border-[#D8CEBD] rounded-[2px] p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#D8CEBD] pb-3">
              <h3 className="text-[15px] font-bold text-[#16221F]">
                {locale === "bn" ? "প্রোফাইল ছবি সেট করুন" : "Adjust Profile Photo"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="h-8 w-8 inline-flex items-center justify-center text-[#574D43] hover:text-[#16221F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errorMsg && (
              <p className="text-[12.5px] text-[#B91C1C] bg-red-50 border border-red-200 px-3 py-2 rounded-[2px]">
                {errorMsg}
              </p>
            )}

            {imageSrc ? (
              <div className="space-y-3">
                <div className="relative mx-auto w-[256px] h-[256px] rounded-[2px] overflow-hidden border border-[#D8CEBD] bg-[#16221F] cursor-grab active:cursor-grabbing touch-none">
                  <canvas
                    ref={previewCanvasRef}
                    width={256}
                    height={256}
                    onPointerDown={(e) => {
                      setDragging(true);
                      dragStartRef.current = {
                        x: e.clientX,
                        y: e.clientY,
                        ox: offset.x,
                        oy: offset.y,
                      };
                    }}
                    onPointerMove={(e) => {
                      if (!dragging) return;
                      setOffset({
                        x: dragStartRef.current.ox + (e.clientX - dragStartRef.current.x),
                        y: dragStartRef.current.oy + (e.clientY - dragStartRef.current.y),
                      });
                    }}
                    onPointerUp={() => setDragging(false)}
                    onPointerLeave={() => setDragging(false)}
                    className="h-full w-full block"
                  />
                  {/* Circular crop guide overlay */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#0F4C4B]/80 shadow-[0_0_0_9999px_rgba(22,34,31,0.45)]"
                  />
                </div>

                <div className="flex items-center gap-3 px-1">
                  <ZoomIn className="h-4 w-4 text-[#574D43] shrink-0" />
                  <input
                    type="range"
                    min={1}
                    max={2.6}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    aria-label={locale === "bn" ? "জুম" : "Zoom"}
                    className="w-full accent-[#16221F]"
                  />
                </div>
              </div>
            ) : (
              <div className="py-8 text-center">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 border border-[#D8CEBD] rounded-[2px] text-[13px] font-semibold text-[#16221F] hover:border-[#16221F]"
                >
                  <Upload className="h-4 w-4" />
                  <span>{locale === "bn" ? "ছবি বেছে নিন" : "Choose Image"}</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#D8CEBD]">
              {currentAvatarUrl ? (
                <button
                  type="button"
                  onClick={handleRemove}
                  disabled={saving}
                  className="h-9 px-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#B91C1C] hover:bg-red-50 rounded-[2px] disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{locale === "bn" ? "ছবি মুছুন" : "Remove Photo"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={saving}
                  className="h-9 px-3 text-[12.5px] font-semibold text-[#574D43] hover:text-[#16221F]"
                >
                  {locale === "bn" ? "অন্য ছবি" : "Change File"}
                </button>
              )}

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={saving}
                  className="h-9 px-4 border border-[#D8CEBD] text-[12.5px] font-semibold text-[#16221F] rounded-[2px] hover:border-[#16221F]"
                >
                  {locale === "bn" ? "বাতিল" : "Cancel"}
                </button>
                {imageSrc && (
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="h-9 px-4 bg-[#16221F] text-[#F5F1EA] text-[12.5px] font-semibold rounded-[2px] hover:bg-[#0F4C4B] inline-flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>{locale === "bn" ? "সেভ করুন" : "Save Photo"}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
