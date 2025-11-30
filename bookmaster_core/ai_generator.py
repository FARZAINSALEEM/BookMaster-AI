import os
import io
import time
from google import genai
from pdfminer.converter import TextConverter
from pdfminer.pdfinterp import PDFPageInterpreter
from pdfminer.pdfinterp import PDFResourceManager
from pdfminer.pdfpage import PDFPage

# --- Configuration ---
# WARNING: Hardcoding the key is only a TEMPORARY fix to confirm functionality.
# Replace the placeholder below with your *full* active key that ends in NDxg.
# This should be replaced with a secure environment variable approach (os.getenv) 
# once the environment loading issue is resolved.
HARDCODED_API_KEY = "AIzaSyBHltgXflNKt3uQWFKFXG7HBRiNN8ANDxg" 

class AIGenerator:
    """
    Handles PDF text extraction and interaction with the Gemini AI model.
    """
    def __init__(self):
        self.text_content = ""
        self.model = 'gemini-2.5-flash'
        
        # Initialize the Gemini Client using the hardcoded key
        try:
            # We are using the hardcoded key because environment variable loading failed.
            if HARDCODED_API_KEY:
                 self.client = genai.Client(api_key=HARDCODED_API_KEY)
            else:
                 # Fallback if hardcoded key is somehow empty, though it shouldn't be.
                 self.client = genai.Client()
                 
            # Simple check to ensure the client is ready
            if self.client:
                print("Gemini client initialized successfully (using hardcoded key).")
            else:
                raise Exception("Client failed to initialize despite having a key.")

        except Exception as e:
            # If initialization fails even with the hardcoded key, 
            # the key itself is likely invalid or revoked.
            print(f"Error initializing Gemini client: {e}")
            self.client = None

    def extract_text_from_pdf(self, pdf_path: str) -> bool:
        """Extracts text content from the PDF file."""
        if not os.path.exists(pdf_path):
            self.text_content = ""
            print(f"Error: PDF file not found at {pdf_path}")
            return False

        try:
            resource_manager = PDFResourceManager()
            fake_file_handle = io.StringIO()
            converter = TextConverter(resource_manager, fake_file_handle)
            page_interpreter = PDFPageInterpreter(resource_manager, converter)

            with open(pdf_path, 'rb') as fh:
                for page in PDFPage.get_pages(fh, 
                                              caching=True,
                                              check_extractable=True):
                    page_interpreter.process_page(page)

                text = fake_file_handle.getvalue()

            # Close all resources
            converter.close()
            fake_file_handle.close()
            
            # Simple check to ensure text extraction worked
            if len(text) < 100:
                 print("Warning: Text extraction resulted in very little content. PDF may be image-only.")
                 
            self.text_content = text
            return True

        except Exception as e:
            print(f"Error during PDF text extraction: {e}")
            self.text_content = ""
            return False

    def generate_response(self, user_query: str) -> str:
        """Generates a response from the AI based on the document content and user query."""
        if not self.client:
            return "AI service is unavailable. The Gemini API key failed to initialize."
        
        if not self.text_content:
            return "No document text has been loaded. Please upload and analyze a PDF first."

        # Construct the full prompt for the AI
        prompt = (
            f"You are an expert document analysis assistant. "
            f"Based ONLY on the following document text, answer the user's query. "
            f"If the answer is not in the text, state clearly that you cannot find the answer in the provided document.\n\n"
            f"DOCUMENT TEXT:\n---\n{self.text_content}\n---\n\n"
            f"USER QUERY: {user_query}"
        )
        
        try:
            response = self.client.models.generate_content(
                model=self.model,
                contents=prompt
            )
            
            # The .text attribute contains the model's response string
            return response.text
            
        except Exception as e:
            print(f"Error during AI content generation: {e}")
            return f"An error occurred while communicating with the AI model: {e}"