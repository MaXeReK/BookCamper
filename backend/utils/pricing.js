function calcPricingForRange(start, end, rules) {
  const dayCount = Math.round((end.getTime() - start.getTime()) / 86_400_000);
  if (dayCount <= 0) return { effectiveMultiplier: 1, appliedRules: [] };

  let multiplierSum = 0;
  const usedRules = new Map();

  for (let i = 0; i < dayCount; i++) {
    const day = new Date(start.getTime() + i * 86_400_000)
      .toISOString()
      .substring(0, 10);

    let dayMultiplier = 1;
    for (const rule of rules) {
      const ruleStart = rule.startDate.toISOString().substring(0, 10);
      const ruleEnd = rule.endDate.toISOString().substring(0, 10);

      if (day >= ruleStart && day <= ruleEnd) {
        dayMultiplier *= rule.multiplier;
        usedRules.set(rule._id.toString(), rule);
      }
    }

    multiplierSum += dayMultiplier;
  }

  return {
    effectiveMultiplier: multiplierSum / dayCount,
    appliedRules: [...usedRules.values()],
  };
}

module.exports = { calcPricingForRange };
