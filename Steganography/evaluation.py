"""
Image-quality metrics and visualisations for LSB steganography experiments.

All numeric results are computed from the actual cover and stego images.
"""

from __future__ import annotations

from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
from PIL import Image

from steganography import HEADER_BITS, max_message_capacity, total_channel_count


def mean_squared_error(original: np.ndarray, stego: np.ndarray) -> float:
    """
    Compute the Mean Squared Error between two RGB images.

    MSE = (1 / N) * sum((original - stego)^2)
    where N is the number of channel samples. A smaller MSE means the
    stego image is closer to the original.
    """
    _validate_pair(original, stego)
    difference = original.astype(np.float64) - stego.astype(np.float64)
    return float(np.mean(difference ** 2))


def peak_signal_to_noise_ratio(original: np.ndarray, stego: np.ndarray) -> float:
    """
    Compute Peak Signal-to-Noise Ratio in decibels.

    PSNR = 10 * log10(MAX^2 / MSE), with MAX = 255 for 8-bit images.
    Higher PSNR means less visible distortion. Values above about 40 dB
    are usually considered visually indistinguishable.
    """
    mse = mean_squared_error(original, stego)
    if mse == 0.0:
        return float("inf")
    return float(10.0 * np.log10((255.0 ** 2) / mse))


def modified_channel_statistics(original: np.ndarray, stego: np.ndarray) -> dict[str, float | int]:
    """Count how many colour-channel samples changed after embedding."""
    _validate_pair(original, stego)
    changed_mask = original != stego
    modified = int(np.count_nonzero(changed_mask))
    total = total_channel_count(original)
    percentage = (modified / total) * 100.0 if total else 0.0
    return {
        "modified_channels": modified,
        "total_channels": total,
        "percentage_modified": percentage,
        "unchanged_channels": total - modified,
    }


def embedding_capacity_report(pixels: np.ndarray, message: str) -> dict[str, int | float]:
    """Compare the hidden message size with the image capacity."""
    capacity = max_message_capacity(pixels)
    payload_bytes = len(message.encode("utf-8"))
    payload_bits = payload_bytes * 8
    used_bits = HEADER_BITS + payload_bits
    total_channels = int(capacity["total_channels"])
    return {
        **capacity,
        "message_characters": len(message),
        "message_bytes": payload_bytes,
        "message_bits": payload_bits,
        "header_plus_message_bits": used_bits,
        "capacity_used_percent": (used_bits / total_channels) * 100.0 if total_channels else 0.0,
    }


def evaluate_images(original: np.ndarray, stego: np.ndarray, message: str) -> dict:
    """Collect every required quality and capacity metric in one dictionary."""
    stats = modified_channel_statistics(original, stego)
    capacity = embedding_capacity_report(original, message)
    mse = mean_squared_error(original, stego)
    psnr = peak_signal_to_noise_ratio(original, stego)
    return {
        "mse": mse,
        "psnr_db": psnr,
        **stats,
        **capacity,
    }


def format_evaluation_report(metrics: dict, original_message: str, extracted_message: str) -> str:
    """Turn computed metrics into a readable text report."""
    match = original_message == extracted_message
    psnr_text = "infinite (images are identical)" if np.isinf(metrics["psnr_db"]) else f"{metrics['psnr_db']:.4f} dB"

    lines = [
        "LSB Steganography Evaluation Report",
        "=" * 40,
        "",
        "Image quality",
        f"  Mean Squared Error (MSE):              {metrics['mse']:.8f}",
        f"  Peak Signal-to-Noise Ratio (PSNR):     {psnr_text}",
        f"  Modified pixel channels:               {metrics['modified_channels']}",
        f"  Total pixel channels:                  {metrics['total_channels']}",
        f"  Percentage of modified channels:       {metrics['percentage_modified']:.6f}%",
        "",
        "Message embedding capacity",
        f"  Header bits:                           {metrics['header_bits']}",
        f"  Maximum message bytes:                 {metrics['max_message_bytes']}",
        f"  Usable message bits:                   {metrics['usable_message_bits']}",
        f"  Hidden message characters:             {metrics['message_characters']}",
        f"  Hidden message bytes (UTF-8):          {metrics['message_bytes']}",
        f"  Hidden message bits:                   {metrics['message_bits']}",
        f"  Header + message bits used:            {metrics['header_plus_message_bits']}",
        f"  Capacity used:                         {metrics['capacity_used_percent']:.6f}%",
        "",
        "Message recovery",
        f"  Original message:                      {original_message}",
        f"  Extracted message:                     {extracted_message}",
        f"  Messages match:                        {match}",
        "",
        "Interpretation",
        "  LSB embedding changes a channel by at most 1 intensity level.",
        "  A very small MSE and a high PSNR indicate that the cover image",
        "  and the steganographic image are visually almost identical.",
        "  Only channels whose original LSB differed from the message bit",
        "  are modified, so typically about half of the used channels change.",
    ]
    return "\n".join(lines) + "\n"


def save_evaluation_report(report_text: str, output_path: str | Path) -> Path:
    """Write the evaluation report to a UTF-8 text file."""
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(report_text, encoding="utf-8")
    return path


def amplified_difference(original: np.ndarray, stego: np.ndarray, gain: int = 255) -> np.ndarray:
    """
    Build a visible difference image.

    Absolute differences after LSB embedding are 0 or 1, which look black.
    Multiplying by a large gain (default 255) turns every changed channel
    into a bright pixel so the embedding pattern can be inspected.
    """
    _validate_pair(original, stego)
    difference = np.abs(original.astype(np.int16) - stego.astype(np.int16))
    amplified = np.clip(difference * gain, 0, 255).astype(np.uint8)
    return amplified


def pixel_binary_table(
    original: np.ndarray,
    stego: np.ndarray,
    rows: int = 2,
    cols: int = 4,
) -> str:
    """
    Format original and modified pixel values in decimal and binary.

    The table covers the top-left block of pixels, which is where the
    length header and the start of the message are stored.
    """
    _validate_pair(original, stego)
    height, width, _ = original.shape
    rows = min(rows, height)
    cols = min(cols, width)
    channel_names = ("R", "G", "B")

    lines = [
        "Original and modified pixel values (decimal and binary)",
        "The LSB of each channel is the rightmost bit.",
        "",
        f"{'Pixel':<10}{'Ch':<4}{'Orig':>6}{'Orig binary':>14}{'Stego':>8}{'Stego binary':>14}{'LSB orig':>10}{'LSB stego':>11}",
        "-" * 77,
    ]

    for row in range(rows):
        for col in range(cols):
            pixel_label = f"({row},{col})"
            for channel_index, channel_name in enumerate(channel_names):
                original_value = int(original[row, col, channel_index])
                stego_value = int(stego[row, col, channel_index])
                original_binary = format(original_value, "08b")
                stego_binary = format(stego_value, "08b")
                lines.append(
                    f"{pixel_label:<10}{channel_name:<4}{original_value:>6}"
                    f"{original_binary:>14}{stego_value:>8}{stego_binary:>14}"
                    f"{original_value & 1:>10}{stego_value & 1:>11}"
                )
            pixel_label = ""

    return "\n".join(lines) + "\n"


def save_text(content: str, output_path: str | Path) -> Path:
    """Save a UTF-8 text artefact."""
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")
    return path


def save_rgb_image(pixels: np.ndarray, output_path: str | Path) -> Path:
    """Save an RGB array as PNG."""
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.asarray(pixels, dtype=np.uint8), mode="RGB").save(path, format="PNG")
    return path


def zoom_top_left(pixels: np.ndarray, rows: int = 24, cols: int = 80) -> np.ndarray:
    """Return a top-left crop so the sequential LSB embedding region is visible."""
    height, width, _ = pixels.shape
    return pixels[: min(rows, height), : min(cols, width)]


def plot_image_comparison(
    original: np.ndarray,
    stego: np.ndarray,
    difference: np.ndarray,
    output_path: str | Path,
) -> Path:
    """Save original, stego, full difference, and a zoomed difference crop."""
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)

    figure, axes = plt.subplots(2, 2, figsize=(12, 9))
    axes[0, 0].imshow(original)
    axes[0, 0].set_title("Original image")
    axes[0, 1].imshow(stego)
    axes[0, 1].set_title("Steganographic image")
    axes[1, 0].imshow(difference)
    axes[1, 0].set_title("Amplified pixel difference (x255)")
    axes[1, 1].imshow(zoom_top_left(difference), interpolation="nearest")
    axes[1, 1].set_title("Zoomed difference: top-left embedding region")

    for axis in axes.ravel():
        axis.axis("off")

    figure.tight_layout()
    figure.savefig(path, dpi=150, bbox_inches="tight")
    plt.close(figure)
    return path


def plot_histogram_comparison(
    original: np.ndarray,
    stego: np.ndarray,
    output_path: str | Path,
) -> Path:
    """
    Compare RGB histograms of the cover and stego images.

    Because LSB changes are tiny, the two histograms almost overlap.
    """
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)
    colours = ("red", "green", "blue")
    channel_titles = ("Red channel", "Green channel", "Blue channel")

    figure, axes = plt.subplots(1, 3, figsize=(14, 4))
    bins = np.arange(257)

    for channel_index, axis in enumerate(axes):
        axis.hist(
            original[:, :, channel_index].ravel(),
            bins=bins,
            color=colours[channel_index],
            alpha=0.55,
            label="Original",
        )
        axis.hist(
            stego[:, :, channel_index].ravel(),
            bins=bins,
            color="black",
            alpha=0.35,
            label="Steganographic",
        )
        axis.set_title(channel_titles[channel_index])
        axis.set_xlabel("Intensity")
        axis.set_ylabel("Pixel count")
        axis.set_xlim(0, 255)
        axis.legend()

    figure.suptitle("Histogram comparison: original vs steganographic image")
    figure.tight_layout()
    figure.savefig(path, dpi=150, bbox_inches="tight")
    plt.close(figure)
    return path


def plot_message_comparison(
    original_message: str,
    extracted_message: str,
    output_path: str | Path,
) -> Path:
    """Save a simple figure that shows the message before hiding and after extraction."""
    path = Path(output_path)
    path.parent.mkdir(parents=True, exist_ok=True)

    figure, axis = plt.subplots(figsize=(10, 4))
    axis.axis("off")
    match = original_message == extracted_message
    text = (
        "Message before hiding and after extraction\n\n"
        f"Original secret message:\n{original_message}\n\n"
        f"Extracted message:\n{extracted_message}\n\n"
        f"Exact match: {match}"
    )
    axis.text(
        0.02,
        0.95,
        text,
        va="top",
        ha="left",
        fontsize=11,
        family="monospace",
        wrap=True,
    )
    figure.tight_layout()
    figure.savefig(path, dpi=150, bbox_inches="tight")
    plt.close(figure)
    return path


def generate_all_visualisations(
    original: np.ndarray,
    stego: np.ndarray,
    original_message: str,
    extracted_message: str,
    results_dir: str | Path,
) -> dict[str, Path]:
    """Create every required visualisation and return the saved file paths."""
    results_path = Path(results_dir)
    results_path.mkdir(parents=True, exist_ok=True)

    difference = amplified_difference(original, stego)
    zoomed_difference = zoom_top_left(difference)
    binary_table = pixel_binary_table(original, stego)

    outputs = {
        "original_image": save_rgb_image(original, results_path / "original.png"),
        "stego_image": save_rgb_image(stego, results_path / "steganographic.png"),
        "difference_image": save_rgb_image(difference, results_path / "difference_amplified.png"),
        "difference_zoom": save_rgb_image(
            zoomed_difference, results_path / "difference_amplified_zoom.png"
        ),
        "comparison_figure": plot_image_comparison(
            original, stego, difference, results_path / "image_comparison.png"
        ),
        "histogram_figure": plot_histogram_comparison(
            original, stego, results_path / "histogram_comparison.png"
        ),
        "message_figure": plot_message_comparison(
            original_message, extracted_message, results_path / "message_comparison.png"
        ),
        "binary_table": save_text(binary_table, results_path / "pixel_binary_comparison.txt"),
    }
    return outputs


def _validate_pair(original: np.ndarray, stego: np.ndarray) -> None:
    """Ensure two images can be compared pixel by pixel."""
    if original.shape != stego.shape:
        raise ValueError("Original and steganographic images must have the same shape.")
    if original.dtype != np.uint8 or stego.dtype != np.uint8:
        raise ValueError("Both images must use uint8 pixel values.")
