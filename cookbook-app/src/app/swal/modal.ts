import Swal, { SweetAlertResult } from "sweetalert2";

export function showWarning(title: string, text: string): Promise<SweetAlertResult> {
    return Swal.fire({
        title,
        text,
        icon: "warning",
        confirmButtonText: "OK",
        confirmButtonColor: "var(--color-swal-confirm)",
    });
}

export function showError(title: string, text: string): Promise<SweetAlertResult> {
    return Swal.fire({
        title,
        text,
        icon: "error",
    });
}

export function showSuccess(title: string, text: string): Promise<SweetAlertResult> {
    return Swal.fire({
        title,
        text,
        icon: "success",
    });
}

export async function showConfirmation(title: string, text: string): Promise<boolean> {
    const result = await Swal.fire({
        title,
        text,
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "var(--color-swal-confirm)",
        cancelButtonColor: "var(--color-swal-cancel)",
        confirmButtonText: "Да"
    });
    return result.isConfirmed;
}
