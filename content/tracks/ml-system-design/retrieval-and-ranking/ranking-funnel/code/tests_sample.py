import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    total, n = solution.funnel_cost_ms(10000, [500, 50, 10], [0.001, 0.02, 0.5])
    check.value([total, n], [45.0, 10])
