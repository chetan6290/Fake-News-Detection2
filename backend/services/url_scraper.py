"""
URL scraper - extract article content from news URLs using newspaper3k or BeautifulSoup.
"""
import asyncio
import logging
import re

logger = logging.getLogger(__name__)


async def scrape_article(url: str) -> dict:
    """
    Scrape article text and title from a URL.
    Returns dict with 'title' and 'text' keys.
    """
    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(None, _scrape_sync, url)


def _scrape_sync(url: str) -> dict:
    """Synchronous scraping logic."""
    # Try newspaper3k first (best for news articles)
    try:
        from newspaper import Article
        article = Article(url)
        article.download()
        article.parse()

        if article.text and len(article.text) > 100:
            return {
                "title": article.title or "",
                "text": article.text[:6000],
                "authors": article.authors,
                "publish_date": str(article.publish_date) if article.publish_date else None,
            }
    except ImportError:
        logger.warning("newspaper3k not installed, falling back to BeautifulSoup")
    except Exception as e:
        logger.warning(f"newspaper3k failed: {e}")

    # Fallback: BeautifulSoup
    try:
        import requests
        from bs4 import BeautifulSoup

        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) "
                "Chrome/120.0.0.0 Safari/537.36"
            )
        }

        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()

        soup = BeautifulSoup(response.text, "html.parser")

        # Remove script/style elements
        for tag in soup(["script", "style", "nav", "footer", "header", "aside"]):
            tag.decompose()

        # Extract title
        title = ""
        if soup.find("h1"):
            title = soup.find("h1").get_text(strip=True)
        elif soup.title:
            title = soup.title.get_text(strip=True)

        # Extract article body text
        article_body = ""
        for selector in ["article", '[role="main"]', ".article-body", ".post-content", "main"]:
            el = soup.select_one(selector)
            if el:
                article_body = el.get_text(separator=" ", strip=True)
                break

        if not article_body:
            # Last resort: all paragraph text
            paragraphs = soup.find_all("p")
            article_body = " ".join(p.get_text(strip=True) for p in paragraphs)

        # Clean up whitespace
        article_body = re.sub(r"\s+", " ", article_body).strip()

        if len(article_body) > 100:
            return {"title": title, "text": article_body[:6000]}

    except ImportError:
        logger.warning("BeautifulSoup not installed")
    except Exception as e:
        logger.error(f"Scraping failed: {e}")

    return {"title": "", "text": ""}
