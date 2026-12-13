import numpy as np


def dpo_loss(pi_chosen, pi_rejected, ref_chosen, ref_rejected, beta):
    # margin, then the mean of -log sigmoid(margin)
    raise NotImplementedError
