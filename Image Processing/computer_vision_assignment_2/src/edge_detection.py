"""Sobel and Laplacian edge detection on grayscale Giant and Lena."""

from pathlib import Path

import cv2
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

from src.utils import load_bgr, to_grayscale

SOBEL_KERNEL_SIZE = 3
LAPLACIAN_KERNEL_SIZE = 3


def sobel_magnitude(gray: np.ndarray) -> np.ndarray:
    """Combine the horizontal and vertical Sobel responses into an edge magnitude.

    Gx responds to vertical edges and Gy to horizontal edges. The magnitude
    sqrt(Gx^2 + Gy^2) marks an edge in either direction.
    """
    gradient_x = cv2.Sobel(gray, cv2.CV_64F, 1, 0, ksize=SOBEL_KERNEL_SIZE)
    gradient_y = cv2.Sobel(gray, cv2.CV_64F, 0, 1, ksize=SOBEL_KERNEL_SIZE)
    return np.hypot(gradient_x, gradient_y)


def laplacian_response(gray: np.ndarray) -> np.ndarray:
    """Return the absolute 3x3 Laplacian response.

    The Laplacian is a second-derivative operator, so its raw output changes
    sign across an edge. The absolute value is what is displayed.
    """
    response = cv2.Laplacian(gray, cv2.CV_64F, ksize=LAPLACIAN_KERNEL_SIZE)
    return np.abs(response)


def prepare_grayscale() -> dict[str, np.ndarray]:
    """Load Giant and Lena and convert both from BGR to grayscale."""
    return {
        "Giant": to_grayscale(load_bgr("Giant.png")),
        "Lena": to_grayscale(load_bgr("Lena.png")),
    }


def _show_response(axis, response: np.ndarray, title: str) -> None:
    """Display an edge response without letting a few peaks hide the rest.

    The colour scale stops at the 99.5th percentile. This is only a display
    choice; the stored response itself is not modified before this call.
    """
    peak = float(np.percentile(response, 99.5))
    if peak <= 0:
        peak = float(response.max()) or 1.0
    axis.imshow(response, cmap="gray", vmin=0, vmax=peak)
    axis.set_title(title)
    axis.axis("off")


def save_grayscale_figure(images: dict[str, np.ndarray], results_dir: Path) -> Path:
    """Save Giant and Lena grayscale side by side."""
    figure, axes = plt.subplots(1, 2, figsize=(8, 4.4), layout="constrained")
    for axis, name in zip(axes, ("Giant", "Lena")):
        axis.imshow(images[name], cmap="gray", vmin=0, vmax=255)
        axis.set_title(f"{name} grayscale", pad=8)
        axis.axis("off")
    output = results_dir / "grayscale_images.png"
    figure.savefig(output, bbox_inches="tight", dpi=150)
    plt.close(figure)
    return output


def save_edge_figure(images: dict[str, np.ndarray], results_dir: Path) -> Path:
    """Save the original, Sobel magnitude, and Laplacian response for both images."""
    figure, axes = plt.subplots(2, 3, figsize=(11, 7.6), layout="constrained")
    for row, name in enumerate(("Giant", "Lena")):
        gray = images[name]
        axes[row, 0].imshow(gray, cmap="gray", vmin=0, vmax=255)
        axes[row, 0].set_title(f"{name} grayscale")
        axes[row, 0].axis("off")
        _show_response(axes[row, 1], sobel_magnitude(gray), f"{name} Sobel magnitude")
        _show_response(axes[row, 2], laplacian_response(gray), f"{name} Laplacian magnitude")
    figure.suptitle("Sobel and Laplacian edge detection")
    output = results_dir / "edge_detection_comparison.png"
    figure.savefig(output, bbox_inches="tight", dpi=150)
    plt.close(figure)
    return output


def run(results_dir: Path) -> dict:
    """Prepare the grayscale pair and save both Part Two A comparison figures."""
    images = prepare_grayscale()
    return {
        "images": images,
        "grayscale_figure": save_grayscale_figure(images, results_dir),
        "edge_figure": save_edge_figure(images, results_dir),
    }
