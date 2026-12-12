import numpy as np
from nopelo_testing import case, check


@case()
def the_full_small_table(solution):
    expect = np.array([[0, 1, 0, 1], [0.8414709848078965, 0.5403023058681398, 0.009999833334166664, 0.9999500004166653], [0.9092974268256817, -0.4161468365471424, 0.01999866669333308, 0.9998000066665777]])
    check.value(solution.positional_encoding(3, 4), expect)


@case()
def values_stay_between_minus_one_and_one(solution):
    check.bounded(solution.positional_encoding(200, 16), -1, 1)


@case()
def every_position_is_different(solution):
    pe = solution.positional_encoding(50, 8)
    dists = np.linalg.norm(pe[:, None, :] - pe[None, :, :], axis=-1) + np.eye(50) * 10
    check.value(bool(dists.min() > 1e-3), True)


@case()
def late_dimensions_change_slowly(solution):
    pe = solution.positional_encoding(10, 16)
    check.value(bool(abs(pe[9, 14] - pe[0, 14]) < 0.01), True)
    check.value(bool(abs(pe[1, 0] - pe[0, 0]) > 0.5), True)


@case()
def a_wider_table_extends_a_narrow_one_with_new_slow_waves(solution):
    a = solution.positional_encoding(5, 4)
    b = solution.positional_encoding(5, 8)
    check.value(bool(np.allclose(a[:, 0:2], b[:, 0:2], atol=0.2)), True)


@case()
def the_table_for_a_longer_sentence_starts_the_same(solution):
    check.value(solution.positional_encoding(4, 6), solution.positional_encoding(9, 6)[:4])


@case(check_type="shape")
def one_row_per_position(solution):
    check.shape(solution.positional_encoding(12, 8), (12, 8))


@case(check_type="edge")
def odd_width_raises(solution):
    check.raises(lambda: solution.positional_encoding(4, 5), ValueError)


@case(check_type="edge")
def zero_positions_raises(solution):
    check.raises(lambda: solution.positional_encoding(0, 4), ValueError)
