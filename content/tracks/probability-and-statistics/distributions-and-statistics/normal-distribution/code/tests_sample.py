import numpy as np
from nopelo_testing import case, check


@case()
def standard_peak(solution):
    check.value(solution.normal_pdf(0), 0.3989422804014327)


@case()
def one_sigma_out(solution):
    check.value(solution.normal_pdf(1), 0.24197072451914337)
