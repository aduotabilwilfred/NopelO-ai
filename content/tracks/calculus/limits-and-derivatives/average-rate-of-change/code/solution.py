def average_rate(f, a, b):
    if a == b:
        raise ValueError("a and b must be different")
    return (f(b) - f(a)) / (b - a)
