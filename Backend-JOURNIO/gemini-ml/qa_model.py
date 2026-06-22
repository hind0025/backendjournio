import spacy
from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import logging
from functools import lru_cache
from datetime import datetime
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np
from typing import Tuple, Optional, Dict, Any

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('qa_model.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Initialize Flask
app = Flask(__name__)

# Configure CORS
CORS(app, resources={
    r"/api/*": {
        "origins": ["http://localhost:5000", "http://127.0.0.1:5000"],
        "methods": ["GET", "POST", "OPTIONS"],
        "allow_headers": ["Content-Type", "Authorization"]
    }
})

# Configure rate limiting
limiter = Limiter(
    app=app,
    key_func=get_remote_address,
    default_limits=["200 per day", "50 per hour"]
)

# Configuration
CONFIG = {
    'SIMILARITY_THRESHOLD': 0.1,
    'MIN_ANSWER_LENGTH': 3,
    'MAX_CONTEXT_LENGTH': 1000,
    'CACHE_SIZE': 128
}

# Load the pre-trained spaCy model for NLP tasks
try:
    nlp = spacy.load("en_core_web_sm")
    logger.info("Successfully loaded spaCy model")
except Exception as e:
    logger.error(f"Failed to load spaCy model: {str(e)}")
    raise

# Define the path to the dataset file
dataset_path = os.path.join(os.path.dirname(__file__), '..', 'dataset', 'new-data.json')

# Load dataset
try:
    with open(dataset_path, 'r', encoding='utf-8') as f:
        dataset = json.load(f)
    logger.info(f"Successfully loaded dataset from {dataset_path}")
except Exception as e:
    logger.error(f"Failed to load dataset: {str(e)}")
    raise

# Initialize TF-IDF vectorizer with caching
@lru_cache(maxsize=CONFIG['CACHE_SIZE'])
def get_vectorizer() -> TfidfVectorizer:
    """Get or create a cached TF-IDF vectorizer"""
    return TfidfVectorizer(
        stop_words='english',
        max_features=5000,
        ngram_range=(1, 2)
    )

def validate_input(question: str, context: str) -> Tuple[bool, Optional[str]]:
    """Validate input parameters"""
    if not question or not isinstance(question, str):
        return False, "Question must be a non-empty string"
    if not context or not isinstance(context, str):
        return False, "Context must be a non-empty string"
    if len(context) > CONFIG['MAX_CONTEXT_LENGTH']:
        return False, f"Context length exceeds maximum allowed length of {CONFIG['MAX_CONTEXT_LENGTH']} characters"
    return True, None

def preprocess_text(text: str) -> str:
    """Preprocess text using spaCy with enhanced cleaning"""
    try:
        doc = nlp(text.lower())
        # Remove stop words, lemmatize, and clean tokens
        tokens = [
            token.lemma_ for token in doc 
            if not token.is_stop 
            and not token.is_punct 
            and not token.is_space 
            and len(token.text.strip()) > 1
        ]
        return ' '.join(tokens)
    except Exception as e:
        logger.error(f"Error in preprocess_text: {str(e)}")
        raise

def get_context_window(sentences: list, answer_idx: int, window_size: int = 2) -> str:
    """Get a window of context around the answer sentence"""
    start_idx = max(0, answer_idx - window_size)
    end_idx = min(len(sentences), answer_idx + window_size + 1)
    return ' '.join(sentences[start_idx:end_idx])

def find_best_match(question: str, context: str) -> Tuple[str, float]:
    """Find the best matching answer using TF-IDF and cosine similarity with enhanced context handling"""
    try:
        # Preprocess the question
        processed_question = preprocess_text(question)
        
        # Split context into sentences
        doc = nlp(context)
        sentences = [sent.text.strip() for sent in doc.sents]
        
        if not sentences:
            return "I couldn't find a relevant answer in the context.", 0.0
        
        # Preprocess sentences
        processed_sentences = [preprocess_text(sent) for sent in sentences]
        
        # Add the question to the sentences for vectorization
        all_texts = [processed_question] + processed_sentences
        
        # Create TF-IDF matrix using cached vectorizer
        vectorizer = get_vectorizer()
        tfidf_matrix = vectorizer.fit_transform(all_texts)
        
        # Calculate cosine similarity between question and all sentences
        similarities = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:])
        
        # Get the index of the most similar sentence
        best_match_idx = np.argmax(similarities)
        similarity_score = similarities[0][best_match_idx]
        
        # Get context window around the best match
        if similarity_score > CONFIG['SIMILARITY_THRESHOLD']:
            answer = get_context_window(sentences, best_match_idx)
            return answer, similarity_score
        else:
            return "I'm sorry, I couldn't find a relevant answer to your question in the available information.", similarity_score
            
    except Exception as e:
        logger.error(f"Error in find_best_match: {str(e)}")
        raise

def answer_question(question: str, context: str) -> Dict[str, Any]:
    """Main function to answer questions with enhanced response format"""
    try:
        # Validate input
        is_valid, error_message = validate_input(question, context)
        if not is_valid:
            return {
                'answer': error_message,
                'confidence': 0.0,
                'status': 'error',
                'timestamp': datetime.now().isoformat()
            }
            
        # Get the best matching answer
        answer, confidence = find_best_match(question, context)
        
        # Prepare response
        response = {
            'answer': answer,
            'confidence': float(confidence),
            'status': 'success' if confidence > CONFIG['SIMILARITY_THRESHOLD'] else 'low_confidence',
            'timestamp': datetime.now().isoformat()
        }
        
        logger.info(f"Successfully processed question: {question[:50]}...")
        return response
        
    except Exception as e:
        logger.error(f"Error in answer_question: {str(e)}")
        return {
            'answer': "I encountered an error while processing your question. Please try again.",
            'confidence': 0.0,
            'status': 'error',
            'timestamp': datetime.now().isoformat()
        }

@app.route('/api/answer', methods=['POST'])
@limiter.limit("10 per minute")
def get_answer():
    """API endpoint for question answering with rate limiting"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'No JSON data provided'}), 400

        question = data.get('question')
        context = data.get('context')

        if not question or not context:
            return jsonify({'error': 'Both question and context are required'}), 400

        response = answer_question(question, context)
        return jsonify(response)
        
    except Exception as e:
        logger.error(f"Error in get_answer endpoint: {str(e)}")
        return jsonify({
            'error': 'Internal server error',
            'status': 'error',
            'timestamp': datetime.now().isoformat()
        }), 500

if __name__ == "__main__":
    logger.info("Starting QA model server...")
    app.run(debug=True, port=6005)
