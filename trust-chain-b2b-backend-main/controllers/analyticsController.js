import Transaction from "../models/Transaction.js";

export const getUserAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    const stats = await Transaction.aggregate([
      {
        $match: {
          $or: [{ buyerId: userId }, { vendorId: userId }],
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          completed: {
            $sum: {
              $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
            },
          },
          disputes: {
            $sum: {
              $cond: [{ $eq: ["$status", "disputed"] }, 1, 0],
            },
          },
        },
      },
    ]);

    const data = stats[0] || { total: 0, completed: 0, disputes: 0 };

    res.json({
      total: data.total,
      completed: data.completed,
      disputes: data.disputes,
      successRate: data.total
        ? ((data.completed / data.total) * 100).toFixed(2)
        : 0,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const getBuyerAnalytics = async (req, res) => {
  try {
    const buyerId = req.user._id
    const transactions = await Transaction.find({ buyerId }).sort({ createdAt: 1 })

    const total = transactions.length
    const completed = transactions.filter(t => t.status === "completed").length
    const disputed = transactions.filter(t => t.status === "disputed").length
    const escrowOk = transactions.filter(t => t.escrowReleased === true).length

    const safePercent = (num, den, fallback = 80) =>
      den === 0 ? fallback : Math.round((num / den) * 100)

    /* ======================
       TRUST BREAKDOWN (5)
       ====================== */
    const breakdown = {
      deliveryReliability: safePercent(completed, total),
      paymentPunctuality: safePercent(completed, total),
      disputeImpact: Math.max(60, 100 - disputed * 10),
      orderSuccessRate: safePercent(completed - disputed, total),
      escrowReliability: safePercent(escrowOk, completed),
    }

    /* ======================
       TRUST HISTORY (LAST 4 DAYS)
       ====================== */
    let baseScore = req.user.trustScore || 75
    const historyMap = {}

    transactions.forEach(tx => {
      const day = tx.createdAt.toISOString().slice(0, 10)
      if (!historyMap[day]) historyMap[day] = baseScore

      if (tx.status === "completed") historyMap[day] += 2
      if (tx.status === "disputed") historyMap[day] -= 5
    })

    let history = Object.entries(historyMap).map(([date, score]) => ({
      date,
      score: Math.min(100, Math.max(60, score)),
    }))

    // 🛟 Fallback if no txs
    if (history.length === 0) {
      history = [
        { date: "2024-01-01", score: baseScore - 3 },
        { date: "2024-01-02", score: baseScore - 1 },
        { date: "2024-01-03", score: baseScore + 1 },
        { date: "2024-01-04", score: baseScore },
      ]
    }

    res.json({
      trustScore: req.user.trustScore,
      breakdown,
      history: history.slice(-4), // ✅ last 4 points
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}


export const getVendorAnalytics = async (req, res) => {
  try {
    const vendorId = req.user._id

    const transactions = await Transaction.find({ vendorId })

    const total = transactions.length
    const completed = transactions.filter(t => t.status === "completed")
    const disputed = transactions.filter(t => t.status === "disputed")
    const pending = transactions.filter(t => t.status === "pending")

    const totalRevenue = completed.reduce((sum, t) => sum + t.totalAmount, 0)
    const averageOrderValue = total ? totalRevenue / total : 0
    const pendingEscrow = pending.reduce((sum, t) => sum + t.totalAmount, 0)

    const safeDivide = (a, b) => (b === 0 ? 100 : Math.round((a / b) * 100))

    // ---- MONTHLY SALES ----
    const monthlySalesMap = {}
    completed.forEach(tx => {
      const month = tx.createdAt.toLocaleString("en-US", { month: "short" })
      monthlySalesMap[month] = (monthlySalesMap[month] || 0) + tx.totalAmount
    })

    const monthlySales = Object.entries(monthlySalesMap).map(([month, sales]) => ({
      month,
      sales,
    }))

    // ---- DELIVERY / ESCROW SUCCESS ----
    const deliverySuccessRate = Object.keys(monthlySalesMap).map(month => ({
      month,
      rate: Math.max(80, 100 - disputed.length * 2),
    }))

    // ---- TRUST BREAKDOWN ----
    const breakdown = {
      transactionReliability: safeDivide(completed.length, total),
      escrowCompliance: safeDivide(completed.length - disputed.length, completed.length),
      disputeRisk: Math.max(0, 100 - safeDivide(disputed.length, total)),
      payoutDiscipline: safeDivide(completed.length, total),
      consistencyScore: Math.max(70, 100 - disputed.length * 5),
    }

    /* ======================
       TRUST HISTORY (LAST 4 DAYS)
       ====================== */
    let baseScore = req.user.trustScore || 80
    const historyMap = {}

    transactions.forEach(tx => {
      const day = tx.createdAt.toISOString().slice(0, 10)
      if (!historyMap[day]) historyMap[day] = baseScore

      if (tx.status === "completed") historyMap[day] += 2
      if (tx.status === "disputed") historyMap[day] -= 5
    })

    let history = Object.entries(historyMap).map(([date, score]) => ({
      date,
      score: Math.min(100, Math.max(60, score)),
    }))

    // 🛟 Fallback if no txs
    if (history.length === 0) {
      history = [
        { date: "2024-01-01", score: baseScore - 3 },
        { date: "2024-01-02", score: baseScore - 1 },
        { date: "2024-01-03", score: baseScore + 1 },
        { date: "2024-01-04", score: baseScore },
      ]
    }

    res.json({
      trustScore: req.user.trustScore,
      breakdown,
      totalRevenue,
      totalOrders: total,
      averageOrderValue,
      pendingEscrow,
      monthlySales,
      deliverySuccessRate,
      escrowReleaseStats: {
        onTime: Math.max(70, 100 - disputed.length * 5),
        delayed: Math.min(20, disputed.length * 2),
        disputed: Math.min(10, disputed.length),
      },
      history: history.slice(-4),
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
}