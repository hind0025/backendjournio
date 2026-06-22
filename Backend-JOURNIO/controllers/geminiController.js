// const dotenv = require('dotenv'); // Import dotenv
// const { GoogleGenerativeAI } = require('@google/generative-ai');
// dotenv.config();

// const apiKey = process.env.GOOGLE_API_KEY;
// const genAI = new GoogleGenerativeAI(apiKey);
// const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

// // Sample travel data for fallback logic
// const travelPackages = [
//   { destination: 'Paris', price: 1200, description: 'A romantic getaway with city tours and Eiffel Tower tickets.' },
//   { destination: 'New York', price: 1500, description: 'Explore the Big Apple with guided tours and Broadway shows.' },
//   { destination: 'Bali', price: 800, description: 'Relax on pristine beaches with resort stays and spa treatments.' }
// ];

// const hotels = [
//   { name: 'Hilton Paris', price: 300, description: 'Luxury hotel near Eiffel Tower.' },
//   { name: 'The Plaza NYC', price: 500, description: 'Iconic hotel in the heart of Manhattan.' },
//   { name: 'Bali Bliss Resort', price: 200, description: 'Relaxing beachfront resort.' }
// ];

// const flights = [
//   { from: 'London', to: 'Paris', price: 150 },
//   { from: 'New York', to: 'Bali', price: 700 },
//   { from: 'Los Angeles', to: 'New York', price: 300 }
// ];

// const getChatbotResponse = async (req, res) => {
//   try {
//     const { prompt } = req.body;

//     if (!prompt) {
//       return res.status(400).json({ error: 'Prompt is required' });
//     }

//     console.log("Received Prompt:", prompt);

//     // Initialize the response text to be empty
//     let responseText = '';

//     try {
//       // Call Google Generative AI model
//       const result = await model.generateContent(prompt);
//       console.log("AI Response:", result.response);

//       // Extract the actual text from the response (if it's a function, we call it)
//       if (typeof result.response.text === 'function') {
//         // Call the function to get the actual response
//         responseText = await result.response.text();
//       } else {
//         // If it's directly text, use it
//         responseText = result.response.text || '';
//       }
//     } catch (error) {
//       console.error("Error generating AI response:", error.message);
//     }

//     // Rule-based fallback logic if no AI response or if it fails
//     if (!responseText) {
//       if (prompt.toLowerCase().includes('travel packages')) {
//         responseText = `We offer the following travel packages:\n${travelPackages
//           .map(pkg => `${pkg.destination} - $${pkg.price}: ${pkg.description}`)
//           .join('\n')}`;
//       } else if (prompt.toLowerCase().includes('hotels')) {
//         responseText = `Here are some hotel options:\n${hotels
//           .map(hotel => `${hotel.name} - $${hotel.price}: ${hotel.description}`)
//           .join('\n')}`;
//       } else if (prompt.toLowerCase().includes('flights')) {
//         responseText = `Here are some flight options:\n${flights
//           .map(flight => `From ${flight.from} to ${flight.to} - $${flight.price}`)
//           .join('\n')}`;
//       } else {
//         responseText = 'I can help you with travel packages, flight bookings, and hotel bookings. How can I assist you?';
//       }
//     }

//     console.log("Final Response:", responseText);
//     res.status(200).json({ response: responseText });
//   } catch (error) {
//     console.error("Error handling chatbot request:", error.message);
//     res.status(500).json({ error: error.message });
//   }
// };

// module.exports = { getChatbotResponse };

//-----------------------------------------------------------------
// const path = require('path');

// const getChatbotResponse = async (req, res) => {
//   try {
//     const { prompt, context } = req.body;  // Extract both prompt (question) and context

//     if (!prompt || !context) {
//       return res.status(400).json({ error: "Both prompt and context are required" });
//     }

//     // Dynamically import the @xenova/transformers module
//     const { pipeline } = await import('@xenova/transformers'); // Using dynamic import

//     // Load the fine-tuned model
//     const qaPipeline = pipeline("question-answering", {
//       model: path.join(__dirname, "../ml/fine_tuned_model"),
//       tokenizer: path.join(__dirname, "../ml/fine_tuned_model"),
//     });
//     console.log(path.join(__dirname, "../ml/fine_tuned_model"));
//     // Use the QA pipeline to get the answer based on the provided question and context
//     const response = await qaPipeline({
//       question: prompt,
//       context: context,  // Provide the context for the question-answering task
//     });

//     res.status(200).json({ response: response.answer });
//   } catch (error) {
//     console.error("Chatbot error:", error.message);
//     res.status(500).json({ error: "Internal server error" });
//   }
// };

// module.exports = { getChatbotResponse };

//-----------------------------------------------------------------

// const path = require('path');

// const getChatbotResponse = async (req, res) => {
//   try {
//     const { prompt, context } = req.body;  // Extract both prompt (question) and context

//     // Validate input
//     if (!prompt || !context) {
//       return res.status(400).json({ error: "Both prompt and context are required" });
//     }

//     // Dynamically import the @xenova/transformers module
//     const { pipeline } = await import('@xenova/transformers'); // Using dynamic import

//     // Log the model path for debugging purposes
//     const modelPath = path.join(__dirname, "../ml/fine_tuned_model");
//     console.log("Model path:", modelPath);

//     // Load the fine-tuned model (Make sure the model and tokenizer are loaded correctly)
//     const qaPipeline = await pipeline("question-answering", {
//       model: modelPath,
//       tokenizer: modelPath,
//     });

//     // Use the QA pipeline to get the answer based on the provided question and context
//     const response = await qaPipeline({
//       question: prompt,
//       context: context,  // Provide the context for the question-answering task
//     });

//     // Respond with the answer
//     res.status(200).json({ response: response.answer });
//   } catch (error) {
//     // Log detailed error message for debugging
   
//     console.error("Chatbot error:", error.message);
//     // Return a user-friendly error response
//     res.status(500).json({ error: "Internal server error" });
//   }
// };

// module.exports = { getChatbotResponse };

// --------------------------------------------------

// const path = require('path');

// const getChatbotResponse = async (req, res) => {
//   try {
//     const { prompt, context } = req.body;  // Extract both prompt (question) and context

//     // Validate input
//     if (!prompt || !context) {
//       return res.status(400).json({ error: "Both prompt and context are required" });
//     }

//     // Dynamically import the @xenova/transformers module
//     const { pipeline } = await import('@xenova/transformers'); // Using dynamic import

//     // Log the model path for debugging purposes
//     console.log("Loading model from Hugging Face...");

//     // Load the model and tokenizer directly from Hugging Face (using the model's Hugging Face URL)
//     const qaPipeline = await pipeline("question-answering", {
//       model: "distilbert-base-uncased",  // The model you want to use from Hugging Face
//       tokenizer: "distilbert-base-uncased",  // Tokenizer associated with the model
//     });

//     // Use the QA pipeline to get the answer based on the provided question and context
//     const response = await qaPipeline({
//       question: prompt,
//       context: context,  // Provide the context for the question-answering task
//     });

//     // Respond with the answer
//     res.status(200).json({ response: response.answer });
//   } catch (error) {
//     // Log detailed error message for debugging
//     console.error("Chatbot error:", error.message);
//     // Return a user-friendly error response
//     res.status(500).json({ error: "Internal server error" });
//   }
// };

// module.exports = { getChatbotResponse };
// ------------------------------------------------

// const axios = require('axios'); // Importing axios
// const path = require('path');

// // Define the Hugging Face API URL and your API key
// const HF_API_URL = 'https://api-inference.huggingface.co/models/HargunS7/gemini-chat-model';  // Replace with your model path
// const HF_API_KEY = 'HF_TOKEN_REMOVED';  // Replace with your Hugging Face API key

// const getChatbotResponse = async (req, res) => {
//   try {
//     console.log(req.body);
//     const { prompt, context } = req.body;  // Extract both prompt (question) and context

//     // Validate input
//     if (!prompt || !context) {
//       return res.status(400).json({ error: "Both prompt and context are required" });
//     }

//     // Prepare the input payload for Hugging Face
//     const inputs = {
//       inputs: {
//         question: prompt,  // The user's question
//         context: context,  // The context for question-answering
//       }
//     };

//     // Send request to Hugging Face API for inference
//     const response = await axios.post(HF_API_URL, inputs, {
//       headers: {
//         'Authorization': `Bearer ${HF_API_KEY}`,  // Authorization header with your Hugging Face API key
//       }
//     });

//     // Log the response for debugging purposes
//     console.log("AI Response:", response.data);

//     // Respond with the AI's generated answer
//     res.status(200).json({ response: response.data.generated_text || 'No answer generated' });
//   } catch (error) {
//     // Log detailed error message for debugging
//     console.error("Chatbot error:", error.message);
//     // Return a user-friendly error response
//     res.status(500).json({ error: "Internal server error" });
//   }
// };

// module.exports = { getChatbotResponse };

// -----------------------------

const axios = require('axios');

const getChatbotResponse = async (req, res) => {
  try {
    console.log('Received request body:', req.body);
    const { prompt, context } = req.body;

    // Validate input
    if (!prompt || !context) {
      console.log('Missing required fields:', { prompt, context });
      return res.status(400).json({ 
        error: "Both prompt and context are required",
        received: { prompt, context }
      });
    }

    console.log('Calling Python API with:', {
      question: prompt,
      context: context
    });

    // Call the Python API
    const response = await axios.post('http://127.0.0.1:6005/api/answer', {
      question: prompt,
      context: context,
    }, {
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      timeout: 10000 // 10 second timeout
    });

    console.log('Python API response:', response.data);

    // Validate the response
    if (!response.data || !response.data.answer) {
      console.error('Invalid response from Python API:', response.data);
      return res.status(500).json({ 
        error: "Invalid response from AI service",
        details: response.data
      });
    }

    // Respond with the answer
    res.status(200).json({ 
      response: response.data.answer,
      confidence: response.data.confidence,
      status: response.data.status
    });
  } catch (error) {
    console.error("Detailed error in chatbot:", {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      stack: error.stack
    });

    // Handle different types of errors
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      return res.status(error.response.status).json({
        error: "AI service error",
        details: error.response.data
      });
    } else if (error.request) {
      // The request was made but no response was received
      return res.status(503).json({
        error: "AI service is not responding",
        message: "Please try again later"
      });
    } else {
      // Something happened in setting up the request that triggered an Error
      return res.status(500).json({
        error: "Internal server error",
        message: error.message
      });
    }
  }
};

module.exports = { getChatbotResponse };
