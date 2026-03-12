"""
Train DistilBERT for fake news classification.
Uses LIAR dataset and/or Kaggle Fake News dataset.

Usage:
    pip install transformers torch datasets pandas scikit-learn
    python train.py --epochs 3 --output ../saved_model
"""
import argparse
import logging
import os
import pandas as pd
import numpy as np
from pathlib import Path

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


def load_liar_dataset(data_dir: str = "./data/liar"):
    """
    Load LIAR dataset from TSV files.
    Download from: https://www.cs.ucsb.edu/~william/data/liar_dataset.zip
    
    LIAR labels: pants-fire, false, barely-true, half-true, mostly-true, true
    We binarize: {pants-fire, false, barely-true} -> FAKE, rest -> REAL
    """
    FAKE_LABELS = {"pants-fire", "false", "barely-true"}

    dfs = []
    for split in ["train", "valid", "test"]:
        path = os.path.join(data_dir, f"{split}.tsv")
        if not os.path.exists(path):
            logger.warning(f"LIAR {split} file not found at {path}")
            continue

        df = pd.read_csv(path, sep="\t", header=None,
                         names=["id", "label", "statement", "subject", "speaker",
                                "job", "state", "party", "barely_true", "false_cnt",
                                "half_true", "mostly_true", "pants_fire", "context"])
        df["text"] = df["statement"].fillna("")
        df["binary_label"] = df["label"].apply(lambda x: 0 if x in FAKE_LABELS else 1)
        dfs.append(df[["text", "binary_label"]])

    if not dfs:
        return None
    return pd.concat(dfs, ignore_index=True)


def load_kaggle_dataset(csv_path: str = "./data/news.csv"):
    """
    Load Kaggle Fake News dataset.
    Download from: https://www.kaggle.com/datasets/clmentbisaillon/fake-and-real-news-dataset
    
    Expected columns: title, text, label (FAKE/REAL or 0/1)
    """
    if not os.path.exists(csv_path):
        logger.warning(f"Kaggle dataset not found at {csv_path}")
        return None

    df = pd.read_csv(csv_path)

    # Normalize label column
    if "label" in df.columns:
        if df["label"].dtype == object:
            df["binary_label"] = df["label"].str.upper().map({"FAKE": 0, "REAL": 1})
        else:
            df["binary_label"] = df["label"]
    elif "Label" in df.columns:
        df["binary_label"] = df["Label"].str.upper().map({"FAKE": 0, "REAL": 1})
    else:
        raise ValueError("Could not find label column in Kaggle dataset")

    # Combine title + text
    title = df.get("title", df.get("Title", "")).fillna("")
    text = df.get("text", df.get("Text", "")).fillna("")
    df["text"] = (title + ". " + text).str[:2000]

    return df[["text", "binary_label"]].dropna()


def train(args):
    """Main training function."""
    import torch
    from transformers import (
        AutoTokenizer,
        AutoModelForSequenceClassification,
        TrainingArguments,
        Trainer,
        DataCollatorWithPadding,
    )
    from datasets import Dataset
    from sklearn.model_selection import train_test_split
    from sklearn.metrics import accuracy_score, f1_score

    # ----- Load data -----
    all_dfs = []

    liar_df = load_liar_dataset()
    if liar_df is not None:
        logger.info(f"LIAR dataset: {len(liar_df)} samples")
        all_dfs.append(liar_df)

    kaggle_df = load_kaggle_dataset()
    if kaggle_df is not None:
        logger.info(f"Kaggle dataset: {len(kaggle_df)} samples")
        all_dfs.append(kaggle_df)

    if not all_dfs:
        logger.error("No data found! Please download LIAR or Kaggle Fake News dataset.")
        logger.info("Creating a tiny dummy dataset for demonstration...")
        dummy = pd.DataFrame({
            "text": [
                "Scientists discover shocking miracle cure for cancer that big pharma doesn't want you to know!",
                "Researchers published a peer-reviewed study confirming a 34% reduction in tumor size with the new compound.",
                "You won't believe this bombshell conspiracy exposed by whistleblowers!",
                "According to the CDC, vaccination rates have increased by 12% in the past year.",
            ] * 50,
            "binary_label": [0, 1, 0, 1] * 50,
        })
        all_dfs.append(dummy)

    df = pd.concat(all_dfs, ignore_index=True)
    df = df.dropna().sample(frac=1, random_state=42).reset_index(drop=True)
    logger.info(f"Total samples: {len(df)} | Fake: {(df['binary_label']==0).sum()} | Real: {(df['binary_label']==1).sum()}")

    # ----- Tokenize -----
    model_name = args.model
    logger.info(f"Loading tokenizer: {model_name}")
    tokenizer = AutoTokenizer.from_pretrained(model_name)

    train_df, eval_df = train_test_split(df, test_size=0.15, random_state=42, stratify=df["binary_label"])

    train_dataset = Dataset.from_pandas(train_df)
    eval_dataset = Dataset.from_pandas(eval_df)

    def tokenize(batch):
        return tokenizer(batch["text"], truncation=True, max_length=512)

    train_dataset = train_dataset.map(tokenize, batched=True)
    eval_dataset = eval_dataset.map(tokenize, batched=True)

    train_dataset = train_dataset.rename_column("binary_label", "labels")
    eval_dataset = eval_dataset.rename_column("binary_label", "labels")

    train_dataset.set_format("torch", columns=["input_ids", "attention_mask", "labels"])
    eval_dataset.set_format("torch", columns=["input_ids", "attention_mask", "labels"])

    # ----- Model -----
    logger.info(f"Loading model: {model_name}")
    model = AutoModelForSequenceClassification.from_pretrained(
        model_name,
        num_labels=2,
        id2label={0: "FAKE", 1: "REAL"},
        label2id={"FAKE": 0, "REAL": 1},
    )

    # ----- Training args -----
    training_args = TrainingArguments(
        output_dir=args.output,
        num_train_epochs=args.epochs,
        per_device_train_batch_size=args.batch_size,
        per_device_eval_batch_size=args.batch_size * 2,
        warmup_steps=100,
        weight_decay=0.01,
        learning_rate=2e-5,
        logging_dir=f"{args.output}/logs",
        logging_steps=50,
        evaluation_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="f1",
        fp16=torch.cuda.is_available(),
        dataloader_num_workers=2,
    )

    def compute_metrics(eval_pred):
        logits, labels = eval_pred
        predictions = np.argmax(logits, axis=-1)
        return {
            "accuracy": accuracy_score(labels, predictions),
            "f1": f1_score(labels, predictions, average="weighted"),
        }

    collator = DataCollatorWithPadding(tokenizer=tokenizer)

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=train_dataset,
        eval_dataset=eval_dataset,
        tokenizer=tokenizer,
        data_collator=collator,
        compute_metrics=compute_metrics,
    )

    # ----- Train -----
    logger.info("🚀 Starting training...")
    trainer.train()

    # ----- Save -----
    Path(args.output).mkdir(parents=True, exist_ok=True)
    trainer.save_model(args.output)
    tokenizer.save_pretrained(args.output)
    logger.info(f"✅ Model saved to {args.output}")

    # ----- Evaluate -----
    results = trainer.evaluate()
    logger.info(f"Final eval results: {results}")
    return results


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train DistilBERT for fake news detection")
    parser.add_argument("--model", default="distilbert-base-uncased",
                        help="HuggingFace model name or path")
    parser.add_argument("--epochs", type=int, default=3)
    parser.add_argument("--batch-size", type=int, default=16)
    parser.add_argument("--output", default="../saved_model",
                        help="Output directory for trained model")
    args = parser.parse_args()

    train(args)
