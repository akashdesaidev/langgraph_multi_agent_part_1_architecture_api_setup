import { window, workspace } from 'vscode';
import { LangGraph } from 'lang-graph'; // Assuming lang-graph is the library for state management
import axios from 'axios';

class MessageHandler {
    constructor() {
        this.conversationHistory = [];
        this.langGraph = new LangGraph();
        this.apiKey = this.getApiKey();
    }

    // Retrieve API key from VS Code secrets
    getApiKey() {
        return workspace.getConfiguration('myExtension').get('apiKey');
    }

    // Send message to the webview
    sendMessageToWebview(message) {
        this.conversationHistory.push({ sender: 'user', message });
        this.updateWebview();
    }

    // Receive message from the webview
    async receiveMessageFromWebview(message) {
        this.conversationHistory.push({ sender: 'assistant', message: await this.processMessage(message) });
        this.updateWebview();
    }

    // Process the message using LangGraph and LLM
    async processMessage(message) {
        try {
            const response = await this.callLLM(message);
            return response.data;
        } catch (error) {
            console.error('Error processing message:', error);
            return 'Sorry, there was an error processing your request.';
        }
    }

    // Call the LLM API
    async callLLM(message) {
        const response = await axios.post('https://api.example.com/llm', {
            prompt: message,
            apiKey: this.apiKey
        });
        return response;
    }

    // Update the webview with the conversation history
    updateWebview() {
        // Logic to update the webview with the current conversation history
        const webviewPanel = window.activeTextEditor?.document.uri; // Example to get the active webview
        if (webviewPanel) {
            webviewPanel.webview.postMessage({ conversation: this.conversationHistory });
        }
    }

    // Handle errors and validation
    validateMessage(message) {
        if (!message || typeof message !== 'string') {
            throw new Error('Invalid message format');
        }
    }
}

export default MessageHandler;