/**
 * Siapkan foto profil sebelum upload: crop persegi dari tengah,
 * kecilkan ke maks 512x512, lalu encode JPEG. Hasilnya kecil
 * (puluhan KB) sehingga upload cepat dan server tidak perlu
 * memproses gambar raksasa dari kamera HP.
 */

const MAX_AVATAR_SIZE = 512;
const JPEG_QUALITY = 0.85;
/** Batas file mentah sebelum diproses, supaya decode tidak berat. */
export const MAX_AVATAR_SOURCE_BYTES = 15 * 1024 * 1024;

interface DecodedImage {
    source: CanvasImageSource;
    width: number;
    height: number;
    release: () => void;
}

async function decodeImage(file: File): Promise<DecodedImage> {
    // createImageBitmap menghormati orientasi EXIF foto kamera
    // dengan `imageOrientation: "from-image"`.
    if (typeof createImageBitmap === "function") {
        try {
            const bitmap = await createImageBitmap(file, {
                imageOrientation: "from-image",
            });
            return {
                source: bitmap,
                width: bitmap.width,
                height: bitmap.height,
                release: () => bitmap.close(),
            };
        } catch {
            // Format tidak didukung jalur ini, coba lewat <img>.
        }
    }

    const objectUrl = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = objectUrl;
        await image.decode();
        return {
            source: image,
            width: image.naturalWidth,
            height: image.naturalHeight,
            release: () => URL.revokeObjectURL(objectUrl),
        };
    } catch {
        URL.revokeObjectURL(objectUrl);
        throw new Error(
            "Foto tidak bisa dibaca browser ini. Coba foto JPG atau PNG lain.",
        );
    }
}

export async function prepareAvatarFile(file: File): Promise<File> {
    if (!file.type.startsWith("image/")) {
        throw new Error("File yang dipilih bukan gambar. Pilih foto JPG atau PNG.");
    }
    if (file.size > MAX_AVATAR_SOURCE_BYTES) {
        throw new Error("Ukuran foto terlalu besar (maksimal 15 MB). Pilih foto lain.");
    }

    const decoded = await decodeImage(file);
    try {
        if (decoded.width === 0 || decoded.height === 0) {
            throw new Error("Foto tidak bisa dibaca browser ini. Coba foto lain.");
        }
        const side = Math.min(decoded.width, decoded.height);
        const target = Math.min(MAX_AVATAR_SIZE, side);
        const canvas = document.createElement("canvas");
        canvas.width = target;
        canvas.height = target;
        const context = canvas.getContext("2d");
        if (!context) {
            throw new Error("Browser tidak bisa memproses foto. Coba lagi.");
        }
        // Latar putih: PNG transparan tidak jadi hitam saat di-encode JPEG.
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, target, target);
        context.drawImage(
            decoded.source,
            (decoded.width - side) / 2,
            (decoded.height - side) / 2,
            side,
            side,
            0,
            0,
            target,
            target,
        );

        const blob = await new Promise<Blob | null>((resolve) => {
            canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY);
        });
        if (!blob) {
            throw new Error("Foto gagal diproses. Coba foto lain.");
        }
        return new File([blob], "avatar.jpg", { type: "image/jpeg" });
    } finally {
        decoded.release();
    }
}

/** Inisial dari nama untuk avatar tanpa foto, mis. "Fura A" -> "FA". */
export function profileInitials(name: string): string {
    const words = name.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return "?";
    return words
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join("");
}
