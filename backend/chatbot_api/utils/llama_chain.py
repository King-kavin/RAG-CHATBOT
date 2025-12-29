import os
from langchain_community.llms import Ollama
from dotenv import load_dotenv

load_dotenv()

class LlamaHandler:
    def __init__(self):
        model_name = os.getenv("LLAMA_MODEL", "llama3.2")
        self.llm = Ollama(model=model_name)

    def generate(self, prompt):
        return self.llm.invoke(prompt)
