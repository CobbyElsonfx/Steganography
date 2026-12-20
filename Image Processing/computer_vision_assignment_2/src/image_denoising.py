"""Inverse and Wiener restoration for a known Gaussian blur plus noise.

Inverse filter, with a stability constant epsilon:

    F_hat(u, v) = H*(u, v) / (|H(u, v)|^2 + epsilon) * G(u, v)

When |H| is not small this is approximately G / H. The constant is not the
noise-to-signal ratio. It only stops the division from becoming infinite where
the transfer function is close to zero. The largest gain is about
1 / (2 * sqrt(epsilon)).

Wiener filter, with constant noise-to-signal ratio K:

    F_hat(u, v) = H*(u, v) / (|H(u, v)|^2 + K) * G(u, v)

    K = sigma_n^2 / max(Var(g) - sigma_n^2, tiny)

Var(g) is measured on the observed channel. Subtracting the known noise power
estimates the power of the blurred signal without using the clean photograph.
K is therefore larger where the noise is stronger, and those frequencies are
attenuated instead of amplified.
"""

import csv
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from skimage.metrics import peak_signal_noise_ratio

from src.noise_generation import (
    BLUR_KERNEL_SIZE,
    BLUR_SIGMA,
    GAUSSIAN_NOISE_SIGMA,
    SALT_PEPPER_AMOUNT,
    make_degraded_images,
)
from src.utils import PEAK_INTENSITY, as_uint8, bgr_to_rgb, peak_signal_noise_ratio as psnr

# Small compared with |H|^2 near the origin (where |H| is about 1), and large
# enough that a zero of H cannot produce an infinite quotient.
INVERSE_EPSILON = 1e-3


def _apply_transfer(observed: np.ndarray, weight: np.ndarray) -> np.ndarray:
    """Apply one frequency-domain weight independently to every channel."""
    restored = np.empty(observed.shape, dtype=np.float64)
    source = observed.astype(np.float64)
    for channel in range(source.shape[2]):
        spectrum = np.fft.fft2(source[:, :, channel])
        restored[:, :, channel] = np.real(np.fft.ifft2(weight * spectrum))
    return restored


def inverse_filter(observed: np.ndarray, otf: np.ndarray, epsilon: float = INVERSE_EPSILON):
    """Restore with a stabilised inverse of the optical transfer function."""
    weight = np.conj(otf) / (np.abs(otf) ** 2 + epsilon)
    restored = _apply_transfer(observed, weight)
    max_gain = float(np.max(np.abs(weight)))
    return restored, max_gain


def wiener_filter(
    observed: np.ndarray,
    otf: np.ndarray,
    noise_variance: np.ndarray,
) -> tuple[np.ndarray, np.ndarray]:
    """Restore each channel with its own noise-to-signal ratio."""
    restored = np.empty(observed.shape, dtype=np.float64)
    source = observed.astype(np.float64)
    ratios = []
    for channel in range(source.shape[2]):
        observed_variance = float(np.var(source[:, :, channel]))
        signal_variance = max(observed_variance - float(noise_variance[channel]), 1e-6)
        ratio = float(noise_variance[channel]) / signal_variance
        weight = np.conj(otf) / (np.abs(otf) ** 2 + ratio)
        spectrum = np.fft.fft2(source[:, :, channel])
        restored[:, :, channel] = np.real(np.fft.ifft2(weight * spectrum))
        ratios.append(ratio)
    return restored, np.asarray(ratios, dtype=np.float64)


def _checked_psnr(reference: np.ndarray, candidate: np.ndarray) -> float:
    """Return PSNR and reject a disagreement with scikit-image."""
    measured = psnr(reference, candidate)
    reference_u8 = as_uint8(reference)
    candidate_u8 = as_uint8(candidate)
    library_value = float(
        peak_signal_noise_ratio(
            reference_u8,
            candidate_u8,
            data_range=PEAK_INTENSITY,
        )
    )
    if abs(measured - library_value) > 1e-6:
        raise RuntimeError(
            f"PSNR mismatch: local {measured} versus scikit-image {library_value}."
        )
    return measured


def _show(axis, image: np.ndarray, title: str) -> None:
    axis.imshow(bgr_to_rgb(as_uint8(image)))
    axis.set_title(title, fontsize=10)
    axis.axis("off")


def run(results_dir: Path) -> dict:
    """Denoise both observations, save the figures, and write the PSNR table."""
    degraded = make_degraded_images()
    original = degraded["original"]
    otf = degraded["otf"]

    gaussian_inverse, inverse_gain = inverse_filter(degraded["gaussian"], otf)
    gaussian_wiener, gaussian_k = wiener_filter(
        degraded["gaussian"],
        otf,
        degraded["gaussian_noise_variance"],
    )
    salt_inverse, _ = inverse_filter(degraded["salt_pepper"], otf)
    salt_wiener, salt_k = wiener_filter(
        degraded["salt_pepper"],
        otf,
        degraded["salt_pepper_noise_variance"],
    )

    scores = {
        "blur_gaussian_degraded": _checked_psnr(original, degraded["gaussian"]),
        "blur_gaussian_inverse": _checked_psnr(original, gaussian_inverse),
        "blur_gaussian_wiener": _checked_psnr(original, gaussian_wiener),
        "blur_salt_pepper_degraded": _checked_psnr(original, degraded["salt_pepper"]),
        "blur_salt_pepper_inverse": _checked_psnr(original, salt_inverse),
        "blur_salt_pepper_wiener": _checked_psnr(original, salt_wiener),
    }

    noise_figure, noise_axes = plt.subplots(1, 3, figsize=(12, 4.8), layout="constrained")
    _show(noise_axes[0], original, "Original peppers")
    _show(
        noise_axes[1],
        degraded["salt_pepper"],
        f"Blur + salt-and-pepper\nPSNR {scores['blur_salt_pepper_degraded']:.2f} dB",
    )
    _show(
        noise_axes[2],
        degraded["gaussian"],
        f"Blur + Gaussian noise\nPSNR {scores['blur_gaussian_degraded']:.2f} dB",
    )
    noise_figure.suptitle("Degraded RGB observations used for restoration")
    noise_path = results_dir / "noise_comparison.png"
    noise_figure.savefig(noise_path, bbox_inches="tight", dpi=150)
    plt.close(noise_figure)

    denoise_figure, denoise_axes = plt.subplots(2, 4, figsize=(14, 7.6), layout="constrained")
    panels = (
        (original, "Original"),
        (
            degraded["salt_pepper"],
            f"Blur + salt-and-pepper\n{scores['blur_salt_pepper_degraded']:.2f} dB",
        ),
        (
            salt_inverse,
            f"Inverse filter\n{scores['blur_salt_pepper_inverse']:.2f} dB",
        ),
        (
            salt_wiener,
            f"Wiener filter\n{scores['blur_salt_pepper_wiener']:.2f} dB",
        ),
        (original, "Original"),
        (
            degraded["gaussian"],
            f"Blur + Gaussian noise\n{scores['blur_gaussian_degraded']:.2f} dB",
        ),
        (
            gaussian_inverse,
            f"Inverse filter\n{scores['blur_gaussian_inverse']:.2f} dB",
        ),
        (
            gaussian_wiener,
            f"Wiener filter\n{scores['blur_gaussian_wiener']:.2f} dB",
        ),
    )
    for axis, (image, title) in zip(denoise_axes.ravel(), panels):
        _show(axis, image, title)
    denoise_figure.suptitle("Inverse and Wiener restoration against the clean peppers image")
    denoise_path = results_dir / "denoising_comparison.png"
    denoise_figure.savefig(denoise_path, bbox_inches="tight", dpi=150)
    plt.close(denoise_figure)

    table_path = results_dir / "psnr_results.csv"
    rows = [
        ("blur+salt_and_pepper", "degraded", scores["blur_salt_pepper_degraded"], ""),
        ("blur+salt_and_pepper", "inverse", scores["blur_salt_pepper_inverse"], INVERSE_EPSILON),
        (
            "blur+salt_and_pepper",
            "wiener",
            scores["blur_salt_pepper_wiener"],
            ";".join(f"{value:.6f}" for value in salt_k),
        ),
        ("blur+gaussian", "degraded", scores["blur_gaussian_degraded"], ""),
        ("blur+gaussian", "inverse", scores["blur_gaussian_inverse"], INVERSE_EPSILON),
        (
            "blur+gaussian",
            "wiener",
            scores["blur_gaussian_wiener"],
            ";".join(f"{value:.6f}" for value in gaussian_k),
        ),
    ]
    with table_path.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.writer(handle)
        writer.writerow(
            [
                "image",
                "degradation",
                "method",
                "psnr_db",
                "blur_ksize",
                "blur_sigma",
                "noise_parameter",
                "filter_parameter",
            ]
        )
        for degradation, method, score, parameter in rows:
            noise_parameter = (
                SALT_PEPPER_AMOUNT
                if degradation.endswith("salt_and_pepper")
                else GAUSSIAN_NOISE_SIGMA
            )
            writer.writerow(
                [
                    "peppers",
                    degradation,
                    method,
                    f"{score:.6f}",
                    BLUR_KERNEL_SIZE,
                    BLUR_SIGMA,
                    noise_parameter,
                    parameter,
                ]
            )

    return {
        "scores": scores,
        "inverse_epsilon": INVERSE_EPSILON,
        "inverse_max_gain": inverse_gain,
        "gaussian_k": gaussian_k,
        "salt_pepper_k": salt_k,
        "gaussian_noise_variance": degraded["gaussian_noise_variance"],
        "salt_pepper_noise_variance": degraded["salt_pepper_noise_variance"],
        "noise_figure": noise_path,
        "denoise_figure": denoise_path,
        "table": table_path,
    }
