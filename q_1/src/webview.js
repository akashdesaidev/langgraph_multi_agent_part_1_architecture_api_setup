import * as vscode from 'vscode';

// Create a webview panel for the chat interface
export function createChatWebview(context) {
    const panel = vscode.window.createWebviewPanel(
        'chat',
        'Chat Interface',
        vscode.ViewColumn.One,
        {
            enableScripts: true,
            localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'media')]
        }
    );

    // Set the HTML content for the webview
    panel.webview.html = getWebviewContent();

    // Handle messages from the webview
    panel.webview.onDidReceiveMessage(
        message => {
            switch (message.command) {
                case 'sendMessage':
                    handleUserMessage(message.text);
                    return;
                case 'requestHistory':
                    sendMessageHistory(panel);
                    return;
            }
        },
        undefined,
        context.subscriptions
    );

    // Store conversation history
    let messageHistory = [];

    // Function to handle user messages
    function handleUserMessage(text) {
        messageHistory.push({ sender: 'user', text });
        // Simulate a response from the AI
        const response = `Echo: ${text}`;
        messageHistory.push({ sender: 'ai', text: response });
        panel.webview.postMessage({ command: 'updateHistory', history: messageHistory });
    }

    // Function to send message history to the webview
    function sendMessageHistory(panel) {
        panel.webview.postMessage({ command: 'updateHistory', history: messageHistory });
    }
}

// Function to get the HTML content for the webview
function getWebviewContent() {
    return `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Chat Interface</title>
        <style>
            body { font-family: Arial, sans-serif; }
            #chat { height: 400px; overflow-y: scroll; border: 1px solid #ccc; padding: 10px; }
            #input { width: 100%; }
        </style>
    </head>
    <body>
        <div id="chat"></div>
        <input type="text" id="input" placeholder="Type a message..." />
        <script>
            const chatDiv = document.getElementById('chat');
            const inputField = document.getElementById('input');

            // Handle input submission
            inputField.addEventListener('keypress', (event) => {
                if (event.key === 'Enter') {
                    const text = inputField.value;
                    inputField.value = '';
                    vscode.postMessage({ command: 'sendMessage', text });
                }
            });

            // Listen for messages from the extension
            window.addEventListener('message', event => {
                const message = event.data;
                switch (message.command) {
                    case 'updateHistory':
                        updateChatHistory(message.history);
                        break;
                }
            });

            // Function to update chat history
            function updateChatHistory(history) {
                chatDiv.innerHTML = '';
                history.forEach(msg => {
                    const msgElement = document.createElement('div');
                    msgElement.textContent = \`\${msg.sender}: \${msg.text}\`;
                    chatDiv.appendChild(msgElement);
                });
                chatDiv.scrollTop = chatDiv.scrollHeight; // Scroll to the bottom
            }
        </script>
    </body>
    </html>`;
}