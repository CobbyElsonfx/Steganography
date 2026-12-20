# Computer Vision Assignment 2

**Student:** Francis Andoh  
**Index number:** `_PS/MSC/25/0003`

Replace `_PS/MSC/25/0003` with the official index number before submission. The archive is named `Francis_Andoh_INDEX_NUMBER.zip` until that number is supplied. Do not invent an index number.

## What this project does

The program answers every question in Assignment 2:

- Part One: contrast stretching, Gaussian and median smoothing, noise synthesis, inverse filtering, Wiener filtering, and PSNR.
- Part Two: grayscale preparation, Sobel and Laplacian edges, a from-scratch Canny detector, and Gaussian high-pass and low-pass filtering in the Fourier domain.

`cv2.Canny` is not used. Histogram equalisation is not used in place of contrast stretching.

## Images

The files in `data/` are the images supplied with the assignment.

| File in this project | Original file |
| --- | --- |
| `data/distorted_barbara.png` | `distorted_barbara.png` |
| `data/peppers.png` | `peppers_256.bmp` (lossless PNG copy) |
| `data/Giant.png` | `giant.png` |
| `data/Lena.png` | `lena.bmp` (lossless PNG copy) |

## Setup

Use Python 3.10 or newer. The code was run with Python 3.13.

```bash
python -m venv .venv
```

Windows:

```bash
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe main.py
```

macOS or Linux:

```bash
source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

`main.py` reads only the files in `data/`. It writes figures and `results/part_one/psnr_results.csv`. It does not modify the original images.

## Results

Part One figures and the PSNR table are in `results/part_one/`.  
Part Two figures are in `results/part_two/`.  
The written report is `report.md`.

## Reproducibility

Noise is drawn with NumPy Generator seed `42`. Running `main.py` again reproduces the PSNR values in the report.
