def steps_to_converge(h, lr, x0=1.0, tol=1e-3, max_steps=1000):
    if h <= 0 or lr <= 0 or tol <= 0:
        raise ValueError("h, lr and tol must be positive")
    x = float(x0)
    if abs(x) < tol:
        return 0
    for k in range(1, max_steps + 1):
        x = x - lr * h * x
        if abs(x) < tol:
            return k
    return -1
