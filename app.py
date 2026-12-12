
import os
import requests
from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

LANGUAGES = {
    "en": "English",
    "mr": "Marathi",
    "hi": "Hindi",
    "es": "Spanish",
    "fr": "French",
    "de": "German",
    "it": "Italian",
    "ja": "Japanese",
    "ko": "Korean",
    "zh": "Chinese",
    "ar": "Arabic",
    "ru": "Russian",
    "pt": "Portuguese",
    "bn": "Bengali",
    "gu": "Gujarati",
    "ta": "Tamil",
    "te": "Telugu",
    "ur": "Urdu"
}

API_URL = "https://api.mymemory.translated.net/get"


@app.route("/")
def home():
    return render_template("index.html", languages=LANGUAGES)


@app.route("/translate", methods=["POST"])
def translate():

    data = request.get_json(silent=True) or {}

    text = data.get("text", "").strip()
    source = data.get("source", "")
    target = data.get("target", "")

    if not text:
        return jsonify({
            "error": "Please enter some text."
        }), 400

    if len(text.encode("utf-8")) > 500:
        return jsonify({
            "error": "Please enter text within 500 bytes per request."
        }), 400

    if source not in LANGUAGES or target not in LANGUAGES:
        return jsonify({
            "error": "Invalid language selected."
        }), 400

    if source == target:
        return jsonify({
            "error": "Please select different languages."
        }), 400

    try:
        params = {
            "q": text,
            "langpair": f"{source}|{target}"
        }

        # MyMemory email configuration
        email = os.getenv("MYMEMORY_EMAIL")

        # Check whether email is configured
        app.logger.info(
            "MyMemory email configured: %s",
            bool(email)
        )

        if email:
            params["de"] = email

        response = requests.get(
            API_URL,
            params=params,
            timeout=20
        )

        app.logger.info(
            "MyMemory HTTP Status: %s",
            response.status_code
        )

        app.logger.info(
            "MyMemory Response: %s",
            response.text[:1000]
        )

        if response.status_code == 429:
            return jsonify({
                "error": "Translation limit reached. Please try again later."
            }), 429

        response.raise_for_status()

        result = response.json()

        app.logger.info(
            "MyMemory API responseStatus: %s",
            result.get("responseStatus")
        )

        if result.get("responseStatus") != 200:
            return jsonify({
                "error": "Translation service returned an error."
            }), 502

        translated_text = result.get(
            "responseData", {}
        ).get("translatedText", "")

        if not translated_text:
            return jsonify({
                "error": "No translation received."
            }), 502

        return jsonify({
            "translated_text": translated_text
        })

    except requests.exceptions.Timeout:
        app.logger.exception("MyMemory API timeout")

        return jsonify({
            "error": "Translation service timed out. Please try again."
        }), 504

    except requests.exceptions.RequestException:
        app.logger.exception("MyMemory API request failed")

        return jsonify({
            "error": "Unable to connect to translation service."
        }), 502

    except ValueError:
        app.logger.exception("Invalid API response")

        return jsonify({
            "error": "Invalid response from translation service."
        }), 502


if __name__ == "__main__":
    app.run(debug=True)
