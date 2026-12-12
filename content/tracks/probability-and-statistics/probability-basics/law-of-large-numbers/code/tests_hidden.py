import numpy as np
from nopelo_testing import case, check


@case()
def constant_samples(solution):
    check.value(solution.running_mean([5, 5, 5]), [5, 5, 5])


@case()
def single_sample(solution):
    check.value(solution.running_mean([7]), [7])


@case()
def last_entry_is_the_overall_mean(solution):
    x = np.array([2.0, 9.0, 4.0, 4.0, 1.0])
    check.value(solution.running_mean(x)[-1], x.mean())


@case()
def die_rolls_settle_near_three_and_a_half(solution):
    rolls = np.random.default_rng(0).integers(1, 7, size=10000)
    check.bounded(solution.running_mean(rolls)[-1], 3.4, 3.6)


@case()
def input_is_not_changed(solution):
    x = np.array([1.0, 2.0, 3.0])
    solution.running_mean(x)
    check.value(x, [1, 2, 3])


@case(check_type="shape")
def same_length_as_the_input(solution):
    check.shape(solution.running_mean(np.ones(8)), (8,))


@case(check_type="edge")
def empty_raises(solution):
    check.raises(lambda: solution.running_mean([]), ValueError)


@case(check_type="edge")
def table_raises(solution):
    check.raises(lambda: solution.running_mean([[1.0, 2.0], [3.0, 4.0]]), ValueError)
