const { computeStats } = require('./stats');

test('detecta matriz diagonal correctamente', () => {
    const D = [[5, 0], [0, 3]];
    const R = [[1, 2], [0, 4]];
    const stats = computeStats(D, R);
    expect(stats.is_Q_diagonal).toBe(true);
    expect(stats.is_R_diagonal).toBe(false);
});

test('calcula max, min y suma', () => {
    const Q = [[1, 0], [0, 1]];
    const R = [[2, 3], [0, 4]];
    const stats = computeStats(Q, R);
    expect(stats.max).toBe(4);
    expect(stats.min).toBe(0);
    expect(stats.total_sum).toBeCloseTo(11);
});