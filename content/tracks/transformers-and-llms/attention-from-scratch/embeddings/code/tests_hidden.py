import numpy as np
from nopelo_testing import case, check


@case()
def a_bigger_table(solution):
    E = np.arange(20.0).reshape(5, 4)
    check.value(solution.embed([4, 0, 3], E), E[[4, 0, 3]])


@case()
def empty_ids(solution):
    out = solution.embed([], np.ones((3, 4)))
    check.shape(out, (0, 4))


@case()
def the_result_is_a_copy(solution):
    E = np.array([[1.0, 2.0], [3.0, 4.0]])
    out = solution.embed([0, 1], E)
    out[0, 0] = 99.0
    check.value(E, [[1, 2], [3, 4]])


@case()
def a_single_token_result_is_also_a_copy(solution):
    E = np.array([[1.0, 2.0], [3.0, 4.0]])
    out = solution.embed([1], E)
    out[0, 0] = 99.0
    check.value(E, [[1, 2], [3, 4]])


@case()
def the_table_is_not_changed(solution):
    E = np.array([[1.0, 2.0], [3.0, 4.0]])
    solution.embed([1], E)
    check.value(E, [[1, 2], [3, 4]])


@case()
def integer_arrays_work_too(solution):
    E = np.eye(3)
    check.value(solution.embed(np.array([2, 1]), E), [[0, 0, 1], [0, 1, 0]])


@case(check_type="shape")
def one_row_per_token(solution):
    check.shape(solution.embed([0, 1, 1, 2, 0], np.ones((3, 7))), (5, 7))


@case(check_type="edge")
def an_id_past_the_end_raises(solution):
    check.raises(lambda: solution.embed([3], np.ones((3, 2))), ValueError)


@case(check_type="edge")
def a_negative_id_raises(solution):
    check.raises(lambda: solution.embed([-1], np.ones((3, 2))), ValueError)


@case(check_type="edge")
def float_ids_raise(solution):
    check.raises(lambda: solution.embed([0.5], np.ones((3, 2))), ValueError)
