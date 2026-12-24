import numpy as np


def _log_softmax(z):
    z = z - z.max(axis=-1, keepdims=True)
    return z - np.log(np.exp(z).sum(axis=-1, keepdims=True))


def distillation_loss(student_logits, teacher_logits, labels, T, alpha):
    z = np.asarray(student_logits, dtype=float)
    v = np.asarray(teacher_logits, dtype=float)
    p = np.exp(_log_softmax(v / T))
    soft = -(p * (_log_softmax(z / T) - _log_softmax(v / T))).sum(axis=-1).mean()
    hard = -_log_softmax(z)[np.arange(len(z)), labels].mean()
    return float(alpha * T ** 2 * soft + (1 - alpha) * hard)
