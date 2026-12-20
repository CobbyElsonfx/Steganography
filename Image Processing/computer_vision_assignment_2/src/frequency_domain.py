"""Gaussian low-pass and high-pass filtering in the frequency domain."""

from pathlib import Path

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

# D0 = 30 cycles, measured from the centred spectrum. On a 256x256 image this
# keeps the broad structure in the low-pass result and leaves edges and fine
# texture in the high-pass result. A Gaussian mask is used instead of an ideal
# disk so the spatial result does not show the ringing of a sharp cutoff.
CUTOFF_RADIUS = 30.0


def centered_fft(gray: np.ndarray) -> np.ndarray:
    """Compute the 2-D DFT and move the zero-frequency component to the centre."""
    return np.fft.fftshift(np.fft.fft2(gray.astype(np.float64)))


def log_magnitude(spectrum: np.ndarray) -> np.ndarray:
    """Return log(1 + |F|) so the large dynamic range can be displayed."""
    return np.log1p(np.abs(spectrum))


def gaussian_transfer(shape: tuple[int, int], cutoff: float, kind: str) -> np.ndarray:
    """Build a centred Gaussian low-pass or high-pass mask.

    D(u, v) is the distance from the spectrum centre. The low-pass mask is

        H_lp = exp(-D^2 / (2 * D0^2))

    and the high-pass mask is its complement, 1 - H_lp.
    """
    rows, columns = shape
    center_row = rows // 2
    center_column = columns // 2
    yy, xx = np.ogrid[:rows, :columns]
    distance_squared = (yy - center_row) ** 2 + (xx - center_column) ** 2
    low_pass = np.exp(-distance_squared / (2.0 * cutoff ** 2))
    if kind == "low":
        return low_pass
    if kind == "high":
        return 1.0 - low_pass
    raise ValueError("kind must be 'low' or 'high'.")


def inverse_filtered(spectrum: np.ndarray, mask: np.ndarray) -> np.ndarray:
    """Multiply the centred spectrum by a mask, invert the shift, and invert the DFT.

    The imaginary residual of a real image is numerical error and is discarded.
    """
    filtered = np.fft.ifftshift(spectrum * mask)
    spatial = np.fft.ifft2(filtered)
    return np.real(spatial)


def _process(gray: np.ndarray) -> dict:
    spectrum = centered_fft(gray)
    low_mask = gaussian_transfer(gray.shape, CUTOFF_RADIUS, "low")
    high_mask = gaussian_transfer(gray.shape, CUTOFF_RADIUS, "high")
    return {
        "spectrum": log_magnitude(spectrum),
        "low_pass": inverse_filtered(spectrum, low_mask),
        "high_pass": inverse_filtered(spectrum, high_mask),
    }


def _save_panel(name: str, gray: np.ndarray, processed: dict, output: Path) -> None:
    figure, axes = plt.subplots(2, 2, figsize=(8.4, 8.4), layout="constrained")
    axes[0, 0].imshow(gray, cmap="gray", vmin=0, vmax=255)
    axes[0, 0].set_title(f"{name} grayscale")
    axes[0, 1].imshow(processed["spectrum"], cmap="gray")
    axes[0, 1].set_title("Log magnitude spectrum")
    axes[1, 0].imshow(processed["high_pass"], cmap="gray")
    axes[1, 0].set_title(f"Gaussian high-pass, D0 = {CUTOFF_RADIUS:.0f}")
    axes[1, 1].imshow(np.clip(processed["low_pass"], 0, 255), cmap="gray", vmin=0, vmax=255)
    axes[1, 1].set_title(f"Gaussian low-pass, D0 = {CUTOFF_RADIUS:.0f}")
    for axis in axes.ravel():
        axis.axis("off")
    figure.suptitle(f"Frequency-domain filtering of {name}")
    figure.savefig(output, bbox_inches="tight", dpi=150)
    plt.close(figure)


def run(images: dict, results_dir: Path) -> dict:
    """Filter Giant and Lena and save one four-panel figure for each."""
    frequency_dir = results_dir / "frequency_domain"
    frequency_dir.mkdir(parents=True, exist_ok=True)
    outputs = {}
    for name, filename in (("Giant", "giant_frequency_results.png"), ("Lena", "lena_frequency_results.png")):
        processed = _process(images[name])
        output = frequency_dir / filename
        _save_panel(name, images[name], processed, output)
        outputs[name] = output
    return {"cutoff": CUTOFF_RADIUS, "figures": outputs}
