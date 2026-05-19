?? RAG Chatbot (Local AI using Ollama)
A Retrieval-Augmented Generation (RAG) chatbot that answers questions from your own PDF notes using a local LLM (no API cost).

?? Features
* ?? Reads multiple PDF notes
* ?? Semantic search using embeddings
* ?? Answers questions using local AI (Ollama)
* ?? Runs completely offline
* ?? No API cost

?? How it works
1. Load PDFs
2. Split text into chunks
3. Convert text ? embeddings
4. Store in vector database (ChromaDB)
5. Retrieve relevant content for a query
6. Generate answer using LLM (Ollama)

?? Project Structure
rag-chatbot/
 ??? backend/
 ?    ??? rag.py
 ?    ??? test.py
 ?    ??? notes.pdf
 ?    ??? notes (2).pdf
 ?    ??? notes (3).pdf
 ?    ??? .env
 ??? requirements.txt
 ??? README.md

?? Setup Instructions
1. Clone the repository
git clone https://github.com/YOUR_USERNAME/rag-chatbot.git
cd rag-chatbot

2. Create virtual environment
python -m venv venv
Activate:
Windows (CMD):
venv\Scripts\activate
PowerShell:
.\venv\Scripts\Activate.ps1

3. Install dependencies
pip install -r requirements.txt

4. Install and run Ollama
Download:
https://ollama.com
Run model:
ollama run llama3
(Keep this running in a separate terminal)

5. Add your PDFs
Place your PDF files inside:
backend/
Example:
notes.pdf
notes2.pdf
notes3.pdf

6. Run the chatbot
cd backend
python rag.py

?? Example Usage
Ask: What is NAND gate?

Answer: A NAND gate is a digital logic gate...

?? Notes
* First run may be slow (model download)
* Performance depends on your system
* Works best with clean PDF notes

??? Tech Stack
* Python
* LangChain
* ChromaDB
* HuggingFace Embeddings
* Ollama (LLaMA 3)

?? Future Improvements
* Web UI (Streamlit)
* File upload feature
* Source citation (page number)
* Faster models

????? Author
Vedant Waychal

? If you found this useful
Give this repo a star ?

