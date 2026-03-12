"""
Highlight suspicious words in text with HTML markup.
"""
import re
import html


def highlight_suspicious_words(text: str, suspicious_words: list) -> str:
    """
    Return HTML string with suspicious words wrapped in <mark> tags.
    Input text is sanitized before processing.
    """
    if not suspicious_words:
        return html.escape(text)

    # Escape the text first
    safe_text = html.escape(text)

    # Sort by length descending to match longer phrases first
    sorted_words = sorted(suspicious_words, key=len, reverse=True)

    for word in sorted_words:
        escaped_word = re.escape(html.escape(word))
        pattern = re.compile(f"({escaped_word})", re.IGNORECASE)
        safe_text = pattern.sub(
            r'<mark class="suspicious">\1</mark>',
            safe_text,
        )

    return safe_text
