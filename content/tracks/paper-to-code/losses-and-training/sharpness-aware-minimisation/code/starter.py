import numpy as np


def sam_step(params, grad_fn, lr, rho):
    """One SAM update. Returns a new dictionary of weights."""
    # your code here
