import numpy as np
from nopelo_testing import case, check


@case()
def same_padding_keeps_the_size(solution):
    check.value(solution.conv_output_size(32, 5, 1, 2), 32)
    check.value(solution.conv_output_size(17, 3, 1, 1), 17)


@case()
def a_kernel_the_size_of_the_input_gives_one_position(solution):
    check.value(solution.conv_output_size(7, 7), 1)


@case()
def non_divisible_cases_round_down(solution):
    check.value(solution.conv_output_size(10, 3, 3, 0), 3)
    check.value(solution.conv_output_size(11, 2, 4, 0), 3)


@case()
def pooling_halves_the_size(solution):
    check.value(solution.conv_output_size(8, 2, 2, 0), 4)
    check.value(solution.conv_output_size(224, 7, 2, 3), 112)


@case()
def padding_is_added_on_both_sides(solution):
    check.value(solution.conv_output_size(5, 3, 1, 3), 9)


@case()
def the_result_is_an_int(solution):
    out = solution.conv_output_size(10, 3, 3, 0)
    check.value(isinstance(out, int), True)


@case(check_type="edge")
def a_kernel_that_does_not_fit_raises(solution):
    check.raises(lambda: solution.conv_output_size(3, 7), ValueError)


@case(check_type="edge")
def a_zero_stride_raises(solution):
    check.raises(lambda: solution.conv_output_size(8, 3, 0), ValueError)


@case(check_type="edge")
def a_negative_padding_raises(solution):
    check.raises(lambda: solution.conv_output_size(8, 3, 1, -1), ValueError)


@case(check_type="edge")
def a_non_integer_size_raises(solution):
    check.raises(lambda: solution.conv_output_size(8.5, 3), ValueError)
