from pydantic import BaseModel, HttpUrl

class SearchRequest(BaseModel):
    website_url: HttpUrl
    search_query: str