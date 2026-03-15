
document.addEventListener('DOMContentLoaded', () => {
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const chatBox = document.getElementById('chat-box');
    const darkModeToggle = document.getElementById('dark-mode-toggle');

    // Dark Mode Toggle Logic
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
            darkModeToggle.textContent = '☀️';
        } else {
            localStorage.setItem('theme', 'light');
            darkModeToggle.textContent = '🌙';
        }
    });

    // Check for saved theme on page load
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        darkModeToggle.textContent = '☀️';
    }


    async function sendMessage(userMessage) {
        // Add user message to chat box
        addMessage(userMessage, 'user-message');

        // Show "Thinking..." message
        const thinkingMessage = addMessage('Thinking...', 'bot-message');

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    conversation: [{ role: 'user', text: userMessage }],
                }),
            });

            if (!response.ok) {
                throw new Error('Failed to get response from server.');
            }

            const data = await response.json();

            // Replace "Thinking..." with the actual response or an error
            if (data && data.result) {
                thinkingMessage.innerHTML = marked.parse(data.result);
            } else {
                thinkingMessage.textContent = 'Sorry, no response received.';
            }

        } catch (error) {
            console.error('Error:', error);
            thinkingMessage.textContent = 'Failed to get response from server.';
        }
    }

    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const userMessage = userInput.value.trim();
        if (!userMessage) {
            return;
        }

        userInput.value = '';
        await sendMessage(userMessage);
    });

    // FAQ buttons behavior
    const faqButtons = document.querySelectorAll('.faq-btn');
    faqButtons.forEach(btn => {
        btn.addEventListener('click', async () => {
            const message = btn.dataset.msg;
            if (!message) return;
            await sendMessage(message);
        });
    });

    function addMessage(text, className) {
        const messageElement = document.createElement('div');
        messageElement.className = `chat-message ${className}`;
        messageElement.textContent = text;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight; // Scroll to the bottom
        return messageElement;
    }
});
