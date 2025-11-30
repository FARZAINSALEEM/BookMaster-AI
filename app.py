import os
from flask import Flask, render_template, request, redirect, url_for, flash
from werkzeug.utils import secure_filename
from bookmaster_core import process_uploaded_file # Import core file processing logic
from bookmaster_core.ai_generator import AIGenerator # Import the class directly

# --- Application Setup ---
app = Flask(__name__)
# Load configuration from .env file
app.config.from_pyfile('.env') 
app.secret_key = app.config['SECRET_KEY']

# Define the folder for uploads (must match the folder in your project structure)
UPLOAD_FOLDER = 'uploads'
app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Ensure the upload folder exists
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

# Initialize the AI Generator outside of a request to reuse the client
# This is where the hardcoded key fix from ai_generator.py is used.
ai_generator = AIGenerator() 

# --- Routes ---

@app.route('/', methods=['GET', 'POST'])
def index():
    if request.method == 'POST':
        # 1. Handle File Upload
        if 'book_file' not in request.files:
            flash('No file part', 'error')
            return redirect(request.url)

        file = request.files['book_file']

        if file.filename == '':
            flash('No selected file', 'error')
            return redirect(request.url)

        if file:
            filename = secure_filename(file.filename)
            file_path = os.path.join(app.config['UPLOAD_FOLDER'], filename)
            file.save(file_path)

            # 2. Extract Text and Analyze
            try:
                # Use the helper function to process the uploaded file
                text_content = process_uploaded_file(file_path)
                
                if not text_content:
                    flash('Error: Could not extract text from the document.', 'error')
                    return redirect(url_for('index'))
                
                # Load text into the AI Generator instance
                ai_generator.text_content = text_content
                
                flash(f'Successfully analyzed: {filename}. You can now ask questions.', 'success')
                return redirect(url_for('analysis'))

            except Exception as e:
                flash(f'An error occurred during file processing: {e}', 'error')
                return redirect(url_for('index'))

    return render_template('index.html')


@app.route('/analysis', methods=['GET', 'POST'])
def analysis():
    if not ai_generator.text_content:
        flash('Please upload and analyze a book first.', 'warning')
        return redirect(url_for('index'))

    ai_response = None
    user_query = ""

    if request.method == 'POST':
        user_query = request.form.get('user_query')
        if user_query:
            # 3. Generate AI Response
            ai_response = ai_generator.generate_response(user_query)
        else:
            flash('Please enter a query.', 'error')

    return render_template('analysis.html', ai_response=ai_response, user_query=user_query)

# --- Main Run ---
if __name__ == '__main__':
    # Flask development server automatically reloads when files change
    app.run(debug=True)