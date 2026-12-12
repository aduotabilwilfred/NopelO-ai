import numpy as np


def update_estimate(q, n, action, reward):
    # count the pull, then move q toward the reward
    raise NotImplementedError


def epsilon_greedy(q, epsilon, u, r):
    # explore when u < epsilon, otherwise pick the best arm
    raise NotImplementedError
