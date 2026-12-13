import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.rank_data(np.array([10.0, 20.0, 20.0, 30.0])), [1.0, 2.5, 2.5, 4.0])
