// Define global types to make TypeScript happy, as these elements are assumed to exist in the HTML
const uploadForm = document.getElementById('upload-form') as HTMLFormElement | null;
const fileInput = document.getElementById('file-input') as HTMLInputElement | null;
const statusDiv = document.getElementById('status-div') as HTMLElement | null;
const chatInterface = document.getElementById('chat-interface') as HTMLElement | null;
const userQueryInput = document.getElementById('user-query') as HTMLInputElement | null;
const chatLog = document.getElementById('chat-log') as HTMLElement | null;

// --- Utility Functions ---

/**
 * Displays a status or error message to the user.
 * @param message The message to display.
 * @param isError If true, the message is styled as an error.
 */
function displayStatus(message: string, isError: boolean = false): void {
    if (statusDiv) {
        statusDiv.textContent = message;
        statusDiv.style.color = isError ? 'red' : 'green';
    }
}

/**
 * Displays an error message and stops processing.
 * @param message The error message.
 */
function displayError(message: string): void {
    displayStatus(message, true);
    // Optionally, disable further chat interaction on fatal errors
    if (chatInterface) {
        chatInterface.classList.add('hidden');
    }
}

/**
 * Adds a message to the chat log.
 * @param message The content of the message.
 * @param isUser If true, styles the message as a user query.
 */
function addMessageToChatLog(message: string, isUser: boolean = false): void {
    if (chatLog) {
        const messageDiv = document.createElement('div');
        messageDiv.className = isUser ? 'user-message' : 'ai-message';
        messageDiv.textContent = message;
        chatLog.appendChild(messageDiv);
        // Scroll to the bottom
        chatLog.scrollTop = chatLog.scrollHeight;
    }
}

// --- File Upload Logic ---

async function handleFileUpload(event: Event): Promise<void> {
    event.preventDefault();

    if (!fileInput || !uploadForm) {
        displayError('System error: Missing file input or form element.');
        return;
    }

    // --- FIX 1 & 2: Added null/undefined check for fileInput.files ---
    if (!fileInput.files || fileInput.files.length === 0) {
        displayError('Please select a PDF file.');
        return;
    }

    const file = fileInput.files[0];

    if (file.type !== 'application/pdf') {
        displayError('Invalid file type. Please upload a PDF.');
        return;
    }

    displayStatus(`Uploading and analyzing "${file.name}"...`, false);
    uploadForm.classList.add('hidden');
    if (chatInterface) {
        chatInterface.classList.add('hidden');
    }

    const formData = new FormData();
    formData.append('pdf_file', file);

    try {
        const response = await fetch('/upload_pdf', {
            method: 'POST',
            body: formData,
        });

        if (!response.ok) {
            // Handle HTTP errors (e.g., 500 server error)
            const errorText = await response.text();
            throw new Error(`Upload failed with status ${response.status}: ${errorText}`);
        }

        const data = await response.json();

        if (data.status === 'success') {
            displayStatus(`PDF successfully analyzed!`, false);
            if (chatInterface) {
                chatInterface.classList.remove('hidden');
                addMessageToChatLog(
                    `I have successfully analyzed your document: "${file.name}". What questions do you have about it?`,
                    false
                );
            }
        } else {
            // Handle application-level errors (e.g., failed extraction)
            displayError(`Analysis failed: ${data.message || 'Unknown server error.'}`);
        }

    } 
    // --- FIX 3: Safely handle the 'unknown' catch error type ---
    catch (error) {
        let errorMessage = 'An unknown error occurred. Please check your network connection and try again.';
        if (error instanceof Error) {
            errorMessage = error.message;
        }
        displayError(`Upload/Analysis failed: ${errorMessage}`);
    }
}

// --- Chat Logic ---

async function handleUserQuery(): Promise<void> {
    if (!userQueryInput) {
        return;
    }

    const query = userQueryInput.value.trim();
    if (!query) {
        return;
    }

    addMessageToChatLog(query, true); // Display user's message
    userQueryInput.value = ''; // Clear input field
    userQueryInput.disabled = true;

    try {
        const response = await fetch('/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query: query }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Chat request failed with status ${response.status}: ${errorText}`);
        }

        const data = await response.json();

        if (data.status === 'success') {
            addMessageToChatLog(data.response, false); // Display AI's response
        } else {
            addMessageToChatLog(`Error: ${data.message || 'Could not get a response from the AI.'}`, false);
        }

    } 
    // --- FIX 3: Safely handle the 'unknown' catch error type ---
    catch (error) {
        let errorMessage = 'An unknown error occurred. Please check your network connection and try again.';
        if (error instanceof Error) {
            errorMessage = error.message;
        }
        addMessageToChatLog(`System Error: ${errorMessage}`, false);
    } finally {
        userQueryInput.disabled = false;
        userQueryInput.focus();
    }
}

// --- Event Listeners ---

if (uploadForm) {
    uploadForm.addEventListener('submit', handleFileUpload);
}

if (userQueryInput) {
    userQueryInput.addEventListener('keypress', (event) => {
        if (event.key === 'Enter' && !userQueryInput.disabled) {
            event.preventDefault(); // Prevent form submission if input is inside a form
            handleUserQuery();
        }
    });

    // Optional: Add a listener for a Send button if you have one
    const sendButton = document.getElementById('send-button');
    if (sendButton) {
        sendButton.addEventListener('click', handleUserQuery);
    }
}

// Initial state check
if (!uploadForm || !fileInput || !statusDiv || !chatInterface || !userQueryInput || !chatLog) {
    console.error('One or more required HTML elements are missing.');
    // Keep the status div hidden or show a generic error if we can't display a proper one
}