import numpy as np
from nopelo_testing import case, check


@case()
def every_row_is_split_the_same_way(solution):
    x = np.arange(12.0).reshape(3, 4)
    out = solution.split_heads(x, 2)
    check.value(out[0], x[:, :2])
    check.value(out[1], x[:, 2:])


@case()
def one_head_is_the_whole_input(solution):
    x = np.arange(6.0).reshape(2, 3)
    check.value(solution.split_heads(x, 1), x[None])


@case()
def as_many_heads_as_columns(solution):
    x = np.arange(6.0).reshape(2, 3)
    out = solution.split_heads(x, 3)
    check.value(out[2], x[:, 2:3])


@case()
def merge_puts_heads_side_by_side(solution):
    h = np.array([[[1.0, 2.0], [3.0, 4.0]], [[5.0, 6.0], [7.0, 8.0]]])
    check.value(solution.merge_heads(h), [[1, 2, 5, 6], [3, 4, 7, 8]])


@case()
def the_roundtrip_works_for_a_random_matrix(solution):
    x = np.random.default_rng(0).normal(size=(5, 12))
    for n in (1, 2, 3, 4, 6, 12):
        check.value(solution.merge_heads(solution.split_heads(x, n)), x)


@case()
def the_inputs_are_not_changed(solution):
    x = np.arange(8.0).reshape(2, 4)
    out = solution.split_heads(x, 2)
    out[0, 0, 0] = 99.0
    check.value(x, [[0, 1, 2, 3], [4, 5, 6, 7]])


@case(check_type="shape")
def head_first_layout(solution):
    check.shape(solution.split_heads(np.ones((10, 64)), 8), (8, 10, 8))
    check.shape(solution.merge_heads(np.ones((8, 10, 8))), (10, 64))


@case(check_type="edge")
def indivisible_width_raises(solution):
    check.raises(lambda: solution.split_heads(np.ones((2, 7)), 2), ValueError)


@case(check_type="edge")
def zero_heads_raises(solution):
    check.raises(lambda: solution.split_heads(np.ones((2, 4)), 0), ValueError)


@case(check_type="edge")
def a_vector_raises(solution):
    check.raises(lambda: solution.split_heads(np.ones(4), 2), ValueError)
    check.raises(lambda: solution.merge_heads(np.ones((2, 2))), ValueError)
