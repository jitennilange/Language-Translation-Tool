
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const sourceLanguage = document.getElementById("sourceLanguage");
const targetLanguage = document.getElementById("targetLanguage");

const translateButton = document.getElementById("translateButton");
const status = document.getElementById("status");

const charCount = document.getElementById("charCount");

inputText.addEventListener("input", () => {
    charCount.textContent = `${inputText.value.length} / 5000`;
});

// Translate text
translateButton.addEventListener("click", async () => {

    const text = inputText.value.trim();

    if (!text) {
        status.textContent = "Please enter text first!";
        return;
    }

    translateButton.disabled = true;
    translateButton.textContent = "Translating...";
    status.textContent = "Please wait...";

    try {
        const response = await fetch("/translate", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: text,
                source: sourceLanguage.value,
                target: targetLanguage.value
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Translation failed.");
        }

        outputText.textContent = data.translated_text;
        status.textContent = "Translation completed successfully!";

    } catch (error) {
        outputText.textContent = "Translation unavailable.";
        status.textContent = error.message;

    } finally {
        translateButton.disabled = false;
        translateButton.textContent = "Translate Now →";
    }
});

// Swap languages
document.getElementById("swapButton").addEventListener("click", () => {

    if (sourceLanguage.value === "auto") {
        status.textContent = "Select a source language before swapping.";
        return;
    }

    const oldSource = sourceLanguage.value;

    sourceLanguage.value = targetLanguage.value;
    targetLanguage.value = oldSource;

    const oldInput = inputText.value;
    inputText.value = outputText.textContent === "Translation will appear here..."
        ? ""
        : outputText.textContent;

    outputText.textContent = oldInput || "Translation will appear here...";

    charCount.textContent = `${inputText.value.length} / 5000`;
});

// Copy translated text
document.getElementById("copyButton").addEventListener("click", async () => {
    const translated = outputText.textContent;

    if (!translated || translated === "Translation will appear here...") {
        status.textContent = "Nothing to copy!";
        return;
    }

    try {
        await navigator.clipboard.writeText(translated);
        status.textContent = "Text copied successfully!";
    } catch {
        status.textContent = "Unable to copy text.";
    }
});

// Text to speech
function speak(text) {
    if (!text.trim()) {
        status.textContent = "No text available to read.";
        return;
    }

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";

    speechSynthesis.speak(speech);
}

document.getElementById("speakInput").addEventListener("click", () => {
    speak(inputText.value);
});

document.getElementById("speakOutput").addEventListener("click", () => {
    speak(outputText.textContent);
});
