import { StateGraph } from 'langgraph'; // Importing StateGraph from LangGraph

// State management class for handling conversation flow
class ConversationState {
    constructor() {
        this.stateGraph = new StateGraph(); // Initialize StateGraph
        this.conversationHistory = []; // Array to store conversation history
    }

    // Method to add a message to the conversation history
    addMessage(message) {
        this.conversationHistory.push(message);
        this.stateGraph.addNode(message.id, message); // Add message to state graph
    }

    // Method to get the conversation history
    getHistory() {
        return this.conversationHistory;
    }

    // Method to process a new user input
    processInput(userInput) {
        const message = {
            id: this.generateMessageId(),
            content: userInput,
            timestamp: new Date().toISOString(),
        };
        this.addMessage(message);
        return this.stateGraph.processNode(message.id); // Process the message through the state graph
    }

    // Method to generate a unique message ID
    generateMessageId() {
        return `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`; // Unique ID generation
    }

    // Method to clear the conversation history
    clearHistory() {
        this.conversationHistory = [];
        this.stateGraph.clear(); // Clear the state graph
    }
}

// Exporting the ConversationState class for use in other modules
export default ConversationState;