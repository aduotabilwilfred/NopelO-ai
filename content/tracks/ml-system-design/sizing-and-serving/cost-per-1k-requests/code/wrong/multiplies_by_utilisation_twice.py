def cost_per_1k(price_per_hour, replicas, qps_per_replica, utilization):
    if price_per_hour < 0 or replicas < 1 or qps_per_replica <= 0 or not (0 < utilization <= 1):
        raise ValueError("invalid price or capacity")
    requests_per_hour = replicas * qps_per_replica * 3600.0 * utilization
    cost_per_hour = price_per_hour * replicas
    return cost_per_hour / requests_per_hour * 1000.0 / utilization
