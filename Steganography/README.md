# Image Steganography using Least Significant Bit (LSB)

This project demonstrates how a secret text message can be hidden inside a digital RGB image and later recovered without noticeably changing the cover image. The LSB algorithm is implemented from scratch in Python using NumPy, Pillow, and Matplotlib.

## Objective

Show, step by step, that:

1. A cover image can store a hidden UTF-8 message in the least significant bits of its colour channels.
2. The resulting steganographic image looks almost identical to the original.
3. The hidden message can be extracted exactly from the saved PNG file.
4. Standard image-quality metrics confirm that the visual change is extremely small.

## What steganography is

Steganography is the practice of hiding information inside an ordinary-looking object, called the **cover**. In this project the cover is a digital image, and the object that leaves the sender is the **steganographic image** (or stego image). A person who looks at the stego image should see a normal picture. Only someone who knows the extraction method can recover the secret message.

The word comes from the Greek *steganos* (covered) and *graphein* (writing): covered writing.

## Steganography and cryptography

Cryptography and steganography both protect information, but they do it in different ways.

| | Cryptography | Steganography |
|---|---|---|
| Goal | Make a message unreadable | Hide the fact that a message exists |
| What an observer sees | Obvious ciphertext | An ordinary image, audio file, or text |
| Typical output | Scrambled characters | A normal-looking cover object |
| Failure mode | The cipher is broken | The hidden communication is detected |

A strong system can use both: encrypt the message first, then hide the ciphertext inside an image. This project focuses on hiding, not encryption.

## Why the LSB method works

An 8-bit colour channel stores an intensity from 0 to 255. In binary, that value has eight bits. The leftmost bit is the most significant bit: changing it alters the intensity by 128. The rightmost bit is the **least significant bit**: changing it alters the intensity by only 1.

Human vision cannot reliably notice a change of one intensity level. LSB steganography therefore replaces the least significant bit of selected channels with bits from the secret message. The picture still looks the same, but those tiny bits now carry hidden data.

For an RGB image, each pixel has three channels, so each pixel can store three message bits.

## How binary message encoding works

Computers store text as bytes. This project uses **UTF-8**:

1. The secret string is converted to UTF-8 bytes.
2. Each byte is written as eight bits.
3. Those bits are concatenated into one bit stream.

Example: the ASCII character `A` has decimal value 65, which is the byte `01000001`.

A 32-bit header is placed in front of the message bits. The header stores the payload length in bytes. Without this length, the decoder would not know where the message ends.

## How hiding works

1. Load the cover image as an RGB array of shape `(height, width, 3)`.
2. Convert the secret message to a bit stream: `header bits + message bits`.
3. Visit colour channels in raster order: pixel `(0,0)` red, green, blue, then pixel `(0,1)`, and so on.
4. For each bit, replace the channel LSB:

   `new_value = (old_value AND 11111110) OR message_bit`

5. Leave unused channels unchanged.
6. Save the result as a **PNG** file.

## How extraction works

1. Load the steganographic PNG independently.
2. Read the LSB of the first 32 channels. That is the payload length.
3. Read the next `length * 8` LSBs.
4. Group the bits into bytes and decode them as UTF-8 text.

If the PNG was saved without lossy recompression, the extracted text matches the original message exactly.

## Manually worked example: hiding ASCII `A`

ASCII `A` = 65 = `01000001`. The eight message bits are therefore:

`0 1 0 0 0 0 0 1`

Suppose the first eight colour channels of the cover image are:

| Channel | Decimal | Binary |
|---|---:|---|
| Pixel (0,0) R | 154 | `10011010` |
| Pixel (0,0) G | 201 | `11001001` |
| Pixel (0,0) B | 87 | `01010111` |
| Pixel (0,1) R | 42 | `00101010` |
| Pixel (0,1) G | 199 | `11000111` |
| Pixel (0,1) B | 13 | `00001101` |
| Pixel (0,2) R | 250 | `11111010` |
| Pixel (0,2) G | 76 | `01001100` |

Replace each LSB with the corresponding message bit:

| Channel | Original | Message bit | New binary | New decimal | Changed? |
|---|---|---|---|---:|---|
| (0,0) R | `10011010` | 0 | `10011010` | 154 | No |
| (0,0) G | `11001001` | 1 | `11001001` | 201 | No |
| (0,0) B | `01010111` | 0 | `01010110` | 86 | Yes |
| (0,1) R | `00101010` | 0 | `00101010` | 42 | No |
| (0,1) G | `11000111` | 0 | `11000110` | 198 | Yes |
| (0,1) B | `00001101` | 0 | `00001100` | 12 | Yes |
| (0,2) R | `11111010` | 0 | `11111010` | 250 | No |
| (0,2) G | `01001100` | 1 | `01001101` | 77 | Yes |

To extract the character, read the eight LSBs from the stego channels:

`0 1 0 0 0 0 0 1` = `01000001` = 65 = `A`

Four of the eight channels changed by 1. The other four already had the required LSB, so they stayed the same. In a real image this change is invisible.

The full program stores a 32-bit length header before the message bits. The teaching example above hides only the character bits so the bit replacement is easy to follow by hand.

## Advantages of LSB steganography

- Simple to implement and explain.
- High capacity: an RGB image stores three bits per pixel.
- Very small visual distortion.
- Fast encoding and decoding.
- Exact recovery when a lossless format such as PNG is used.

## Limitations of LSB steganography

- Fragile: cropping, resizing, filtering, or JPEG recompression can destroy the hidden bits.
- Easy to detect with statistical analysis if a large fraction of channels is used.
- No built-in secrecy: anyone who knows the method can extract the bits.
- Sequential embedding is a simple pattern; more advanced methods scatter bits with a key.
- Capacity is limited by the number of channels and by the need to keep changes inconspicuous.

## Why PNG is preferred over JPEG

PNG uses **lossless** compression. Every pixel value that is saved is restored exactly when the file is opened. The hidden LSBs therefore survive.

JPEG uses **lossy** compression. It discards fine detail that human vision is less sensitive to. That discarded detail includes many least significant bits. After a JPEG save-and-reload cycle, the extracted bits are usually wrong and the secret message cannot be recovered.

For that reason this project always writes the steganographic image as PNG.

## Project structure

```
Steganography/
  main.py                      Main program
  steganography.py             LSB encoding and decoding
  evaluation.py                Metrics and visualisations
  image_steganography.ipynb    Step-by-step demonstration notebook
  README.md                    Methodology and instructions
  requirements.txt             Project dependencies
  assets/
    original.png               Cover image
  results/
    steganographic.png         Image with the hidden message
    difference_amplified.png   Visible map of changed pixels
    difference_amplified_zoom.png  Close-up of the embedding region
    image_comparison.png       Original, stego, and difference
    histogram_comparison.png   RGB histogram comparison
    message_comparison.png     Message before hiding and after extraction
    pixel_binary_comparison.txt
    evaluation_results.txt
    message_before_and_after.txt
```

## Installation

Python 3.10 or later is recommended.

```powershell
py -3 -m pip install -r requirements.txt
```

## Execution

Run the full demonstration. This creates the sample cover image if needed, hides a sample message, extracts it, and writes all results:

```powershell
py -3 main.py --demo
```

Interactive mode asks for a secret message:

```powershell
py -3 main.py
```

Hide a chosen message:

```powershell
py -3 main.py --encode --image assets/original.png --message "Your secret text" --output results/steganographic.png
```

Recover a message from a stego image:

```powershell
py -3 main.py --decode --image results/steganographic.png
```

Open the notebook for the step-by-step teaching version:

```powershell
py -3 -m notebook image_steganography.ipynb
```

## Experimental results

The demonstration was executed with `py -3 main.py --demo` on the 640 x 480 RGB cover image in `assets/original.png`. The hidden message was recovered exactly.

| Metric | Measured value |
|---|---|
| Cover image size | 640 x 480 pixels, 3 channels |
| Maximum message capacity | 115196 bytes |
| Hidden message | 172 UTF-8 bytes (1376 bits) |
| Header + message bits used | 1408 bits (0.152778% of capacity) |
| MSE | 0.00080729 |
| PSNR | 79.0605 dB |
| Modified pixel channels | 744 of 921600 (0.080729%) |
| Message recovery | Exact match |

The MSE equals `744 / 921600` because every modified channel changed by exactly 1. The PSNR of about 79 dB is far above the usual 40 dB threshold for visually indistinguishable images. About half of the 1408 used channels changed, which is expected: a channel is rewritten only when its original LSB differs from the message bit.

The original and steganographic images look the same. The amplified difference is almost black except for a thin strip at the top, where the header and message bits were written. The zoomed crop in `results/difference_amplified_zoom.png` shows those changed channels.

## Evaluation metrics

The program computes these values from the actual images:

- **MSE**: average squared difference between cover and stego channel values. LSB embedding produces a very small MSE.
- **PSNR**: `10 * log10(255^2 / MSE)` in decibels. Higher is better. Values well above 40 dB mean the images are visually almost identical.
- **Modified pixel channels**: number of R, G, or B samples whose value changed.
- **Percentage of modified channels**: modified channels divided by all channels.
- **Message embedding capacity**: maximum UTF-8 bytes the image can hide after reserving the 32-bit length header.

## Notes

- The cover image must be large enough for the 32-bit header plus the UTF-8 message.
- Empty messages are rejected.
- Messages that exceed capacity are rejected.
- Decoding expects a PNG produced by this program.
- Do not convert the steganographic image to JPEG.
