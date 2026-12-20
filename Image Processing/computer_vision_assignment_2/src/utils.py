"""Shared image loading, conversion, and evaluation helpers."""

from pathlib import Path

import cv2
import numpy as np

# 8-bit images use this peak intensity in the PSNR definition.
PEAK_INTENSITY = 255.0


def project_root() -> Path:
    """Return the assignment directory that contains src, data, and results."""
    return Path(__file__).resolve().parents[1]


def data_path(filename: str) -> Path:
    """Return the path of an image stored in the project data directory."""
    return project_root() / "data" / filename


def load_bgr(filename: str) -> np.ndarray:
    """Load a colour image as BGR uint8.

    A missing or unreadable file raises FileNotFoundError. The original file
    is only read; this function never writes it back.
    """
    path = data_path(filename)
    if not path.is_file():
        raise FileNotFoundError(
            f"Required assignment image was not found: {path}. "
            "Add the original image to the data directory. "
            "A different image will not be substituted."
        )
    image = cv2.imread(str(path), cv2.IMREAD_COLOR)
    if image is None:
        raise FileNotFoundError(f"OpenCV could not read the image file: {path}")
    return image


def bgr_to_rgb(image: np.ndarray) -> np.ndarray:
    """Convert a BGR image to RGB for Matplotlib. Grayscale is returned unchanged."""
    if image.ndim == 2:
        return image
    return cv2.cvtColor(image, cv2.COLOR_BGR2RGB)


def to_grayscale(image: np.ndarray) -> np.ndarray:
    """Convert BGR to a single-channel uint8 image. Grayscale input is copied."""
    if image.ndim == 2:
        return image.copy()
    return cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)


def as_uint8(image: np.ndarray) -> np.ndarray:
    """Round a floating-point image into the valid 8-bit display range."""
    return np.clip(np.rint(image), 0, PEAK_INTENSITY).astype(np.uint8)


def peak_signal_noise_ratio(reference: np.ndarray, restored: np.ndarray) -> float:
    """Compute PSNR in decibels against an 8-bit reference.

    Both images are rounded into uint8 before the error is measured, so the
    score describes the images that are displayed and saved. The two arrays
    must already have the same shape.
    """
    reference_u8 = as_uint8(reference)
    restored_u8 = as_uint8(restored)
    if reference_u8.shape != restored_u8.shape:
        raise ValueError(
            "PSNR requires identical dimensions, "
            f"got {reference_u8.shape} and {restored_u8.shape}."
        )
    if reference_u8.dtype != restored_u8.dtype:
        raise ValueError("PSNR requires compatible uint8 images.")

    difference = reference_u8.astype(np.float64) - restored_u8.astype(np.float64)
    mean_squared_error = float(np.mean(difference ** 2))
    if mean_squared_error == 0.0:
        return float("inf")
    return float(10.0 * np.log10((PEAK_INTENSITY ** 2) / mean_squared_error))
