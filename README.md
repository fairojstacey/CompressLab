# CompressLab – Simple File Compression Tool

A beginner-friendly Operating Systems project demonstrating lossless text compression with Run-Length Encoding (RLE). 
here is youtube video link : https://www.youtube.com/watch?v=j1TxO_cRdW0

## Open the interface

1. Extract the project ZIP.
2. Open the `Simple_File_Compression_Tool` folder.
3. Double-click the **main `index.html`** file.
4. It opens in Chrome or another modern browser. No server, XAMPP, Python, database, internet connection, or extra library is required.

**The main `index.html` is self-contained:** its CSS and JavaScript are embedded inside the HTML file. This avoids the missing-stylesheet problem that can happen when only the HTML file is opened or copied without its neighbouring assets.

## Features

- Type or upload a `.txt` file.
- Compress text using Run-Length Encoding.
- Decompress text in the format `count#character`.
- Compare input and output sizes.
- Copy or download the generated result.
- Learn the three basic steps of RLE in the page.

## Example

Input:

```text
AAAAABBBCC
```

Compressed output:

```text
5#A3#B2#C
```

Decompressed output:

```text
AAAAABBBCC
```

## C++ version

The equivalent C++17 console implementation is in `cpp/main.cpp`.

Build on Windows with MinGW:

```bash
g++ -std=c++17 -O2 -Wall -Wextra -pedantic cpp/main.cpp -o compresslab.exe
```

Or run `build_windows.bat` from the project folder.

## Project details

- Student: Fairoj Aqilah Noshin
- Student ID: 2111780642
- Course: CSE323
- Instructor: SSI
- Department: Computer Science and Engineering

## Note

RLE is most useful for text containing consecutive repeated characters. For text without such runs, the compressed representation can be larger than the original.
