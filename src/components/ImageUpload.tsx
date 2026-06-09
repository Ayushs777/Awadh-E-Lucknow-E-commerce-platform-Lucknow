"use client";

import { useRef, useState } from "react";
import { CldUploadWidget } from "next-cloudinary";
import { ImagePlus, X, Star, Loader2 } from "lucide-react";
import Image from "next/image";
import toast from "react-hot-toast";

interface ImageUploadProps {
  value: string[];
  onChange: (value: string[]) => void;
}

export default function ImageUpload({ value = [], onChange }: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const onUpload = (result: any) => {
    onChange([...value, result.info.secure_url]);
  };

  const handleRemove = (urlToRemove: string) => {
    onChange(value.filter((url) => url !== urlToRemove));
  };

  const handleSetPrimary = (indexToSet: number) => {
    if (indexToSet === 0) return;
    const newValue = [...value];
    const [item] = newValue.splice(indexToSet, 1);
    newValue.unshift(item);
    onChange(newValue);
  };

  const handleLocalUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    const newUrls = [...value];
    const remainingSlots = 5 - value.length;
    const filesToUpload = Array.from(files).slice(0, remainingSlots);

    const toastId = toast.loading("Uploading image(s)...");

    try {
      for (const file of filesToUpload) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || "Upload failed");
        }

        const data = await response.json();
        if (data.url) {
          newUrls.push(data.url);
        }
      }
      onChange(newUrls);
      toast.success("Uploaded successfully!", { id: toastId });
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to upload image.", { id: toastId });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const triggerLocalFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const isCloudinaryDummy =
    !process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ||
    process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET === "dummy";

  return (
    <div className="flex flex-col gap-4">
      {/* Hidden file input for local fallback */}
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleLocalUpload}
        multiple
        accept="image/*"
        className="hidden"
      />

      {value.length > 0 && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
          {value.map((url, index) => (
            <div key={url} className="relative aspect-[3/4] overflow-hidden rounded-md border border-stone-200 bg-stone-50 group">
              <Image
                fill
                className="object-cover"
                alt="Product Image"
                src={url}
                sizes="(max-width: 768px) 50vw, 20vw"
              />
              <div className="absolute top-2 right-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleRemove(url)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-red-500 text-white shadow-md hover:bg-red-600 transition-colors cursor-pointer"
                  title="Remove image"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="absolute bottom-2 left-2 right-2">
                {index === 0 ? (
                  <span className="flex items-center justify-center gap-1 rounded bg-amber-950/90 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                    <Star className="h-3 w-3 fill-amber-200 text-amber-200" /> Main Cover
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSetPrimary(index)}
                    className="w-full rounded bg-stone-900/80 py-1 text-[10px] font-bold text-white hover:bg-stone-900 backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                  >
                    Set Cover
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {value.length < 5 && (
        <div className="flex flex-col gap-2">
          {isCloudinaryDummy ? (
            /* Direct local upload if Cloudinary is set to dummy */
            <button
              type="button"
              onClick={triggerLocalFileInput}
              disabled={isUploading}
              className="relative flex h-[150px] w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-stone-300 bg-stone-50 hover:bg-stone-100 transition-colors"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6 text-stone-500">
                {isUploading ? (
                  <Loader2 className="mb-2 h-8 w-8 text-amber-700 animate-spin" />
                ) : (
                  <ImagePlus className="mb-2 h-8 w-8 text-stone-400" />
                )}
                <p className="text-sm">
                  <span className="font-semibold text-stone-700">Click to select files</span> ({value.length}/5)
                </p>
                <p className="text-xs text-stone-400 mt-1">Uploading locally to server fallback</p>
              </div>
            </button>
          ) : (
            /* Cloudinary with fallback option */
            <div className="space-y-2">
              <CldUploadWidget uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET} onSuccess={onUpload}>
                {({ open }) => {
                  const onClick = (e: React.MouseEvent) => {
                    e.preventDefault();
                    open();
                  };

                  return (
                    <button
                      type="button"
                      onClick={onClick}
                      className="relative flex h-[150px] w-full cursor-pointer flex-col items-center justify-center rounded-md border-2 border-dashed border-stone-300 bg-stone-50 hover:bg-stone-100 transition-colors"
                    >
                      <div className="flex flex-col items-center justify-center pt-5 pb-6 text-stone-500">
                        <ImagePlus className="mb-2 h-8 w-8 text-stone-400" />
                        <p className="text-sm">
                          <span className="font-semibold text-stone-700">Click to upload</span> via Cloudinary ({value.length}/5)
                        </p>
                        <p className="text-xs text-stone-400 mt-1">Supports drag-and-drop uploads</p>
                      </div>
                    </button>
                  );
                }}
              </CldUploadWidget>

              <div className="text-center">
                <button
                  type="button"
                  onClick={triggerLocalFileInput}
                  disabled={isUploading}
                  className="text-xs font-semibold text-amber-800 hover:text-amber-950 hover:underline transition cursor-pointer"
                >
                  {isUploading ? "Uploading locally..." : "Or click here to upload locally (local storage fallback)"}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
