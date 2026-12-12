import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    out, K, V = solution.attend_with_cache(np.zeros(1), np.array([1.0]), np.array([4.0]), np.array([[1.0]]), np.array([[2.0]]))
    check.value(out, [3.0])
    check.value(K, [[1.0], [1.0]])
    check.value(V, [[2.0], [4.0]])
