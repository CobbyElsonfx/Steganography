"""
Main program for the LSB image steganography demonstration.

Run a full experiment:
    py -3 main.py --demo

Hide a message:
    py -3 main.py --encode --image assets/original.png --message "Secret text"

Recover a message:
    py -3 main.py --decode --image results/steganographic.png

Interactive mode (prompts for a secret message):
    py -3 main.py
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from evaluation import (
    evaluate_images,
    format_evaluation_report,
    generate_all_visualisations,
    save_evaluation_report,
    save_text,
)
from steganography import (
    SteganographyError,
    decode_message,
    encode_message,
    image_dimensions,
    load_image,
    max_message_capacity,
    save_image,
)

PROJECT_ROOT = Path(__file__).resolve().parent
ASSETS_DIR = PROJECT_ROOT / "assets"
RESULTS_DIR = PROJECT_ROOT / "results"
DEFAULT_IMAGE = ASSETS_DIR / "original.png"
DEFAULT_STEGO = RESULTS_DIR / "steganographic.png"
DEMO_MESSAGE = (
    "Meet me at the library at 6pm. This secret message is hidden with LSB steganography. "
    "The cover image should look unchanged, while the least significant bits carry the text."
)


def create_sample_cover_image(output_path: Path, width: int = 640, height: int = 480) -> Path:
    """
    Create a colourful RGB cover image for the demonstration.

    The scene is generated procedurally so the project is self-contained
    and does not depend on downloading a photograph.
    """
    output_path.parent.mkdir(parents=True, exist_ok=True)

    y_coords = np.linspace(0.0, 1.0, height, dtype=np.float64)[:, None]
    x_coords = np.linspace(0.0, 1.0, width, dtype=np.float64)[None, :]

    sky_r = 70 + 90 * (1.0 - y_coords) + 20 * np.sin(6.0 * x_coords)
    sky_g = 130 + 80 * (1.0 - y_coords) + 15 * np.cos(5.0 * x_coords)
    sky_b = 190 + 50 * (1.0 - y_coords)

    hill = 0.58 + 0.08 * np.sin(4.0 * np.pi * x_coords) + 0.04 * np.sin(11.0 * np.pi * x_coords)
    ground = y_coords > hill

    red = np.where(ground, 46 + 40 * y_coords + 18 * x_coords, sky_r)
    green = np.where(ground, 110 + 50 * (1.0 - y_coords) + 10 * x_coords, sky_g)
    blue = np.where(ground, 42 + 20 * x_coords, sky_b)

    sun_x, sun_y, sun_radius = 0.78, 0.22, 0.09
    sun = ((x_coords - sun_x) ** 2 + (y_coords - sun_y) ** 2) <= sun_radius ** 2
    red = np.where(sun, 255, red)
    green = np.where(sun, 214, green)
    blue = np.where(sun, 64, blue)

    rng = np.random.default_rng(42)
    texture = rng.integers(-8, 9, size=(height, width, 1))
    pixels = np.stack([red, green, blue], axis=2)
    pixels = np.clip(pixels + texture, 0, 255).astype(np.uint8)

    Image.fromarray(pixels, mode="RGB").save(output_path, format="PNG")
    return output_path


def ensure_cover_image(image_path: Path) -> Path:
    """Create the default cover image if the requested file is missing."""
    if image_path.is_file():
        return image_path
    if image_path.resolve() == DEFAULT_IMAGE.resolve():
        print(f"Cover image not found. Creating a sample image at {image_path}")
        return create_sample_cover_image(image_path)
    raise SteganographyError(f"Image file not found: {image_path}")


def print_phase_1(pixels: np.ndarray, image_path: Path) -> None:
    """Display image dimensions, sample pixels, and hiding capacity."""
    height, width, channels = image_dimensions(pixels)
    capacity = max_message_capacity(pixels)

    print("\nPhase 1: Image Preparation")
    print("-" * 40)
    print(f"Image path:          {image_path}")
    print(f"Dimensions:          {width} x {height} pixels, {channels} channels")
    print(f"Data type:           {pixels.dtype}")
    print("Top-left 2x2 pixels (R, G, B):")
    print(pixels[:2, :2])
    print(f"Total channels:      {capacity['total_channels']}")
    print(f"Header bits:         {capacity['header_bits']}")
    print(f"Maximum message:     {capacity['max_message_bytes']} bytes")
    print(f"Usable message bits: {capacity['usable_message_bits']}")


def prompt_for_message() -> str:
    """Read a non-empty secret message from the user."""
    try:
        message = input("Enter the secret message to hide: ").strip()
    except EOFError as exc:
        raise SteganographyError("No secret message was provided.") from exc
    if not message:
        raise SteganographyError("The secret message cannot be empty.")
    return message


def run_encode_decode_experiment(
    image_path: Path,
    message: str,
    stego_path: Path,
    results_dir: Path,
) -> str:
    """
    Run Phases 1-4: prepare, hide, extract, visualise, and evaluate.

    Returns the extracted message after verifying that it matches.
    """
    pixels = load_image(image_path)
    print_phase_1(pixels, image_path)

    print("\nPhase 2: Message Encoding (Hiding)")
    print("-" * 40)
    print(f"Secret message:      {message}")
    payload = message.encode("utf-8")
    print(f"UTF-8 bytes:         {len(payload)}")
    print(f"Message bits:        {len(payload) * 8}")
    print("Each selected channel LSB is replaced with one bit from the")
    print("32-bit length header followed by the UTF-8 message bits.")

    stego_pixels = encode_message(pixels, message)
    save_image(stego_pixels, stego_path)
    print(f"Steganographic image saved to: {stego_path}")

    print("\nPhase 3: Message Decoding (Unhiding)")
    print("-" * 40)
    loaded_stego = load_image(stego_path)
    extracted = decode_message(loaded_stego)
    print(f"Extracted message:   {extracted}")
    if extracted != message:
        raise SteganographyError("Extracted message does not match the original secret message.")
    print("Verification:        SUCCESS - extracted message matches the original.")

    print("\nPhase 4: Visualisation and Evaluation")
    print("-" * 40)
    outputs = generate_all_visualisations(
        pixels, loaded_stego, message, extracted, results_dir
    )
    metrics = evaluate_images(pixels, loaded_stego, message)
    report = format_evaluation_report(metrics, message, extracted)
    report_path = save_evaluation_report(report, results_dir / "evaluation_results.txt")
    save_text(
        f"Original message:\n{message}\n\nExtracted message:\n{extracted}\n\nMatch: {message == extracted}\n",
        results_dir / "message_before_and_after.txt",
    )

    print(report)
    print("Generated files:")
    for name, path in outputs.items():
        print(f"  {name}: {path}")
    print(f"  evaluation_report: {report_path}")
    return extracted


def run_decode_only(image_path: Path) -> str:
    """Load a steganographic image and print the recovered message."""
    pixels = load_image(image_path)
    message = decode_message(pixels)
    print("Recovered message:")
    print(message)
    return message


def build_parser() -> argparse.ArgumentParser:
    """Create the command-line interface."""
    parser = argparse.ArgumentParser(
        description="Hide and recover text in an image using LSB steganography."
    )
    parser.add_argument("--demo", action="store_true", help="Run the full demonstration with a sample message.")
    parser.add_argument("--encode", action="store_true", help="Hide a message in a cover image.")
    parser.add_argument("--decode", action="store_true", help="Extract a hidden message from a stego image.")
    parser.add_argument("--image", type=Path, default=DEFAULT_IMAGE, help="Path to the input image.")
    parser.add_argument("--message", type=str, default=None, help="Secret message to hide.")
    parser.add_argument("--output", type=Path, default=DEFAULT_STEGO, help="Path for the steganographic PNG.")
    parser.add_argument(
        "--results",
        type=Path,
        default=RESULTS_DIR,
        help="Directory for generated images, graphs, and reports.",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    """Program entry point with input validation and error handling."""
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        if args.decode:
            run_decode_only(args.image)
            return 0

        image_path = ensure_cover_image(args.image)

        if args.demo:
            message = DEMO_MESSAGE
        elif args.message is not None:
            message = args.message.strip()
            if not message:
                raise SteganographyError("The secret message cannot be empty.")
        else:
            message = prompt_for_message()

        if args.encode and not args.demo:
            pixels = load_image(image_path)
            print_phase_1(pixels, image_path)
            stego_pixels = encode_message(pixels, message)
            save_image(stego_pixels, args.output)
            extracted = decode_message(load_image(args.output))
            print(f"Steganographic image saved to: {args.output}")
            print(f"Round-trip check: {extracted == message}")
            if extracted != message:
                raise SteganographyError("Round-trip verification failed.")
            return 0

        run_encode_decode_experiment(image_path, message, args.output, args.results)
        return 0

    except SteganographyError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 1
    except KeyboardInterrupt:
        print("\nCancelled by user.", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
