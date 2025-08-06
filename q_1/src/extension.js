const vscode = require('vscode');
const { LangGraph } = require('lang-graph'); // Assuming lang-graph is installed
const axios = require('axios');

let chatPanel;
let conversationHistory = [];

function activate(context) {
    context.subscriptions.push(vscode.commands.registerCommand('extension.openChat', () => {
        if (chatPanel) {
            chatPanel.reveal(vscode.ViewColumn.One);
        } else {
            chatPanel = vscode.window.createWebviewPanel(
                'chat',
                'Chat with AI',
                vscode.ViewColumn.One,
                {
                    enableScripts: true,
                }
            );

            chatPanel.webview.html = getWebviewContent();

            chatPanel.webview.onDidReceiveMessage(
                message => {
                    switch (message.command) {
                        case 'sendMessage':
                            handleUserMessage(message.text);
                            return;
                    }
                },
                undefined,
                context.subscriptions
            );

            chatPanel.onDidDispose(() => {
                chatPanel = undefined;
            });
        }
    }));
}

function getWebviewContent() {
    return `<!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Chat</title>
        <style>
            body { font-family: Arial, sans-serif; }
            #messages { height: 400px; overflow-y: scroll; border: 1px solid #ccc; padding: 10px; }
            #input { width: 100%; }
        </style>
    </head>
    <body>
        <div id="messages"></div>
        <input type="text" id="input" placeholder="Type a message..." />
        <script>
            const vscode = acquireVsCodeApi();
            const input = document.getElementById('input');
            const messagesDiv = document.getElementById('messages');

            input.addEventListener('keydown', (event) => {
                if (event.key === 'Enter') {
                    const text = input.value;
                    input.value = '';
                    vscode.postMessage({ command: 'sendMessage', text: text });
                    addMessage('You: ' + text);
                }
            });

            function addMessage(message) {
                const msgElement = document.createElement('div');
                msgElement.textContent = message;
                messagesDiv.appendChild(msgElement);
                messagesDiv.scrollTop = messagesDiv.scrollHeight;
            }
        </script>
    </body>
    </html>`;
}

async function handleUserMessage(userMessage) {
    conversationHistory.push({ role: 'user', content: userMessage });
    const response = await getAIResponse(userMessage);
    conversationHistory.push({ role: 'assistant', content: response });
    chatPanel.webview.postMessage({ command: 'receiveMessage', text: response });
}

async function getAIResponse(message) {
    try {
        const apiKey = await vscode.workspace.getConfiguration('myExtension').get('apiKey');
        const response = await axios.post('https://api.openai.com/v1/chat/completions', {
            model: 'gpt-3.5-turbo',
            messages: conversationHistory,
        }, {
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            }
        });
        return response.data.choices[0].message.content;
    } catch (error) {
        console.error('Error fetching AI response:', error);
        return 'Sorry, I could not process your request.';
    }
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};