import numpy as np
from nopelo_testing import case, check


@case()
def the_first_token_sees_only_itself(solution):
    out = solution.linear_attention([[0.3, -1.0], [0.0, 0.0]], [[1.0, 2.0], [0.0, 1.0]], [[5.0], [7.0]])
    check.value(out[0], [5.0])


@case()
def zero_queries_and_keys_average_the_past(solution):
    out = solution.linear_attention(np.zeros((3, 2)), np.zeros((3, 2)), [[3.0], [5.0], [10.0]])
    check.value(out, [[3.0], [4.0], [6.0]])
