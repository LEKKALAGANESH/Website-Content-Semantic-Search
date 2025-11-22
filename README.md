# Website Content Semantic Search

This project is a full-stack, single-page application that allows users to perform a semantic search on the content of any given website. Users provide a URL and a natural language query, and the application returns the top 10 most relevant chunks of content from that website's HTML.

## Prerequisites

Make sure you have the following software installed on your system:

* Node.js (v18 or newer)
* Python (v3.11 or newer)
* Docker and Docker Compose
* A code editor like Visual Studio Code

## Dependencies

### Backend Dependencies

The backend uses the following Python packages (listed in `backend/requirements.txt`):

- beautifulsoup4==4.12.3
- fastapi==0.115.6
- pymilvus==2.4.8
- requests==2.32.3
- sentence-transformers==3.3.1
- uvicorn[standard]==0.32.1

### Frontend Dependencies

The frontend uses the following packages (listed in `frontend/package.json`):

- react: 19.1.0
- react-dom: 19.1.0
- next: 15.5.4
- tailwindcss: ^4
- typescript: ^5
- eslint: ^9

And dev dependencies for TypeScript, ESLint, etc.

## Getting Started

Follow these instructions to set up and run the project on your local machine.

### 1. Clone the Repository

```bash
git clone https://github.com/LEKKALAGANESH/Website-Content-Semantic-Search.git
cd Website-Content-Semantic-Search
```

### 2. Set Up the Vector Database (Milvus)

The Milvus vector database runs in Docker. To set it up:

```bash
# Navigate to the root of the project where docker-compose.yml is located
docker compose up -d
```

This command will start the Milvus database in the background. No additional configuration is required as the application connects to it automatically on startup.

### 3. Set Up the Backend

```bash
# Navigate to the backend directory
cd backend

# Create and activate a Python virtual environment
python -m venv venv
.\venv\Scripts\activate  # On Windows
# source venv/bin/activate  # On macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Run the backend server
uvicorn app.main:app --reload
```

The backend server will now be running on http://127.0.0.1:8000.

### 4. Set Up the Frontend

Open a new terminal.

```bash
# Navigate to the frontend directory
cd frontend

# Install npm packages
npm install

# Run the frontend development server
npm run dev
```

The frontend application will now be running on http://localhost:3000.

## Features

* **Web Content Scraping:** Fetches and parses the HTML content from any public URL.
* **Structured Chunking:** Intelligently breaks down the website's content into meaningful chunks (based on HTML tags like paragraphs and headings).
* **Vector Embeddings:** Uses a `sentence-transformers` model to convert text chunks and user queries into vector embeddings.
* **Semantic Search:** Integrates with the **Milvus** vector database to perform a fast and accurate similarity search.
* **Relevance Scoring:** Calculates and displays a "match score" for each result, indicating its relevance to the query.
* **Interactive UI:** A clean, modern frontend built with Next.js and Tailwind CSS allows users to input data and view results, including an expandable raw HTML view.

## Tech Stack

* **Frontend:**
    * Next.js (React Framework)
    * TypeScript
    * Tailwind CSS
* **Backend:**
    * FastAPI (Python Framework)
    * Uvicorn (ASGI Server)
* **AI & Data Processing:**
    * `sentence-transformers` (for vector embeddings)
    * `BeautifulSoup` (for HTML parsing)
* **Database:**
    * Milvus (Vector Database)
    * Docker & Docker Compose

## Source Code

The complete source code is included in this repository:

- **Backend:** Located in the `backend/` directory, including `app/main.py`, `app/services.py`, `app/vector_search.py`, `app/schemas.py`, and `requirements.txt`.
- **Frontend:** Located in the `frontend/` directory, including `src/app/page.tsx`, `src/app/layout.tsx`, and `package.json`.
- **Vector Database Configuration:** `docker-compose.yml` for running Milvus.

To run the project, follow the setup instructions above.
