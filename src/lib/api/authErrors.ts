import { ApiError } from "./client";
import { translate } from "../../i18n/dictionary";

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
            return translate("auth.errRateLimited");
        }
        const message = error.message;
        if (message.includes("email is already registered")) {
            return translate("auth.errEmailRegistered");
        }
        if (message.includes("account email is not verified")) {
            return translate("auth.errEmailUnverified");
        }
        if (message.includes("please login with Google OAuth")) {
            return translate("auth.errGoogleAccount");
        }
        if (message.includes("invalid email or password")) {
            return translate("auth.errInvalidCredentials");
        }
        if (message.includes("invalid or expired verification token")) {
            return translate("auth.errVerifyInvalid");
        }
        if (message.includes("verification token expired")) {
            return translate("auth.errVerifyExpired");
        }
        if (message.includes("invalid or expired login code")) {
            return translate("auth.googleInvalidCode");
        }
        if (
            message.includes("invalid refresh token") ||
            message.includes("refresh token expired")
        ) {
            return translate("error.sessionEnded");
        }
        return translate("error.server");
    }
    if (error instanceof Error) return error.message;
    return translate("error.generic");
}
