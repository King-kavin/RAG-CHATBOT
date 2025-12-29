from qdrant_client import QdrantClient
from qdrant_client.models import VectorParams, Distance
import uuid

class QdrantHandler:
    def __init__(self, collection_name="chat_history"):
        self.client = QdrantClient(
            url="https://b9df54e5-b577-4f32-85c1-3e21336fb009.us-east4-0.gcp.cloud.qdrant.io:6333",
            api_key="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhY2Nlc3MiOiJtIn0.roJF8QX95XJqPxsVqIt37hJD-KhhXDMkFpIR52v_2uc"
        )
        self.collection_name = collection_name
        self._init_collection()

    def _init_collection(self):
        existing = [c.name for c in self.client.get_collections().collections]
        if self.collection_name not in existing:
            self.client.create_collection(
                collection_name=self.collection_name,
                vectors_config=VectorParams(size=384, distance=Distance.COSINE)
            )

    def add_vector(self, vector, payload):
        point_id = str(uuid.uuid4())
        self.client.upsert(
            collection_name=self.collection_name,
            points=[{
                "id": point_id,
                "vector": vector,
                "payload": payload
            }]
        )

    def search(self, query_vector, limit=5):
        return self.client.search(
            collection_name=self.collection_name,
            query_vector=query_vector,
            limit=limit
        )
