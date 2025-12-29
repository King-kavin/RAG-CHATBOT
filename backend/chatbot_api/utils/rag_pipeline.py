from .qdrant_db import QdrantHandler
from .embeddings import EmbeddingModel
from .llama_chain import LlamaHandler

class RAGPipeline:
    def __init__(self):
        self.embedder = EmbeddingModel()
        self.qdrant = QdrantHandler()
        self.llama = LlamaHandler()

    def generate_response(self, user_input):
        user_vector = self.embedder.embed_text(user_input)


        results = self.qdrant.search(user_vector, limit=10)
        if results:
            results = sorted(results, key=lambda x: x.score, reverse=True)
            context_messages = [
    f"{r.payload.get('role','User')}: {r.payload.get('text','')}" 
    for r in results
]

            context = "\n".join(context_messages)
        else:
            context = ""

        prompt = f"""You are a helpful and concise assistant. 
Use the conversation history below to answer the user's question. 
If the relevant information is not in the history, answer based on general knowledge. 
Always respond in ONE short, clear line.

Conversation history:
{context}

User: {user_input}
Assistant:"""

        bot_reply = self.llama.generate(prompt).strip()

        self.qdrant.add_vector(user_vector, {"role": "User", "text": user_input})
        bot_vector = self.embedder.embed_text(bot_reply)
        self.qdrant.add_vector(bot_vector, {"role": "Assistant", "text": bot_reply})

        return bot_reply
