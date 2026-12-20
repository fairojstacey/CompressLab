"use strict";

const inputText = document.getElementById("input-text");
const outputText = document.getElementById("output-text");
const fileInput = document.getElementById("file-input");
const fileName = document.getElementById("file-name");
const inputDetails = document.getElementById("input-details");
const message = document.getElementById("message");
const emptyState = document.getElementById("empty-state");
const resultArea = document.getElementById("result-area");
const copyButton = document.getElementById("copy-button");
const downloadButton = document.getElementById("download-button");

const inputSize = document.getElementById("input-size");
const outputSize = document.getElementById("output-size");
const sizeChange = document.getElementById("size-change");
const sizeLabel = document.getElementById("size-label");
const outputDetails = document.getElementById("output-details");

let downloadName = "compressed.rle";
let currentOperation = "";

function bytesOf(text) {
    return new TextEncoder().encode(text).length;
}

function formatBytes(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    return `${(bytes / 1024).toFixed(2)} KB`;
}

function showMessage(text, type = "success") {
    message.textContent = text;
    message.className = `message ${type}`;
}

function clearMessage() {
    message.textContent = "";
    message.className = "message hidden";
}

function showResults() {
    emptyState.classList.add("hidden");
    resultArea.classList.remove("hidden");
}

function refreshInputDetails() {
    const text = inputText.value;
    inputDetails.textContent = `${Array.from(text).length} characters · ${formatBytes(bytesOf(text))}`;
}

function clearResult() {
    outputText.value = "";
    currentOperation = "";
    copyButton.disabled = true;
    downloadButton.disabled = true;
    outputDetails.textContent = "No output generated yet.";
    outputSize.textContent = "0 B";
    sizeChange.textContent = "—";
    sizeLabel.textContent = "No operation yet";
    resultArea.classList.remove("hidden");
    emptyState.classList.remove("hidden");
}

function compressRLE(text) {
    const characters = Array.from(text);
    let compressed = "";

    for (let i = 0; i < characters.length;) {
        let count = 1;
        while (i + count < characters.length && characters[i] === characters[i + count]) {
            count++;
        }
        compressed += `${count}#${characters[i]}`;
        i += count;
    }

    return compressed;
}

function decompressRLE(text) {
    const characters = Array.from(text);
    let restored = "";
    let restoredLength = 0;
    let index = 0;
    const maxCharacters = 2_000_000;

    while (index < characters.length) {
        let countText = "";

        while (index < characters.length && /^[0-9]$/.test(characters[index])) {
            countText += characters[index];
            index++;
        }

        if (!countText || index >= characters.length || characters[index] !== "#") {
            throw new Error("Invalid RLE format. Each group must use count#character.");
        }
        index++;

        if (index >= characters.length) {
            throw new Error("Compressed text is incomplete. A character is missing after #.");
        }

        const count = Number(countText);
        if (!Number.isSafeInteger(count) || count < 1 || count > maxCharacters) {
            throw new Error("Invalid character count. Please check the compressed text.");
        }

        const character = characters[index];
        index++;

        if (restoredLength + count > maxCharacters) {
            throw new Error("The restored text is too large for this browser demo.");
        }

        restored += character.repeat(count);
        restoredLength += count;
    }

    return restored;
}

function updateMetrics(source, result, operation) {
    const before = bytesOf(source);
    const after = bytesOf(result);

    inputSize.textContent = formatBytes(before);
    outputSize.textContent = formatBytes(after);

    if (operation === "compress") {
        const change = before === 0 ? 0 : ((before - after) / before) * 100;
        sizeChange.textContent = `${change >= 0 ? "" : "+"}${change.toFixed(1)}%`;
        sizeLabel.textContent = change >= 0 ? "Space saved" : "Size increased";
    } else {
        const change = before === 0 ? 0 : ((after - before) / before) * 100;
        sizeChange.textContent = `${change.toFixed(1)}%`;
        sizeLabel.textContent = "Restored size change";
    }
}

function runCompression() {
    const original = inputText.value;
    if (!original) {
        showMessage("Please type some text or upload a text file first.", "error");
        inputText.focus();
        return;
    }

    const compressed = compressRLE(original);
    outputText.value = compressed;
    currentOperation = "compress";
    downloadName = "compressed.rle";
    updateMetrics(original, compressed, "compress");
    outputDetails.textContent = `${Array.from(compressed).length} characters · RLE compressed text`;
    copyButton.disabled = false;
    downloadButton.disabled = false;
    showResults();

    const saved = ((bytesOf(original) - bytesOf(compressed)) / bytesOf(original)) * 100;
    if (saved > 0) {
        showMessage(`Compression complete. The output is ${saved.toFixed(1)}% smaller than the input.`, "success");
    } else if (saved < 0) {
        showMessage(`Compression complete. This text became ${Math.abs(saved).toFixed(1)}% larger because it has few repeated characters.`, "error");
    } else {
        showMessage("Compression complete. The input and output sizes are equal.", "success");
    }
}

function runDecompression() {
    const compressed = inputText.value;
    if (!compressed) {
        showMessage("Please paste compressed RLE text or upload an .rle file first.", "error");
        inputText.focus();
        return;
    }

    try {
        const restored = decompressRLE(compressed);
        outputText.value = restored;
        currentOperation = "decompress";
        downloadName = "restored.txt";
        updateMetrics(compressed, restored, "decompress");
        outputDetails.textContent = `${Array.from(restored).length} characters · Restored original text`;
        copyButton.disabled = false;
        downloadButton.disabled = false;
        showResults();
        showMessage("Decompression complete. The original text has been restored.", "success");
    } catch (error) {
        clearResult();
        showMessage(error.message, "error");
    }
}

function downloadOutput() {
    if (!outputText.value) return;

    const blob = new Blob([outputText.value], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = downloadName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
}

async function copyOutput() {
    if (!outputText.value) return;

    try {
        await navigator.clipboard.writeText(outputText.value);
        showMessage("Output copied to clipboard.", "success");
    } catch (_error) {
        outputText.focus();
        outputText.select();
        showMessage("Output selected. Press Ctrl+C to copy it.", "error");
    }
}

fileInput.addEventListener("change", () => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
        inputText.value = String(reader.result ?? "");
        fileName.textContent = `Loaded file: ${file.name}`;
        refreshInputDetails();
        clearResult();
        showMessage(`File loaded successfully: ${file.name}`, "success");
    };
    reader.onerror = () => showMessage("The selected file could not be read.", "error");
    reader.readAsText(file);
});

inputText.addEventListener("input", () => {
    refreshInputDetails();
    clearResult();
    clearMessage();
});

document.getElementById("compress-button").addEventListener("click", runCompression);
document.getElementById("decompress-button").addEventListener("click", runDecompression);
document.getElementById("copy-button").addEventListener("click", copyOutput);
document.getElementById("download-button").addEventListener("click", downloadOutput);

document.getElementById("example-button").addEventListener("click", () => {
    inputText.value = "AAAAABBBCC";
    fileInput.value = "";
    fileName.textContent = "Example text loaded.";
    refreshInputDetails();
    clearResult();
    showMessage("Example loaded. Click Compress Text to see the RLE result.", "success");
});

document.getElementById("clear-button").addEventListener("click", () => {
    inputText.value = "";
    fileInput.value = "";
    fileName.textContent = "No file selected. You can also type text below.";
    refreshInputDetails();
    clearResult();
    clearMessage();
});

refreshInputDetails();
clearResult();
