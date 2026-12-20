"""Synthetic degradation: a known Gaussian blur followed by noise.

The observation model is

    g(x, y) = (h * f)(x, y) + n(x, y)

with circular convolution, so the same point-spread function has an exact
optical transfer function H(u, v). Salt-and-pepper noise is then a replacement
process applied to h * f. It is not additive white noise, and that distinction
matters when inverse and Wiener filters are used later.
"""

import cv2
import numpy as np

# A 15x15 Gaussian with sigma 2.5 is wide enough for the blur to be visible on
# the 256x256 peppers image, while the corresponding transfer function remains
# known exactly.
BLUR_KERNEL_SIZE = 15
BLUR_SIGMA = 2.5
GAUSSIAN_NOISE_SIGMA = 8.0
SALT_PEPPER_AMOUNT = 0.05
RANDOM_SEED = 42


def gaussian_otf(shape: tuple[int, int], ksize: int, sigma: float) -> np.ndarray:
    """Return the DFT of a normalised Gaussian point-spread function.

    The kernel is placed at the origin of a zero image and wrapped with roll.
    Its DFT is then the transfer function of circular convolution with that
    kernel. H(0, 0) equals 1 because the kernel sums to one.
    """
    column = cv2.getGaussianKernel(ksize, sigma)
    kernel = (column @ column.T).astype(np.float64)
    kernel /= kernel.sum()

    point_spread = np.zeros(shape, dtype=np.float64)
    kernel_height, kernel_width = kernel.shape
    point_spread[:kernel_height, :kernel_width] = kernel
    point_spread = np.roll(point_spread, -(kernel_height // 2), axis=0)
    point_spread = np.roll(point_spread, -(kernel_width // 2), axis=1)
    return np.fft.fft2(point_spread)


def apply_blur(image: np.ndarray, otf: np.ndarray) -> np.ndarray:
    """Blur each channel by multiplication with the optical transfer function."""
    blurred = np.empty(image.shape, dtype=np.float64)
    source = image.astype(np.float64)
    for channel in range(source.shape[2]):
        spectrum = np.fft.fft2(source[:, :, channel])
        blurred[:, :, channel] = np.real(np.fft.ifft2(otf * spectrum))
    return blurred


def add_gaussian_noise(image: np.ndarray, sigma: float, rng: np.random.Generator) -> np.ndarray:
    """Add zero-mean white Gaussian noise of the given standard deviation."""
    noise = rng.normal(0.0, sigma, size=image.shape)
    return image.astype(np.float64) + noise


def add_salt_and_pepper(
    image: np.ndarray,
    amount: float,
    rng: np.random.Generator,
) -> np.ndarray:
    """Replace a fraction of pixels by black or white impulses.

    Half of the selected pixels become 255 and the rest become 0. Each pixel
    is chosen at most once, and every colour channel of that pixel is replaced,
    so the impulses appear black and white rather than coloured.
    """
    noisy = np.clip(np.rint(image), 0, 255).astype(np.float64)
    height, width = noisy.shape[:2]
    count = int(round(amount * height * width))
    if count == 0:
        return noisy

    chosen = rng.choice(height * width, size=count, replace=False)
    rows, columns = np.unravel_index(chosen, (height, width))
    salt_count = count // 2
    noisy[rows[:salt_count], columns[:salt_count]] = 255.0
    noisy[rows[salt_count:], columns[salt_count:]] = 0.0
    return noisy


def salt_pepper_variance(image: np.ndarray, amount: float) -> np.ndarray:
    """Estimate impulse-noise power in each channel from the known density.

    A corrupted pixel is replaced by 0 or 255 with equal probability. The
    median of the observed channel stands in for the underlying intensity, so
    the clean image is not used. The returned array has one variance per channel.
    """
    variances = []
    for channel in range(image.shape[2]):
        center = float(np.median(image[:, :, channel]))
        impulse_power = 0.5 * ((255.0 - center) ** 2 + center ** 2)
        variances.append(amount * impulse_power)
    return np.asarray(variances, dtype=np.float64)


def make_degraded_images() -> dict:
    """Blur peppers, then build one Gaussian and one salt-and-pepper observation."""
    from src.utils import as_uint8, load_bgr

    original = load_bgr("peppers.png")
    otf = gaussian_otf(original.shape[:2], BLUR_KERNEL_SIZE, BLUR_SIGMA)
    blurred = apply_blur(original, otf)
    rng = np.random.default_rng(RANDOM_SEED)

    gaussian_observation = np.clip(
        add_gaussian_noise(blurred, GAUSSIAN_NOISE_SIGMA, rng),
        0,
        255,
    )
    salt_pepper_observation = add_salt_and_pepper(blurred, SALT_PEPPER_AMOUNT, rng)

    # The displayed noisy images are 8-bit. Restoration uses those same values
    # so the filter input and the figure are the same observation.
    gaussian_u8 = as_uint8(gaussian_observation)
    salt_pepper_u8 = as_uint8(salt_pepper_observation)
    return {
        "original": original,
        "otf": otf,
        "gaussian": gaussian_u8,
        "salt_pepper": salt_pepper_u8,
        "gaussian_noise_variance": np.full(3, GAUSSIAN_NOISE_SIGMA ** 2),
        "salt_pepper_noise_variance": salt_pepper_variance(
            salt_pepper_u8.astype(np.float64),
            SALT_PEPPER_AMOUNT,
        ),
    }
