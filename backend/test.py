from langchain_community.llms import Ollama

llm = Ollama(model="llama3")

response = llm.invoke("Explain binary tree in 2 lines")

print(response)