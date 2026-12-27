export type ImageOptimizationOptions = { maxDimension?: number; maxBytes?: number };

/** Convert uploaded photos to bounded WebP files before they reach Storage. */
export async function optimizeImage(
  file: File,
  { maxDimension = 1600, maxBytes = 2_500_000 }: ImageOptimizationOptions = {},
): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    throw new Error("Please choose a JPG, PNG or WebP photo.");
  }
  if (file.size > 20 * 1024 * 1024) throw new Error("The selected photo is larger than 20 MB.");
  if (typeof createImageBitmap !== "function") {
    throw new Error("This browser cannot optimize photos. Please use an updated browser.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    let scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
    for (let resizeAttempt = 0; resizeAttempt < 5; resizeAttempt += 1) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Photo optimization is unavailable.");
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.82, 0.74, 0.66, 0.58]) {
        const blob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((value) => value ? resolve(value) : reject(new Error("Photo optimization failed.")), "image/webp", quality);
        });
        if (blob.size <= maxBytes) {
          const baseName = file.name.replace(/\.[^.]+$/, "") || "madar-photo";
          return new File([blob], baseName + ".webp", { type: "image/webp", lastModified: Date.now() });
        }
      }
      scale *= 0.82;
    }
    throw new Error("This photo is still too large after optimization. Please choose another photo.");
  } finally {
    bitmap.close();
  }
}
