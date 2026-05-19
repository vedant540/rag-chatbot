"""Ollama smoke test (from backend/test.py). Run: python scripts/smoke_ollama.py"""
from langchain_ollama import OllamaLLM

llm = OllamaLLM(model="llama3")
response = llm.invoke("Explain binary tree in 2 lines")
print(response)
