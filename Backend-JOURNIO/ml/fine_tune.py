from transformers import AutoTokenizer, AutoModelForQuestionAnswering, Trainer, TrainingArguments
from datasets import Dataset
import pandas as pd

# Load dataset
data = pd.read_json("../dataset/training_data.json")
dataset = Dataset.from_pandas(data)

# Tokenizer and model
model_name = "distilbert-base-uncased"
tokenizer = AutoTokenizer.from_pretrained(model_name)
model = AutoModelForQuestionAnswering.from_pretrained(model_name)

# Tokenize data
def preprocess_data(examples):
    # Tokenizing the context and question
    tokenized_examples = tokenizer(examples["question"], examples["context"], truncation=True, padding=True)

    # For each example, extract start and end positions
    start_positions = []
    end_positions = []
    
    for i in range(len(examples["answers"])):
        start_positions.append(examples["answers"][i]["answer_start"][0])  # Access the answer_start
        end_positions.append(start_positions[-1] + len(examples["answers"][i]["text"][0]) - 1)  # Calculate end_position

    tokenized_examples["start_positions"] = start_positions
    tokenized_examples["end_positions"] = end_positions

    return tokenized_examples

tokenized_data = dataset.map(preprocess_data, batched=True)

# Training arguments
training_args = TrainingArguments(
    output_dir="./fine_tuned_model",
    num_train_epochs=3,
    per_device_train_batch_size=8,
    save_steps=100,
    save_total_limit=2,
    logging_dir="./logs"
)

# Trainer
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=tokenized_data
)

# Train and save model
trainer.train()
model.save_pretrained("./fine_tuned_model")
tokenizer.save_pretrained("./fine_tuned_model")
