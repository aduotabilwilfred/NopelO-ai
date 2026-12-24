import numpy as np


def focal_loss(logits, y, alpha=0.25, gamma=2.0):
    """Summed focal loss divided by the number of positives."""
    # your code here
