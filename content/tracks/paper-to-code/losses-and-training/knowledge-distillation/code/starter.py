import numpy as np


def distillation_loss(student_logits, teacher_logits, labels, T, alpha):
    """Weighted soft-target and hard-label cross-entropy, averaged over the batch."""
    # your code here
