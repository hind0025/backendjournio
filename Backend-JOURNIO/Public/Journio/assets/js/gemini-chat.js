// const chatBox = document.getElementById('chat-box');
// const userInput = document.getElementById('user-input');
// const sendButton = document.getElementById('send-btn');

// // Function to add a message to the chat box
// function addMessage(message, isUser = false) {
//     const messageDiv = document.createElement('div');
//     messageDiv.classList.add('message');
//     messageDiv.classList.add(isUser ? 'user-message' : 'ai-message');
//     messageDiv.textContent = message;
//     chatBox.appendChild(messageDiv);
//     chatBox.scrollTop = chatBox.scrollHeight;
// }

// // Event listener for the send button
// sendButton.addEventListener('click', async () => {
//     const prompt = userInput.value.trim();
//     const context = "Here is the context for the question. Add more context if needed."; // You can dynamically update the context based on your app's needs
//     if (!prompt) return;

//     addMessage(prompt, true); // Add user message
//     userInput.value = ''; // Clear input field

//     try {
//         const response = await fetch('http://127.0.0.1:6005/api/gemini/chat', {
//             method: 'POST',
//             headers: {
//                 'Content-Type': 'application/json',
//             },
//             body: JSON.stringify({ prompt, context }), // Send both prompt and context
//         });

//         if (!response.ok) {
//             const errorData = await response.json();
//             console.error('Error response:', errorData);
//             throw new Error('Failed to fetch AI response');
//         }

//         const data = await response.json();
//         // Assuming the response contains a field `response` with the AI's message
//         addMessage(data.response || 'No response from AI');
//     } catch (error) {
//         console.error('Error:', error);
//         addMessage('Error fetching AI response');
//     }
// });


const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendButton = document.getElementById('send-btn');

// Store conversation history for better context
let conversationHistory = [];

// Function to add a message to the chat box
function addMessage(message, isUser = false) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message');
    messageDiv.classList.add(isUser ? 'user-message' : 'ai-message');
    messageDiv.textContent = message;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    
    // Store message in conversation history
    if (isUser) {
        conversationHistory.push({ role: 'user', content: message });
    } else {
        conversationHistory.push({ role: 'assistant', content: message });
    }
}

// Function to generate relevant context
function generateContext(userPrompt) {
    // Base context about Journio's services
    const baseContext = "Journio is a travel booking platform. ";
    
    // Add relevant context based on the user's query
    let specificContext = "";
    const prompt = userPrompt.toLowerCase();
    
    if (prompt.includes('flight') || prompt.includes('fly') || prompt.includes('airplane')) {
        specificContext = "We offer domestic and international flight bookings with competitive prices. You can search for flights, compare prices, and book tickets directly through our platform. Our flight booking service includes features like seat selection, meal preferences, and special assistance requests. ";
    } else if (prompt.includes('hotel') || prompt.includes('accommodation') || prompt.includes('stay')) {
        specificContext = "We provide hotel bookings worldwide with various options from budget to luxury accommodations. Our hotel booking service includes features like room selection, special requests, and flexible cancellation policies. ";
    } else if (prompt.includes('package') || prompt.includes('tour') || prompt.includes('vacation')) {
        specificContext = "We offer comprehensive travel packages that include flights, hotels, and activities. Our packages are designed to provide the best value and convenience for travelers. ";
    } else {
        specificContext = "We offer a wide range of travel services including flight bookings, hotel reservations, and travel packages. How can I assist you with your travel plans? ";
    }
    
    return baseContext + specificContext;
}

// Event listener for the send button
sendButton.addEventListener('click', async () => {
    const prompt = userInput.value.trim();
    if (!prompt) return;

    addMessage(prompt, true); // Add user message
    userInput.value = ''; // Clear input field

    try {
        // Generate relevant context based on the user's query
        const context = generateContext(prompt);
        
        // Debug logging
        console.log('Sending request with:', {
            question: prompt,
            context: context
        });
        
        const response = await fetch('http://127.0.0.1:6005/api/answer', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({ 
                question: prompt,
                context: context 
            }),
        });

        // Debug logging
        console.log('Response status:', response.status);
        const responseData = await response.json();
        console.log('Response data:', responseData);

        if (!response.ok) {
            console.error('Error response:', responseData);
            throw new Error(`Failed to fetch AI response: ${responseData.error || 'Unknown error'}`);
        }

        addMessage(responseData.answer || 'No response from AI');
    } catch (error) {
        console.error('Detailed error:', error);
        addMessage(`Error: ${error.message}`);
    }
});

// Add event listener for Enter key
userInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendButton.click();
    }
});
