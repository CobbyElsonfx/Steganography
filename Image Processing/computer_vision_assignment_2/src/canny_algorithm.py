"""Canny edge detection implemented as separate pipeline stages.

OpenCV's cv2.Canny is not used. Gaussian smoothing and the Sobel derivatives
are convolutions with explicit kernels. Non-maximum suppression, double
thresholding, and hysteresis are implemented directly.
"""

from collections import deque
from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from scipy.ndimage import convolve

# Sigma 1.4 and a 5x5 kernel follow the scale commonly used for the first
# stage of Canny. The two thresholds are fractions of the strongest suppressed
# gradient, so they do not depend on an arbitrary 0-255 rescaling.
GAUSSIAN_KERNEL_SIZE = 5
GAUSSIAN_SIGMA = 1.4
LOW_THRESHOLD_FRACTION = 0.04
HIGH_THRESHOLD_FRACTION = 0.12

SOBEL_X = np.array(
    [[-1.0, 0.0, 1.0], [-2.0, 0.0, 2.0], [-1.0, 0.0, 1.0]],
    dtype=np.float64,
)
SOBEL_Y = np.array(
    [[-1.0, -2.0, -1.0], [0.0, 0.0, 0.0], [1.0, 2.0, 1.0]],
    dtype=np.float64,
)


def gaussian_smooth(image: np.ndarray, ksize: int = GAUSSIAN_KERNEL_SIZE, sigma: float = GAUSSIAN_SIGMA) -> np.ndarray:
    """Reduce camera and quantisation noise before the derivative is taken."""
    if ksize % 2 == 0:
        raise ValueError("The Gaussian kernel size must be odd.")
    half = ksize // 2
    axis = np.arange(-half, half + 1, dtype=np.float64)
    xx, yy = np.meshgrid(axis, axis)
    kernel = np.exp(-(xx ** 2 + yy ** 2) / (2.0 * sigma ** 2))
    kernel /= kernel.sum()
    return convolve(image.astype(np.float64), kernel, mode="reflect")


def sobel_gradients(image: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Return the horizontal and vertical derivatives from the Sobel kernels."""
    gradient_x = convolve(image, SOBEL_X, mode="reflect")
    gradient_y = convolve(image, SOBEL_Y, mode="reflect")
    return gradient_x, gradient_y


def gradient_magnitude(gradient_x: np.ndarray, gradient_y: np.ndarray) -> np.ndarray:
    """Return the Euclidean gradient magnitude."""
    return np.hypot(gradient_x, gradient_y)


def gradient_direction(gradient_x: np.ndarray, gradient_y: np.ndarray) -> np.ndarray:
    """Return the gradient direction in degrees, folded into [0, 180).

    The direction is perpendicular to the edge. Folding by 180 degrees treats
    opposite directions as the same edge orientation, which is what non-maximum
    suppression needs.
    """
    angle = np.degrees(np.arctan2(gradient_y, gradient_x))
    return np.mod(angle, 180.0)


def non_maximum_suppression(magnitude: np.ndarray, direction: np.ndarray) -> np.ndarray:
    """Keep a pixel only when it is at least as strong as both neighbours along the gradient."""
    padded = np.pad(magnitude, 1, mode="edge")
    center = padded[1:-1, 1:-1]
    east = padded[1:-1, 2:]
    west = padded[1:-1, :-2]
    north = padded[:-2, 1:-1]
    south = padded[2:, 1:-1]
    north_east = padded[:-2, 2:]
    north_west = padded[:-2, :-2]
    south_east = padded[2:, 2:]
    south_west = padded[2:, :-2]

    horizontal = (direction < 22.5) | (direction >= 157.5)
    diagonal_up = (direction >= 22.5) & (direction < 67.5)
    vertical = (direction >= 67.5) & (direction < 112.5)
    diagonal_down = (direction >= 112.5) & (direction < 157.5)

    keep = np.zeros(magnitude.shape, dtype=bool)
    keep[horizontal] = (center[horizontal] >= east[horizontal]) & (center[horizontal] >= west[horizontal])
    keep[diagonal_up] = (center[diagonal_up] >= north_east[diagonal_up]) & (
        center[diagonal_up] >= south_west[diagonal_up]
    )
    keep[vertical] = (center[vertical] >= north[vertical]) & (center[vertical] >= south[vertical])
    keep[diagonal_down] = (center[diagonal_down] >= north_west[diagonal_down]) & (
        center[diagonal_down] >= south_east[diagonal_down]
    )

    suppressed = np.zeros(magnitude.shape, dtype=np.float64)
    suppressed[keep] = magnitude[keep]
    return suppressed


def double_threshold(magnitude: np.ndarray, low: float, high: float) -> np.ndarray:
    """Label pixels as background (0), weak edge (1), or strong edge (2)."""
    if low > high:
        raise ValueError("The low Canny threshold cannot exceed the high threshold.")
    labels = np.zeros(magnitude.shape, dtype=np.uint8)
    labels[magnitude >= low] = 1
    labels[magnitude >= high] = 2
    return labels


def hysteresis_tracking(labels: np.ndarray) -> np.ndarray:
    """Keep weak edge pixels only when they connect, through other weak pixels, to a strong pixel.

    The search is 8-connected. A weak pixel that never touches a strong edge
    is discarded, which removes short responses caused by noise.
    """
    height, width = labels.shape
    strong = labels == 2
    weak = labels == 1
    output = np.zeros((height, width), dtype=np.uint8)
    output[strong] = 255

    queue = deque(zip(*np.nonzero(strong)))
    accepted = strong.copy()
    while queue:
        row, column = queue.popleft()
        for row_offset in (-1, 0, 1):
            for column_offset in (-1, 0, 1):
                next_row = row + row_offset
                next_column = column + column_offset
                if not (0 <= next_row < height and 0 <= next_column < width):
                    continue
                if accepted[next_row, next_column] or not weak[next_row, next_column]:
                    continue
                accepted[next_row, next_column] = True
                output[next_row, next_column] = 255
                queue.append((next_row, next_column))
    return output


def canny_edge_detection(
    gray: np.ndarray,
    low_fraction: float = LOW_THRESHOLD_FRACTION,
    high_fraction: float = HIGH_THRESHOLD_FRACTION,
) -> np.ndarray:
    """Run the full Canny pipeline and return a binary uint8 edge map."""
    smoothed = gaussian_smooth(gray)
    gradient_x, gradient_y = sobel_gradients(smoothed)
    magnitude = gradient_magnitude(gradient_x, gradient_y)
    direction = gradient_direction(gradient_x, gradient_y)
    suppressed = non_maximum_suppression(magnitude, direction)

    peak = float(suppressed.max())
    if peak == 0.0:
        return np.zeros(gray.shape, dtype=np.uint8)
    labels = double_threshold(
        suppressed,
        low=low_fraction * peak,
        high=high_fraction * peak,
    )
    return hysteresis_tracking(labels)


def save_canny_figure(images: dict, results_dir: Path) -> Path:
    """Display the grayscale originals beside the Canny edge maps."""
    edges = {name: canny_edge_detection(gray) for name, gray in images.items()}
    figure, axes = plt.subplots(2, 2, figsize=(8, 8.2), layout="constrained")
    panels = (
        (images["Giant"], "Giant grayscale", True),
        (edges["Giant"], "Giant Canny edges", False),
        (images["Lena"], "Lena grayscale", True),
        (edges["Lena"], "Lena Canny edges", False),
    )
    for axis, (image, title, fixed_range) in zip(axes.ravel(), panels):
        if fixed_range:
            axis.imshow(image, cmap="gray", vmin=0, vmax=255)
        else:
            axis.imshow(image, cmap="gray", vmin=0, vmax=255)
        axis.set_title(title)
        axis.axis("off")
    figure.suptitle("Canny edge detection")
    output = results_dir / "canny_results.png"
    figure.savefig(output, bbox_inches="tight", dpi=150)
    plt.close(figure)
    return output


def run(images: dict, results_dir: Path) -> dict:
    """Apply the manual Canny pipeline to both prepared grayscale images."""
    return {"figure": save_canny_figure(images, results_dir)}
