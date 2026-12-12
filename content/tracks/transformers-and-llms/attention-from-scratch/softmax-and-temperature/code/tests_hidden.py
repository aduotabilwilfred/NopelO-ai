import numpy as np
from nopelo_testing import case, check


@case()
def large_scores_do_not_overflow(solution):
    check.value(solution.softmax([1000.0, 1001.0]), [0.2689414213699951, 0.7310585786300049])


@case()
def very_negative_scores_do_not_underflow_to_nan(solution):
    out = solution.softmax([-1000.0, -1001.0])
    check.finite(out)
    check.value(out, [0.7310585786300049, 0.2689414213699951])


@case()
def probabilities_add_to_one(solution):
    check.value(solution.softmax(np.random.default_rng(0).normal(size=10)).sum(), 1.0)


@case()
def a_high_temperature_flattens(solution):
    check.value(solution.softmax([1, 2, 3], temperature=2.0), solution.softmax([0.5, 1.0, 1.5]))
    check.value(solution.softmax([0.0, 1.0986122886681098], temperature=2.0)[1], 0.6339745962155614)


@case()
def a_low_temperature_sharpens(solution):
    out = solution.softmax([1.0, 2.0, 3.0], temperature=0.05)
    check.value(out, [0.0, 0.0, 1.0], atol=1e-8)


@case()
def adding_a_constant_changes_nothing(solution):
    check.value(solution.softmax([1.0, 2.0, 3.0]), solution.softmax([101.0, 102.0, 103.0]))


@case()
def rows_of_a_matrix_are_separate(solution):
    out = solution.softmax([[0.0, 0.0], [0.0, 1.0986122886681098]])
    check.value(out, [[0.5, 0.5], [0.25, 0.75]])
    check.value(solution.softmax([[0.0, 0.0], [0.0, 1.0986122886681098]], axis=0)[:, 0], [0.5, 0.5])


@case()
def minus_infinity_gets_probability_zero(solution):
    out = solution.softmax([0.0, -np.inf, 0.0])
    check.finite(out)
    check.value(out, [0.5, 0.0, 0.5])


@case()
def the_input_is_not_changed(solution):
    x = np.array([1.0, 2.0, 3.0])
    solution.softmax(x, temperature=0.5)
    check.value(x, [1, 2, 3])


@case(check_type="shape")
def keeps_the_shape(solution):
    check.shape(solution.softmax(np.zeros((2, 3, 4))), (2, 3, 4))


@case(check_type="edge")
def zero_temperature_raises(solution):
    check.raises(lambda: solution.softmax([1.0, 2.0], temperature=0.0), ValueError)
