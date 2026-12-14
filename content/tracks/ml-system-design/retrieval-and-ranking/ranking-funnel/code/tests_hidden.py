import numpy as np
from nopelo_testing import case, check


@case()
def a_single_stage(solution):
    check.value(list(solution.funnel_cost_ms(100, [10], [2.0])), [200.0, 10])


@case()
def each_stage_scores_only_the_survivors(solution):
    total, n = solution.funnel_cost_ms(1000, [100, 10], [1.0, 10.0])
    check.value([total, n], [1000 + 100 * 10, 10])


@case()
def a_keep_larger_than_n_does_not_grow_the_set(solution):
    total, n = solution.funnel_cost_ms(5, [100, 100], [1.0, 1.0])
    check.value([total, n], [10.0, 5])


@case()
def funnel_beats_scoring_everything(solution):
    total, _ = solution.funnel_cost_ms(10000, [500, 50, 10], [0.001, 0.02, 0.5])
    check.value(bool(total < 10000 * 0.5 / 50), True)


@case()
def a_smaller_first_keep_is_cheaper(solution):
    a, _ = solution.funnel_cost_ms(10000, [1000, 10], [0.001, 1.0])
    b, _ = solution.funnel_cost_ms(10000, [100, 10], [0.001, 1.0])
    check.value(bool(b < a), True)


@case()
def returns_a_float_and_an_int(solution):
    total, n = solution.funnel_cost_ms(10, [5], [1])
    check.value([isinstance(total, float), isinstance(n, int)], [True, True])


@case(check_type="edge")
def zero_candidates(solution):
    check.value(list(solution.funnel_cost_ms(0, [5, 2], [1.0, 1.0])), [0.0, 0])


@case(check_type="edge")
def free_stage(solution):
    check.value(list(solution.funnel_cost_ms(100, [10], [0.0])), [0.0, 10])


@case(check_type="edge")
def mismatched_lengths_raise(solution):
    check.raises(lambda: solution.funnel_cost_ms(100, [10, 5], [1.0]), ValueError)


@case(check_type="edge")
def zero_keep_raises(solution):
    check.raises(lambda: solution.funnel_cost_ms(100, [0], [1.0]), ValueError)


@case(check_type="edge")
def no_stages_raise(solution):
    check.raises(lambda: solution.funnel_cost_ms(100, [], []), ValueError)
