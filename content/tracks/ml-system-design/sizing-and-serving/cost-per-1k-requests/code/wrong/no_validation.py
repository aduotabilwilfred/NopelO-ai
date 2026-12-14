def cost_per_1k(price_per_hour, replicas, qps_per_replica, utilization):
    requests_per_hour = replicas * qps_per_replica * 3600.0 * utilization
    cost_per_hour = price_per_hour * replicas
    return cost_per_hour / requests_per_hour * 1000.0
