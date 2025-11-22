from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from .schemas import SearchRequest
from . import services, vector_search
from pymilvus import utility
import uuid

app = FastAPI(
    title="Website Content Search API",
    description="An API to fetch website content and perform semantic search.",
    version="1.0.0",
)

origins = [
    "http://localhost:3000",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    """Connect to Milvus on application startup."""
    vector_search.connect_to_milvus()

@app.get("/")
def read_root():
    return {"message": "Welcome to the Website Content Search API"}

@app.post("/search")
def run_search(request: SearchRequest):
    # Step 1: Extract structured chunks
    structured_chunks = services.extract_content_from_url(str(request.website_url))
    if not structured_chunks:
        raise HTTPException(status_code=400, detail="Could not extract any meaningful content from the URL.")

    # Step 2: Create collection and index
    collection_name = f"{vector_search.COLLECTION_PREFIX}{str(uuid.uuid4()).replace('-', '')}"
    collection = vector_search.create_milvus_collection(collection_name)
    
    try:
        # Step 3: Index the text part of the chunks
        vector_search.index_text_chunks(collection, structured_chunks)
        
        # Step 4: Perform search and get back the full chunk data
        search_results = vector_search.search_in_milvus(collection, request.search_query, all_chunks=structured_chunks)
        
        return {
            "status": "success",
            "results": search_results
        }
    finally:
        utility.drop_collection(collection_name)
        print(f"Collection '{collection_name}' dropped.")