const chatContainer = document.getElementById('chat-container');
const promptInput = document.getElementById('prompt-input');
const sendBtn = document.getElementById('send-btn');
const clearBtn = document.getElementById('clear-btn');
const modelSelect = document.getElementById('model-select');

let chatHistory = [];

promptInput.addEventListener('input', function() {
    this.style.height = '48px';
    this.style.height = Math.min(this.scrollHeight, 150) + 'px';
});

promptInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener('click', sendMessage);

clearBtn.addEventListener('click', () => {
    chatHistory = [];
    chatContainer.innerHTML = `
        <div class="message ai">
            <div class="message-role">AI</div>
            <div class="message-bubble">История очищена. Задайте новый вопрос.</div>
        </div>
    `;
});

function appendMessage(role, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role}`;

    const roleDiv = document.createElement('div');
    roleDiv.className = 'message-role';
    roleDiv.textContent = role === 'user' ? 'Вы' : 'AI';

    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'message-bubble';
    bubbleDiv.textContent = text;

    msgDiv.appendChild(roleDiv);
    msgDiv.appendChild(bubbleDiv);
    chatContainer.appendChild(msgDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;

    return bubbleDiv;
}

async function sendMessage() {
    const text = promptInput.value.trim();
    if (!text || sendBtn.disabled) return;

    promptInput.value = '';
    promptInput.style.height = '48px';
    sendBtn.disabled = true;

    document.body.classList.add('ai-active');

    appendMessage('user', text);
    chatHistory.push({ role: 'user', content: text });

    const aiBubble = appendMessage('ai', 'Думаю...');
    aiBubble.classList.add('typing-indicator', 'is-generating');

    try {
        const selectedModel = modelSelect.value;
        const response = await puter.ai.chat(chatHistory, {
            model: selectedModel,
            stream: true
        });

        aiBubble.textContent = '';
        aiBubble.classList.remove('typing-indicator');
        let fullReply = '';

        for await (const part of response) {
            if (part?.text) {
                fullReply += part.text;
                aiBubble.textContent = fullReply;
                chatContainer.scrollTop = chatContainer.scrollHeight;
            }
        }

        chatHistory.push({ role: 'assistant', content: fullReply });
    } catch (error) {
        aiBubble.classList.remove('typing-indicator');
        aiBubble.textContent = 'Ошибка: ' + (error.message || 'Не удалось получить ответ от сервера.');
        chatHistory.pop();
    } finally {
        aiBubble.classList.remove('is-generating');
        document.body.classList.remove('ai-active');
        sendBtn.disabled = false;
        promptInput.focus();
    }
}
