import numpy as np
from nopelo_testing import case, check


@case()
def one_query_two_keys(solution):
    check.value(solution.attention_scores([[1.0, 2.0]], [[3.0, 4.0], [1.0, 0.0]]), [[11 / np.sqrt(2), 1 / np.sqrt(2)]])


@case()
def identity_vectors(solution):
    check.value(solution.attention_scores(np.eye(2), np.eye(2)), np.eye(2) / np.sqrt(2))
