import numpy as np


def lion_step(w, g, m, lr, beta1=0.9, beta2=0.99, weight_decay=0.0):
    """One Lion update. Returns (w_new, m_new)."""
    # your code here
