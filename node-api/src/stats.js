/**
 * Aplana todas las matrices recibidas en un array de números.
 * @param {...number[][]} matrices
 * @returns {number[]}
 */
function flatten(...matrices) {
    return matrices.flatMap(m => m.flatMap(row => row));
}

/**
 * Calcula estadísticas sobre las matrices Q y R.
 * @param {number[][]} Q
 * @param {number[][]} R
 */
function computeStats(Q, R) {
    const values = flatten(Q, R);
    const sum = values.reduce((a, b) => a + b, 0);
    const avg = sum / values.length;
    const max = Math.max(...values);
    const min = Math.min(...values);

    return {
        max: parseFloat(max.toFixed(6)),
        min: parseFloat(min.toFixed(6)),
        average: parseFloat(avg.toFixed(6)),
        total_sum: parseFloat(sum.toFixed(6)),
        is_Q_diagonal: isDiagonal(Q),
        is_R_diagonal: isDiagonal(R),
    };
}

/**
 * Una matriz es diagonal si todos los elementos fuera de la diagonal
 * principal son prácticamente cero (tolerancia 1e-10).
 * @param {number[][]} matrix
 * @returns {boolean}
 */
function isDiagonal(matrix) {
    const tol = 1e-10;
    return matrix.every((row, i) =>
        row.every((val, j) => i === j || Math.abs(val) < tol)
    );
}

module.exports = { computeStats };