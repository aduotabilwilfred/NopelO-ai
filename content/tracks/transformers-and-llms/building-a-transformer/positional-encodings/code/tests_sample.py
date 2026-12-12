import numpy as np
from nopelo_testing import case, check


@case()
def position_zero(solution):
    check.value(solution.positional_encoding(3, 4)[0], [0, 1, 0, 1])


@case()
def position_one(solution):
    check.value(solution.positional_encoding(2, 4)[1], [0.8414709848078965, 0.5403023058681398, 0.009999833334166664, 0.9999500004166653])
