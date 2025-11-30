# bookmaster_core/__init__.py

# This file registers the main components of the 'bookmaster_core' package

# Import components from other modules to make them directly available under
# the 'bookmaster_core' package when imported elsewhere (like in app.py).

from .ai_generator import AIGenerator 
from .file_processor import process_uploaded_file # Removed 'sanitize_filename'