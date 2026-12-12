import numpy as np
from nopelo_testing import case, check


@case()
def repeated_outcomes_count_each_time(solution):
    check.value(solution.event_probability(["H", "H", "T"], lambda o: o == "H"), 2 / 3)


@case()
def impossible_event(solution):
    check.value(solution.event_probability([1, 2, 3], lambda o: o > 10), 0)


@case()
def certain_event(solution):
    check.value(solution.event_probability([1, 2, 3], lambda o: o > 0), 1)


@case()
def nine_or_more_on_two_dice(solution):
    outcomes = [(a, b) for a in range(1, 7) for b in range(1, 7)]
    check.value(solution.event_probability(outcomes, lambda o: o[0] + o[1] >= 9), 10 / 36)


@case()
def works_with_a_generator(solution):
    check.value(solution.event_probability((x for x in range(1, 7)), lambda o: o <= 2), 1 / 3)


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.event_probability([1, 2], lambda o: o == 1), ())


@case(check_type="edge")
def no_outcomes_raises(solution):
    check.raises(lambda: solution.event_probability([], lambda o: True), ValueError)
