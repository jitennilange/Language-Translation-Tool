
const inputText = document.getElementById("inputText");
const outputText = document.getElementById("outputText");

const sourceLanguage = document.getElementById("sourceLanguage");
const targetLanguage = document.getElementById("targetLanguage");

const translateButton = document.getElementById("translateButton");
const status = document.getElementById("status");

const charCount = document.getElementById("charCount");

// Language locale mapping
const languageLocales = {
    en: "en-US",
    mr: "mr-IN",
    hi: "hi-IN",
    es: "es-ES",
    fr: "fr-FR",
    de: "de-DE",
    it: "it-IT",
    ja: "ja-JP",
    ko: "ko-KR",
    zh: "zh-CN",
    ar: "ar-SA",
    ru: "ru-RU",
    pt: "pt-PT",
    bn: "bn-IN",
    gu: "gu-IN",
    ta: "ta-IN",
    te: "te-IN",
    ur: "ur-PK"
};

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

    inputText.value =
        outputText.textContent === "Translation will appear here..."
            ? ""
            : outputText.textContent;

    outputText.textContent =
        oldInput || "Translation will appear here...";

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

// Text to Speech
function speak(text, languageCode) {
    if (!text || !text.trim()) {
        status.textContent = "No text available to read.";
        return;
    }

    if (!("speechSynthesis" in window)) {
        status.textContent = "Text-to-speech is not supported in this browser.";
        return;
    }

    speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    const locale = languageLocales[languageCode] || "en-US";
    speech.lang = locale;

    // Find voice matching selected language
    const voices = speechSynthesis.getVoices();

    const matchingVoice = voices.find(
        voice => voice.lang.toLowerCase() === locale.toLowerCase()
    ) || voices.find(
        voice => voice.lang.toLowerCase().startsWith(languageCode.toLowerCase())
    );

    if (matchingVoice) {
        speech.voice = matchingVoice;
        status.textContent = `Speaking in ${matchingVoice.name}...`;
    } else {
        status.textContent =
            `No installed ${languageCode.toUpperCase()} voice found. Browser may use its default voice.`;
    }

    speech.rate = 1;
    speech.pitch = 1;

    speech.onend = () => {
        status.textContent = "Speech completed!";
    };

    speech.onerror = () => {
        status.textContent = "Unable to play this language's voice.";
    };

    speechSynthesis.speak(speech);
}

// English / Source language speaker
document.getElementById("speakInput").addEventListener("click", () => {
    speak(inputText.value, sourceLanguage.value);
});

// Hindi / Marathi / Target language speaker
document.getElementById("speakOutput").addEventListener("click", () => {
    speak(outputText.textContent, targetLanguage.value);
});
