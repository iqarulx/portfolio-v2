export default defineEventHandler(async (event) => {
  requireAdmin(event)
  const q = getQuery(event)
  const page = Math.max(1, Number(q.page) || 1)
  const limit = 25
  const db = await getDb()
  const visits = db.collection('visits')

  const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0)
  const weekAgo = new Date(Date.now() - 7 * 864e5)
  const monthAgo = new Date(Date.now() - 30 * 864e5)

  const [total, today, week, uniqueIps, countries, devices, browsers, daily, recent, newMessages] = await Promise.all([
    visits.countDocuments(),
    visits.countDocuments({ createdAt: { $gte: startOfDay } }),
    visits.countDocuments({ createdAt: { $gte: weekAgo } }),
    visits.distinct('ip').then((a) => a.length),
    visits.aggregate([
      { $group: { _id: { country: '$country', code: '$countryCode' }, visits: { $sum: 1 }, ips: { $addToSet: '$ip' } } },
      { $project: { _id: 0, country: '$_id.country', code: '$_id.code', visits: 1, unique: { $size: '$ips' } } },
      { $sort: { visits: -1 } }, { $limit: 15 },
    ]).toArray(),
    visits.aggregate([{ $group: { _id: '$device', n: { $sum: 1 } } }, { $sort: { n: -1 } }]).toArray(),
    visits.aggregate([{ $group: { _id: '$browser', n: { $sum: 1 } } }, { $sort: { n: -1 } }]).toArray(),
    visits.aggregate([
      { $match: { createdAt: { $gte: monthAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, n: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]).toArray(),
    visits.find().sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).toArray(),
    db.collection('messages').countDocuments({ read: false }),
  ])

  return {
    total, today, week, uniqueVisitors: uniqueIps, newMessages,
    countries, devices: devices.map((d) => ({ name: d._id, n: d.n })),
    browsers: browsers.map((d) => ({ name: d._id, n: d.n })),
    daily: daily.map((d) => ({ date: d._id, n: d.n })),
    recent: recent.map((v) => ({ ...v, _id: String(v._id) })),
    page, pages: Math.max(1, Math.ceil(total / limit)),
  }
})
