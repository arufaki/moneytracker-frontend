import { ApiError } from "./client";

/**
 * Terjemahan pesan error auth backend (bahasa Inggris, dari
 * `controllers/auth_controller.go` dan `services/auth_service.go`)
 * ke Bahasa Indonesia yang ramah.
 *
 * Pesan yang tidak dikenali sengaja diganti pesan umum, bukan
 * diteruskan apa adanya, supaya detail internal server (mis.
 * `failed to create user: ...`) tidak bocor ke layar.
 */
export function mapAuthError(error: unknown): string {
    if (error instanceof ApiError) {
        if (error.code === "NETWORK_ERROR" || error.code === "TIMEOUT") {
            return error.message;
        }
        if (error.code === "RATE_LIMITED") {
            return "Terlalu banyak percobaan masuk. Tunggu sebentar lalu coba lagi.";
        }
        const message = error.message;
        if (message.includes("email is already registered")) {
            return "Email ini sudah terdaftar. Silakan masuk atau pakai email lain.";
        }
        if (message.includes("account email is not verified")) {
            return "Email akun ini belum terverifikasi. Periksa inbox email kamu untuk link verifikasi.";
        }
        if (message.includes("please login with Google OAuth")) {
            return "Akun ini dibuat lewat Google. Silakan masuk dengan tombol Google di bawah.";
        }
        if (message.includes("invalid email or password")) {
            return "Email atau password salah. Periksa kembali lalu coba lagi.";
        }
        if (message.includes("invalid or expired verification token")) {
            return "Link verifikasi tidak valid atau sudah kedaluwarsa.";
        }
        if (message.includes("verification token expired")) {
            return "Link verifikasi sudah kedaluwarsa dan tidak bisa dipakai lagi.";
        }
        if (message.includes("invalid or expired login code")) {
            return "Login Google gagal: kode masuk tidak valid atau sudah kedaluwarsa. Silakan coba masuk lagi.";
        }
        if (
            message.includes("invalid refresh token") ||
            message.includes("refresh token expired")
        ) {
            return "Sesi sudah berakhir. Silakan login kembali.";
        }
        return "Terjadi kesalahan di server. Silakan coba lagi.";
    }
    if (error instanceof Error) return error.message;
    return "Terjadi kesalahan. Silakan coba lagi.";
}
