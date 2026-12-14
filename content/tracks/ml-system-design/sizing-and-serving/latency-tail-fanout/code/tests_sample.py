import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    lat = [10, 12, 11, 200, 13, 12, 11, 10, 14, 300]
    check.value(solution.slow_fraction(lat, 100, 5), 1 - 0.8 ** 5)
