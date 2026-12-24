import numpy as np
from nopelo_testing import case, check


@case()
def rows_are_consecutive_windows(solution):
    x, _ = solution.get_batch(np.arange(100), 8, 16, np.random.default_rng(1))
    check.value(np.diff(x, axis=1), np.ones((16, 7)))


@case()
def every_start_is_possible_including_the_last(solution):
    x, y = solution.get_batch(np.arange(8), 4, 400, np.random.default_rng(2))
    check.value(sorted(set(np.asarray(x)[:, 0].tolist())), [0, 1, 2, 3])
    check.value(np.max(y), 7)


@case()
def uses_the_generator_it_is_given(solution):
    d = np.arange(1000)
    a = solution.get_batch(d, 5, 8, np.random.default_rng(3))[0]
    check.value(solution.get_batch(d, 5, 8, np.random.default_rng(3))[0], a)
    other = solution.get_batch(d, 5, 8, np.random.default_rng(4))[0]
    check.value(bool(np.array_equal(a, other)), False)


@case(check_type="edge")
def exactly_one_window(solution):
    x, y = solution.get_batch([3, 1, 2], 2, 3, np.random.default_rng(0))
    check.value(x, [[3, 1]] * 3)
    check.value(y, [[1, 2]] * 3)


@case(check_type="edge")
def too_little_data_raises(solution):
    check.raises(lambda: solution.get_batch(np.arange(4), 4, 1, np.random.default_rng(0)), ValueError)


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode"]:
        getattr(solution, name)
