from pymilvus import connections, utility, Collection, CollectionSchema, FieldSchema, DataType
from sentence_transformers import SentenceTransformer
import uuid

# --- CONFIGURATION ---
MILVUS_HOST = "localhost"
MILVUS_PORT = "19530"
COLLECTION_PREFIX = "website_search_"

# Load a pre-trained model for creating embeddings
# This model is downloaded automatically the first time it's used.
model = SentenceTransformer('all-MiniLM-L6-v2')
EMBEDDING_DIM = model.get_sentence_embedding_dimension()

# --- HELPER FUNCTIONS ---
def connect_to_milvus():
    """Establish a connection to the Milvus server."""
    if not connections.has_connection("default"):
        connections.connect("default", host=MILVUS_HOST, port=MILVUS_PORT)
    print("✅ Connected to Milvus")

def create_milvus_collection(collection_name: str) -> Collection:
    """Create a Milvus collection with a specific schema if it doesn't exist."""
    # This function now correctly handles all cases
    if utility.has_collection(collection_name):
        # If the collection somehow already exists, get its object and return it
        return Collection(collection_name)

    # Define the schema for our collection
    fields = [
        FieldSchema(name="pk", dtype=DataType.VARCHAR, is_primary=True, max_length=36),
        FieldSchema(name="text", dtype=DataType.VARCHAR, max_length=65535),
        FieldSchema(name="embedding", dtype=DataType.FLOAT_VECTOR, dim=EMBEDDING_DIM)
    ]
    schema = CollectionSchema(fields, "Collection for website content search")
    
    # Create the collection
    collection = Collection(collection_name, schema)

    # Create an index for the embedding field for efficient searching
    index_params = {"metric_type": "L2", "index_type": "IVF_FLAT", "params": {"nlist": 128}}
    collection.create_index(field_name="embedding", index_params=index_params)
    
    print(f"Collection '{collection_name}' created and indexed.")
    
    # Ensure the new collection object is returned
    return collection

def index_text_chunks(collection: Collection, chunks: list[dict]):
    """Generate embeddings from the 'text' field and insert into Milvus."""
    if not chunks:
        return
        
    # Extract just the text from each chunk dictionary for encoding
    text_list = [chunk['text'] for chunk in chunks]
    embeddings = model.encode(text_list)
    
    entities = [
        [str(uuid.uuid4()) for _ in chunks],  # Primary keys
        text_list,                             # Original clean text
        embeddings                             # Vector embeddings
    ]
    collection.insert(entities)
    collection.flush()
    print(f"✅ Indexed {len(chunks)} chunks.")

def search_in_milvus(collection: Collection, query: str, all_chunks: list[dict], top_k: int = 10) -> list[dict]:
    """Search and then map the results back to their original HTML."""
    collection.load()
    
    query_embedding = model.encode([query])[0]
    search_params = {"metric_type": "L2", "params": {"nprobe": 10}}
    
    results = collection.search(
        data=[query_embedding],
        anns_field="embedding",
        param=search_params,
        limit=top_k,
        output_fields=["text"]
    )
    
    # Create a lookup map for quick access to original chunk data
    text_to_chunk_map = {chunk['text']: chunk for chunk in all_chunks}
    
    formatted_results = []
    for hit in results[0]:
        original_text = hit.entity.get("text")
        original_chunk = text_to_chunk_map.get(original_text)
        
        if original_chunk:
            similarity = 1 / (1 + hit.distance)
            formatted_results.append({
                "text": original_text,
                "html": original_chunk['html'], # Add the HTML back
                "score": int(similarity * 100)
            })
    
    return formatted_results