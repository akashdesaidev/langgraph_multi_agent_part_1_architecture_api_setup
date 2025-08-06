import axios from 'axios';
import { window, workspace } from 'vscode';

// Function to get the OpenAI API key from VS Code secrets
async function getApiKey() {
    const apiKey = await workspace.getConfiguration('llmIntegration').get('apiKey');
    if (!apiKey) {
        window.showErrorMessage('API key is not set. Please configure it in settings.');
        throw new Error('API key is not set.');
    }
    return apiKey;
}

// Function to call the OpenAI API
async function callOpenAI(prompt) {
    const apiKey = await getApiKey();
    const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: prompt }],
    }, {
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
    });

    if (response.data.choices && response.data.choices.length > 0) {
        return response.data.choices[0].message.content;
    } else {
        throw new Error('No response from OpenAI API');
    }
}

// Function to handle user input and get response from LLM
export async function handleUserMessage(userMessage) {
    try {
        const response = await callOpenAI(userMessage);
        return response;
    } catch (error) {
        window.showErrorMessage(`Error: ${error.message}`);
        return 'Sorry, I could not process your request.';
    }
}

// Function to initialize the LLM integration
export function initializeLLMIntegration() {
    // Additional setup can be done here if needed
    console.log('LLM Integration initialized');
}