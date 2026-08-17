/**
 * Menghitung Indeks Validitas Aiken (Aiken's V)
 * Formula: V = S / [n * (c - 1)]
 * di mana S = r - lo (r: skor rater, lo: skor terendah)
 * n = jumlah rater (penilai)
 * c = skor tertinggi
 * 
 * @param {number[]} scores - Array skor yang diberikan oleh para penilai (rater)
 * @param {number} lowestScore - Skor minimum yang mungkin (lo)
 * @param {number} highestScore - Skor maksimum yang mungkin (c)
 * @returns {number} Nilai validitas Aiken's V (0.0 sampai 1.0)
 */
function calculateAikenV(scores, lowestScore, highestScore) {
  if (!scores || scores.length === 0) return 0;
  
  const n = scores.length;
  const c = highestScore;
  const lo = lowestScore;

  let sumS = 0;
  for (let i = 0; i < scores.length; i++) {
    const r = scores[i];
    const s = r - lo;
    sumS += s;
  }

  const v = sumS / (n * (c - 1));
  return v;
}

module.exports = {
  calculateAikenV
};
