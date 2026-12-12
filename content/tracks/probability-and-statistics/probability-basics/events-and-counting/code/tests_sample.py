import numpy as np
from nopelo_testing import case, check


@case()
def two_dice_make_seven(solution):
    outcomes = [(a, b) for a in range(1, 7) for b in range(1, 7)]
    check.value(solution.event_probability(outcomes, lambda o: o[0] + o[1] == 7), 1 / 6)


@case()
def even_on_one_die(solution):
    check.value(solution.event_probability([1, 2, 3, 4, 5, 6], lambda o: o % 2 == 0), 0.5)
