import numpy as np
from nopelo_testing import case, check


@case()
def rare_condition(solution):
    check.value(solution.posterior(0.01, 0.95, 0.05), 0.0095 / 0.059)


@case()
def common_condition(solution):
    check.value(solution.posterior(0.5, 0.9, 0.1), 0.9)
