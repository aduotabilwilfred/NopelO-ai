import numpy as np
from nopelo_testing import case, check



@case()
def negative_entries(solution):
    check.value(solution.normalise([-3, 4]), [-0.6, 0.8])


@case()
def result_has_length_one(solution):
    out = np.asarray(solution.normalise([1.0, 2.0, 3.0, 4.0]), dtype=float)
    check.value(float(np.sqrt(np.sum(out * out))), 1.0)


@case()
def already_unit_length(solution):
    check.value(solution.normalise([1.0, 0.0, 0.0]), [1.0, 0.0, 0.0])


@case(check_type="shape")
def keeps_the_shape(solution):
    check.shape(solution.normalise(np.arange(1.0, 6.0)), (5,))


@case(check_type="edge")
def input_is_not_changed(solution):
    original = np.array([3.0, 4.0])
    solution.normalise(original)
    check.value(original, [3.0, 4.0])


@case(check_type="edge")
def zero_vector_raises(solution):
    check.raises(lambda: solution.normalise([0, 0, 0]), ValueError)
