"""
LSB image steganography: hide and recover a UTF-8 text message in an RGB image.

The algorithm is implemented from scratch. Each selected colour channel stores
one message bit in its least significant bit (LSB). A 32-bit header records the
message length in bytes so decoding knows exactly how many bits to read.
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image

# Number of bits used to store the payload length (in bytes).
HEADER_BITS = 32
# Maximum payload size that a 32-bit unsigned length field can describe.
MAX_PAYLOAD_BYTES = (1 << HEADER_BITS) - 1


class SteganographyError(Exception):
    """Raised when encoding or decoding cannot be completed safely."""


def load_image(image_path: str | Path) -> np.ndarray:
    """
    Load an image and return it as an RGB NumPy array of dtype uint8.

    Parameters
    ----------
    image_path:
        Path to a readable image file.

    Returns
    -------
    numpy.ndarray
        Array with shape (height, width, 3) and values in 0..255.
    """
    path = Path(image_path)
    if not path.is_file():
        raise SteganographyError(f"Image file not found: {path}")

    try:
        with Image.open(path) as image:
            rgb_image = image.convert("RGB")
            pixels = np.array(rgb_image, dtype=np.uint8)
    except OSError as exc:
        raise SteganographyError(f"Could not read image '{path}': {exc}") from exc

    if pixels.ndim != 3 or pixels.shape[2] != 3:
        raise SteganographyError("Expected an RGB image with three colour channels.")
    if pixels.size == 0:
        raise SteganographyError("The image is empty.")

    return pixels


def save_image(pixels: np.ndarray, output_path: str | Path) -> Path:
    """
    Save an RGB pixel array as a PNG file.

    PNG is required because it is lossless. JPEG compression would destroy
    the least significant bits that carry the hidden message.
    """
    path = Path(output_path)
    if path.suffix.lower() != ".png":
        raise SteganographyError("Steganographic images must be saved as PNG.")

    path.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(np.asarray(pixels, dtype=np.uint8), mode="RGB").save(path, format="PNG")
    return path


def image_dimensions(pixels: np.ndarray) -> tuple[int, int, int]:
    """Return (height, width, channels) for an RGB image array."""
    _validate_pixel_array(pixels)
    height, width, channels = pixels.shape
    return int(height), int(width), int(channels)


def total_channel_count(pixels: np.ndarray) -> int:
    """Return the number of colour-channel samples in the image."""
    _validate_pixel_array(pixels)
    return int(pixels.size)


def max_message_bytes(pixels: np.ndarray) -> int:
    """
    Return the largest UTF-8 payload, in bytes, that can be hidden.

    Each channel stores one bit. The first HEADER_BITS channels store the
    payload length, so the remaining bits are available for the message.
    """
    available_bits = total_channel_count(pixels) - HEADER_BITS
    if available_bits < 8:
        return 0
    return available_bits // 8


def max_message_capacity(pixels: np.ndarray) -> dict[str, int | float]:
    """
    Summarise how much secret data the cover image can hold.

    Capacity is reported in bits, bytes, and approximate ASCII characters.
    """
    channels = total_channel_count(pixels)
    payload_bytes = max_message_bytes(pixels)
    payload_bits = payload_bytes * 8
    return {
        "total_channels": channels,
        "header_bits": HEADER_BITS,
        "usable_message_bits": payload_bits,
        "max_message_bytes": payload_bytes,
        "max_ascii_characters": payload_bytes,
        "bits_per_pixel": 3,
    }


def text_to_utf8_bytes(message: str) -> bytes:
    """Encode a Python string as UTF-8 bytes."""
    if not isinstance(message, str):
        raise SteganographyError("The secret message must be a text string.")
    if message == "":
        raise SteganographyError("The secret message cannot be empty.")
    return message.encode("utf-8")


def bytes_to_bits(data: bytes) -> str:
    """Convert a byte sequence into a string of '0' and '1' characters."""
    return "".join(f"{byte:08b}" for byte in data)


def bits_to_bytes(bits: str) -> bytes:
    """Convert a bit string whose length is a multiple of 8 into bytes."""
    if len(bits) % 8 != 0:
        raise SteganographyError("Bit string length must be a multiple of 8.")
    if any(bit not in "01" for bit in bits):
        raise SteganographyError("Bit string may contain only '0' and '1'.")
    return bytes(int(bits[index : index + 8], 2) for index in range(0, len(bits), 8))


def length_to_header_bits(payload_length: int) -> str:
    """Encode the payload length as a 32-bit binary header."""
    if payload_length < 0 or payload_length > MAX_PAYLOAD_BYTES:
        raise SteganographyError("Payload length is outside the supported range.")
    return f"{payload_length:032b}"


def header_bits_to_length(header_bits: str) -> int:
    """Decode a 32-bit binary header into a payload length in bytes."""
    if len(header_bits) != HEADER_BITS:
        raise SteganographyError("Header must contain exactly 32 bits.")
    return int(header_bits, 2)


def _validate_pixel_array(pixels: np.ndarray) -> None:
    """Check that the array looks like an 8-bit RGB image."""
    if not isinstance(pixels, np.ndarray):
        raise SteganographyError("Pixel data must be a NumPy array.")
    if pixels.ndim != 3 or pixels.shape[2] != 3:
        raise SteganographyError("Pixel data must have shape (height, width, 3).")
    if pixels.dtype != np.uint8:
        raise SteganographyError("Pixel values must be 8-bit unsigned integers.")


def _flatten_channels(pixels: np.ndarray) -> np.ndarray:
    """Return a 1-D view of every colour channel in raster order (R, G, B, ...)."""
    return pixels.reshape(-1)


def _set_lsb(channel_value: int, bit: int) -> int:
    """
    Replace the least significant bit of one channel with a message bit.

    Example: channel 154 (10011010) with bit 1 becomes 155 (10011011).
    The change is at most 1 intensity level, which is invisible to the eye.
    """
    return (int(channel_value) & 0b11111110) | int(bit)


def _get_lsb(channel_value: int) -> int:
    """Return the least significant bit of one channel value."""
    return int(channel_value) & 1


def encode_message(pixels: np.ndarray, message: str) -> np.ndarray:
    """
    Hide a secret text message inside a copy of the cover image.

    Steps
    -----
    1. Convert the message to UTF-8 bytes, then to bits.
    2. Prefix a 32-bit header that stores the payload length in bytes.
    3. Walk the image channel by channel and replace each LSB with one bit
       from the header + payload bit stream.
    4. Leave unused channels unchanged.
    """
    _validate_pixel_array(pixels)
    payload = text_to_utf8_bytes(message)

    capacity = max_message_bytes(pixels)
    if len(payload) > capacity:
        raise SteganographyError(
            f"Message is too large: {len(payload)} bytes required, "
            f"but this image can hide at most {capacity} bytes."
        )

    bit_stream = length_to_header_bits(len(payload)) + bytes_to_bits(payload)
    stego_pixels = pixels.copy()
    flat_channels = _flatten_channels(stego_pixels)

    for index, bit_character in enumerate(bit_stream):
        flat_channels[index] = _set_lsb(flat_channels[index], int(bit_character))

    return stego_pixels


def decode_message(pixels: np.ndarray) -> str:
    """
    Recover a hidden UTF-8 message from a steganographic image.

    The decoder reads the 32-bit length header first, then reads exactly
    that many payload bytes from the following channel LSBs.
    """
    _validate_pixel_array(pixels)
    flat_channels = _flatten_channels(pixels)

    if flat_channels.size < HEADER_BITS:
        raise SteganographyError("Image is too small to contain a length header.")

    header_bits = "".join(str(_get_lsb(flat_channels[index])) for index in range(HEADER_BITS))
    payload_length = header_bits_to_length(header_bits)

    if payload_length <= 0:
        raise SteganographyError(
            "No valid hidden message was found. The length header is empty or invalid."
        )

    required_bits = HEADER_BITS + (payload_length * 8)
    if required_bits > flat_channels.size:
        raise SteganographyError(
            "The length header claims a payload larger than this image can hold."
        )
    if payload_length > max_message_bytes(pixels):
        raise SteganographyError("Decoded payload length exceeds the image capacity.")

    payload_bits = "".join(
        str(_get_lsb(flat_channels[index]))
        for index in range(HEADER_BITS, required_bits)
    )
    payload = bits_to_bytes(payload_bits)

    try:
        return payload.decode("utf-8")
    except UnicodeDecodeError as exc:
        raise SteganographyError(
            "Extracted bytes are not valid UTF-8 text. "
            "The image may not contain a message produced by this program."
        ) from exc


def describe_lsb_replacement(original_value: int, message_bit: int) -> dict[str, str | int]:
    """
    Show, for teaching purposes, how one channel LSB is replaced.

    Returns the original value, its binary form, the new value, and the
    new binary form after the least significant bit has been overwritten.
    """
    if not 0 <= original_value <= 255:
        raise SteganographyError("Channel values must be in the range 0..255.")
    if message_bit not in (0, 1):
        raise SteganographyError("A message bit must be 0 or 1.")

    new_value = _set_lsb(original_value, message_bit)
    return {
        "original_value": original_value,
        "original_binary": f"{original_value:08b}",
        "message_bit": message_bit,
        "new_value": new_value,
        "new_binary": f"{new_value:08b}",
        "changed": original_value != new_value,
    }
