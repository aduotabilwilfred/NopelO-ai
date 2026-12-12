import numpy as np
from nopelo_testing import case, check


@case()
def wider_curve_is_lower(solution):
    check.value(solution.normal_pdf(2, mu=2, sigma=3), 0.3989422804014327 / 3)


@case()
def shifted_and_scaled(solution):
    check.value(solution.normal_pdf(4, mu=1, sigma=2), 0.06475879783294587)


@case()
def symmetric_about_the_mean(solution):
    check.value(solution.normal_pdf(3 - 1.7, mu=3, sigma=0.8), solution.normal_pdf(3 + 1.7, mu=3, sigma=0.8))


@case()
def array_input(solution):
    check.value(solution.normal_pdf(np.array([-1.0, 0.0, 1.0])), [0.24197072451914337, 0.3989422804014327, 0.24197072451914337])


@case()
def total_area_is_one(solution):
    xs = np.linspace(-10, 10, 20001)
    area = solution.normal_pdf(xs, mu=1, sigma=2).sum() * (xs[1] - xs[0])
    check.value(area, 1, rtol=1e-4)


@case()
def far_tail_is_tiny_but_finite(solution):
    check.finite(solution.normal_pdf(100.0))
    check.bounded(solution.normal_pdf(100.0), 0, 1e-100)


@case(check_type="shape")
def keeps_the_shape(solution):
    check.shape(solution.normal_pdf(np.zeros((2, 3))), (2, 3))


@case(check_type="edge")
def zero_sigma_raises(solution):
    check.raises(lambda: solution.normal_pdf(0, sigma=0), ValueError)


@case(check_type="edge")
def negative_sigma_raises(solution):
    check.raises(lambda: solution.normal_pdf(0, sigma=-1), ValueError)
