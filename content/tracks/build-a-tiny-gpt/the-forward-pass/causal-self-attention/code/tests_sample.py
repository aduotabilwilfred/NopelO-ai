import numpy as np
from nopelo_testing import case, check


@case()
def softmax_rows_sum_to_one(solution):
    check.value(solution.softmax(np.array([[1.0, 1.0], [1000.0, 0.0]])), [[0.5, 0.5], [1.0, 0.0]])


@case()
def first_position_only_sees_itself(solution):
    x = np.array([[[1.0, 0.0], [0.0, 1.0]]])
    qkv = np.hstack([np.zeros((2, 4)), np.eye(2)])
    out, _ = solution.attention_forward(x, qkv, np.eye(2), 1)
    check.value(out, [[[1.0, 0.0], [0.5, 0.5]]])
