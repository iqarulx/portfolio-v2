export default defineEventHandler(async () => ({ count: await uniqueVisitors() }))
