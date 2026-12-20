"""Spatial smoothing of the peppers image with Gaussian and median filters."""

from pathlib import Path

import cv2
import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt

from src.utils import bgr_to_rgb, load_bgr

# A 5x5 window is large enough to show smoothing on a 256x256 image and small
# enough to leave the peppers recognisable. Sigma is set explicitly rather than
# left for OpenCV to infer from the kernel size.
GAUSSIAN_KERNEL_SIZE = 5
GAUSSIAN_SIGMA = 1.0
MEDIAN_KERNEL_SIZE = 5


def gaussian_smooth(image):
    """Smooth with a separable Gaussian kernel."""
    return cv2.GaussianBlur(
        image,
        (GAUSSIAN_KERNEL_SIZE, GAUSSIAN_KERNEL_SIZE),
        GAUSSIAN_SIGMA,
    )


def median_smooth(image):
    """Replace each pixel by the median of its neighbourhood.

    medianBlur requires an odd kernel and an 8-bit image. It is applied to
    each colour channel.
    """
    if image.dtype != "uint8":
        raise TypeError("Median filtering expects the original uint8 image.")
    return cv2.medianBlur(image, MEDIAN_KERNEL_SIZE)


def run(results_dir: Path) -> dict:
    """Save a side-by-side comparison of the original and both smoothed images."""
    original = load_bgr("peppers.png")
    gaussian = gaussian_smooth(original)
    median = median_smooth(original)

    figure, axes = plt.subplots(1, 3, figsize=(12, 4.8), layout="constrained")
    panels = (
        (original, "Original peppers"),
        (
            gaussian,
            f"Gaussian filter\n{GAUSSIAN_KERNEL_SIZE}x{GAUSSIAN_KERNEL_SIZE}, "
            f"sigma = {GAUSSIAN_SIGMA:.1f}",
        ),
        (median, f"Median filter\n{MEDIAN_KERNEL_SIZE}x{MEDIAN_KERNEL_SIZE}"),
    )
    for axis, (image, title) in zip(axes, panels):
        axis.imshow(bgr_to_rgb(image))
        axis.set_title(title)
        axis.axis("off")

    figure.suptitle("Spatial smoothing of peppers")
    output = results_dir / "smoothing_comparison.png"
    figure.savefig(output, bbox_inches="tight", dpi=150)
    plt.close(figure)
    return {
        "gaussian_kernel": GAUSSIAN_KERNEL_SIZE,
        "gaussian_sigma": GAUSSIAN_SIGMA,
        "median_kernel": MEDIAN_KERNEL_SIZE,
        "figure": output,
    }
