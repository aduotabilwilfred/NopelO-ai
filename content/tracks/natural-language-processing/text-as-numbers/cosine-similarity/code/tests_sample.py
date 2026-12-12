import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.cosine_similarity_matrix(np.array([[1.0, 0.0], [1.0, 1.0]])), [[1.0, np.sqrt(0.5)], [np.sqrt(0.5), 1.0]])
