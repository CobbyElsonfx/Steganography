"""Contrast stretching for the low-contrast distorted Barbara image.

Histogram equalisation is intentionally not used. The mapping is the linear
intensity transform that sends the occupied gray range onto the full 8-bit range.
"""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

from src.utils import as_uint8, bgr_to_rgb, load_bgr, to_grayscale


def contrast_stretch(image: np.ndarray) -> tuple[np.ndarray, float, float]:
    """Stretch occupied intensities onto 0-255.

    The transform applied independently at every pixel is

        s = (r - r_min) / (r_max - r_min) * 255

    where r_min and r_max are the smallest and largest intensities present in
    the image. Values outside that interval cannot occur in this input, and the
    result is clipped only as a guard against rounding error.
    """
    source = image.astype(np.float64)
    low = float(source.min())
    high = float(source.max())
    if high == low:
        raise ValueError("Contrast stretching is undefined for a constant image.")

    stretched = (source - low) / (high - low) * 255.0
    return as_uint8(stretched), low, high


def _plot_histogram(axis, gray: np.ndarray, title: str, low: float, high: float) -> None:
    """Draw one 256-bin histogram on a shared 0-255 axis."""
    axis.hist(
        gray.ravel(),
        bins=256,
        range=(0, 255),
        color="#1f4e79",
        edgecolor="none",
    )
    axis.axvline(low, color="#b45309", linestyle="--", linewidth=1.2, label=f"{low:.0f}")
    axis.axvline(high, color="#b45309", linestyle="--", linewidth=1.2, label=f"{high:.0f}")
    axis.set_xlim(0, 255)
    axis.set_xlabel("Intensity")
    axis.set_ylabel("Number of pixels")
    axis.set_title(title)
    axis.legend(title="Occupied end points", fontsize=8)


def run(results_dir: Path) -> dict:
    """Stretch distorted Barbara and save the comparison and histogram figures."""
    original = load_bgr("distorted_barbara.png")
    restored, low, high = contrast_stretch(original)

    # The stored file has three identical channels, so one channel describes
    # the intensity distribution without triple-counting pixels.
    original_gray = to_grayscale(original)
    restored_gray = to_grayscale(restored)
    if not np.array_equal(original[:, :, 0], original[:, :, 1]) or not np.array_equal(
        original[:, :, 0], original[:, :, 2]
    ):
        raise ValueError(
            "distorted_barbara was expected to store one intensity image in three channels."
        )

    original_rgb = bgr_to_rgb(original)
    restored_rgb = bgr_to_rgb(restored)

    figure, axes = plt.subplots(2, 2, figsize=(11, 9), layout="constrained")
    axes[0, 0].imshow(original_rgb)
    axes[0, 0].set_title("Distorted Barbara")
    axes[0, 0].axis("off")
    axes[0, 1].imshow(restored_rgb)
    axes[0, 1].set_title("Contrast-stretched Barbara")
    axes[0, 1].axis("off")
    _plot_histogram(
        axes[1, 0],
        original_gray,
        "Histogram before contrast stretching",
        low,
        high,
    )
    _plot_histogram(
        axes[1, 1],
        restored_gray,
        "Histogram after contrast stretching",
        0,
        255,
    )
    figure.suptitle(
        f"Linear contrast stretch, r_min = {low:.0f}, r_max = {high:.0f}",
        fontsize=14,
    )
    comparison_path = results_dir / "contrast_stretching.png"
    figure.savefig(comparison_path, bbox_inches="tight", dpi=150)
    plt.close(figure)

    histogram_figure, histogram_axes = plt.subplots(1, 2, figsize=(11, 4.2), layout="constrained")
    _plot_histogram(
        histogram_axes[0],
        original_gray,
        "Original histogram",
        low,
        high,
    )
    _plot_histogram(
        histogram_axes[1],
        restored_gray,
        "Contrast-stretched histogram",
        0,
        255,
    )
    histogram_figure.suptitle("Intensity distribution before and after stretching")
    histogram_path = results_dir / "contrast_histograms.png"
    histogram_figure.savefig(histogram_path, bbox_inches="tight", dpi=150)
    plt.close(histogram_figure)

    return {
        "r_min": low,
        "r_max": high,
        "original_std": float(original_gray.std()),
        "restored_std": float(restored_gray.std()),
        "original_levels": int(np.unique(original_gray).size),
        "restored_levels": int(np.unique(restored_gray).size),
        "comparison": comparison_path,
        "histograms": histogram_path,
    }
