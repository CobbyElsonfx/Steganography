"""Run every question of Computer Vision Assignment 2 and save the results."""

from pathlib import Path

from src import (
    canny_algorithm,
    contrast_stretching,
    edge_detection,
    frequency_domain,
    image_denoising,
    image_smoothing,
)
from src.utils import project_root


def _required_outputs(root: Path) -> list[Path]:
    part_one = root / "results" / "part_one"
    part_two = root / "results" / "part_two"
    frequency = part_two / "frequency_domain"
    return [
        part_one / "contrast_stretching.png",
        part_one / "contrast_histograms.png",
        part_one / "smoothing_comparison.png",
        part_one / "noise_comparison.png",
        part_one / "denoising_comparison.png",
        part_one / "psnr_results.csv",
        part_two / "grayscale_images.png",
        part_two / "edge_detection_comparison.png",
        part_two / "canny_results.png",
        frequency / "giant_frequency_results.png",
        frequency / "lena_frequency_results.png",
    ]


def main() -> None:
    root = project_root()
    part_one = root / "results" / "part_one"
    part_two = root / "results" / "part_two"
    part_one.mkdir(parents=True, exist_ok=True)
    part_two.mkdir(parents=True, exist_ok=True)

    print("Part One, Question 1: contrast stretching")
    contrast = contrast_stretching.run(part_one)
    print(
        f"  r_min={contrast['r_min']:.0f}, r_max={contrast['r_max']:.0f}, "
        f"std {contrast['original_std']:.4f} -> {contrast['restored_std']:.4f}, "
        f"levels {contrast['original_levels']} -> {contrast['restored_levels']}"
    )

    print("Part One, Question 2: Gaussian and median smoothing")
    smoothing = image_smoothing.run(part_one)
    print(
        f"  Gaussian {smoothing['gaussian_kernel']}x{smoothing['gaussian_kernel']}, "
        f"sigma={smoothing['gaussian_sigma']}; median {smoothing['median_kernel']}x{smoothing['median_kernel']}"
    )

    print("Part One, Question 3: noise, inverse filtering, and Wiener filtering")
    denoising = image_denoising.run(part_one)
    print(f"  inverse epsilon={denoising['inverse_epsilon']}, max gain={denoising['inverse_max_gain']:.2f}")
    print(f"  Gaussian Wiener K per channel={np_round(denoising['gaussian_k'])}")
    print(f"  Salt-and-pepper Wiener K per channel={np_round(denoising['salt_pepper_k'])}")
    for name, score in denoising["scores"].items():
        print(f"  PSNR {name}: {score:.6f} dB")

    print("Part Two A: grayscale preparation, Sobel, Laplacian, and Canny")
    edges = edge_detection.run(part_two)
    canny = canny_algorithm.run(edges["images"], part_two)
    print(f"  Canny figure: {canny['figure'].name}")

    print("Part Two B: frequency-domain high-pass and low-pass filtering")
    frequency = frequency_domain.run(edges["images"], part_two)
    print(f"  Gaussian cutoff D0={frequency['cutoff']:.0f}")

    missing = [path for path in _required_outputs(root) if not path.is_file() or path.stat().st_size == 0]
    if missing:
        raise SystemExit("Missing or empty results:\n" + "\n".join(str(path) for path in missing))

    print("All required results were written.")


def np_round(values) -> str:
    return ", ".join(f"{float(value):.6f}" for value in values)


if __name__ == "__main__":
    main()
