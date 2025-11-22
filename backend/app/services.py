import requests
from bs4 import BeautifulSoup

def extract_content_from_url(url: str) -> list[dict]:
    """
    Fetches content from a URL and extracts it into a structured list of chunks.
    Each chunk contains its clean text and original HTML.
    """
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()

        soup = BeautifulSoup(response.text, 'html.parser')
        
        for script_or_style in soup(['script', 'style', 'nav', 'footer', 'header']):
            script_or_style.decompose()

        chunks = []
        for tag in soup.find_all(['h1', 'h2', 'h3', 'h4', 'p', 'li', 'div']):
            text = tag.get_text(strip=True)
            if len(text) > 20:
                chunks.append({
                    "text": text,
                    "html": str(tag)
                })
        return chunks

    except requests.RequestException as e:
        print(f"Error fetching URL {url}: {e}")
        return []