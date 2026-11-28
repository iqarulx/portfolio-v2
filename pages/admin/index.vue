<script setup lang="ts">
useHead({ title: 'Admin — iqarul.dev', meta: [{ name: 'robots', content: 'noindex,nofollow' }] })

const authed = ref<boolean | null>(null)
const password = ref('')
const loginErr = ref('')
const tab = ref<'overview' | 'visits' | 'messages' | 'password'>('overview')

const stats = ref<any>(null)
const messages = ref<any[]>([])
const page = ref(1)
const loading = ref(false)

async function check() {
  try { authed.value = (await $fetch<{ admin: boolean }>('/api/admin/me')).admin } catch { authed.value = false }
  if (authed.value) await loadAll()
}
async function login() {
  loginErr.value = ''
  try {
    await $fetch('/api/admin/login', { method: 'POST', body: { password: password.value } })
    password.value = ''
    authed.value = true
    await loadAll()
  } catch (e: any) { loginErr.value = e?.data?.statusMessage || 'Login failed.' }
}
async function logout() {
  await $fetch('/api/admin/logout', { method: 'POST' })
  authed.value = false
}
async function loadStats() {
  loading.value = true
  try { stats.value = await $fetch('/api/admin/stats', { query: { page: page.value } }) }
  catch (e: any) { if (e?.statusCode === 401) authed.value = false }
  finally { loading.value = false }
}
async function loadMessages() { messages.value = await $fetch<any[]>('/api/admin/messages') }
async function loadAll() { await Promise.all([loadStats(), loadMessages()]) }

async function act(id: string, action: 'read' | 'unread' | 'delete') {
  if (action === 'delete' && !confirm('Delete this message permanently?')) return
  await $fetch('/api/admin/messages', { method: 'POST', body: { id, action } })
  await Promise.all([loadMessages(), loadStats()])
}
function go(p: number) { page.value = p; loadStats() }

/* change password */
const pw = reactive({ current: '', next: '', confirm: '' })
const pwMsg = ref<{ ok: boolean; text: string } | null>(null)
async function changePw() {
  pwMsg.value = null
  if (pw.next !== pw.confirm) return (pwMsg.value = { ok: false, text: 'New passwords do not match.' })
  try {
    await $fetch('/api/admin/password', { method: 'POST', body: { current: pw.current, next: pw.next } })
    Object.assign(pw, { current: '', next: '', confirm: '' })
    pwMsg.value = { ok: true, text: 'Password updated.' }
  } catch (e: any) { pwMsg.value = { ok: false, text: e?.data?.statusMessage || 'Could not update password.' } }
}

const fmt = (d: string) => new Date(d).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
const flag = (c: string) => c && c.length === 2 ? String.fromCodePoint(...[...c.toUpperCase()].map((x) => 127397 + x.charCodeAt(0))) : '🌐'
const maxDaily = computed(() => Math.max(1, ...(stats.value?.daily || []).map((d: any) => d.n)))
const maxCountry = computed(() => Math.max(1, ...(stats.value?.countries || []).map((d: any) => d.visits)))

onMounted(check)
</script>

<template>
  <div class="adm-root">
    <div class="bg-orbs"><i /><i /><i /></div>

    <div v-if="authed === null" class="adm-login"><p>Loading…</p></div>

    <!-- LOGIN -->
    <div v-else-if="!authed" class="adm-login">
      <form class="card" @submit.prevent="login">
        <h1>Admin <span class="grad-text">login</span></h1>
        <p class="sub" style="margin-bottom:22px">Visitors, messages and settings.</p>
        <div class="field"><label for="pw">Password</label><input id="pw" v-model="password" type="password" required autocomplete="current-password" autofocus></div>
        <div v-if="loginErr" class="notice err">{{ loginErr }}</div>
        <button class="btn primary" style="width:100%;justify-content:center">Sign in</button>
        <p style="margin-top:16px"><NuxtLink to="/" class="sub">← Back to site</NuxtLink></p>
      </form>
    </div>

    <!-- DASHBOARD -->
    <div v-else class="adm">
      <div class="container">
        <div class="adm-top">
          <h1>Dashboard</h1>
          <div class="tabs">
            <button :class="{ on: tab === 'overview' }" @click="tab = 'overview'">Overview</button>
            <button :class="{ on: tab === 'visits' }" @click="tab = 'visits'">Visitors</button>
            <button :class="{ on: tab === 'messages' }" @click="tab = 'messages'">Messages<template v-if="stats?.newMessages"> ({{ stats.newMessages }})</template></button>
            <button :class="{ on: tab === 'password' }" @click="tab = 'password'">Password</button>
            <button @click="loadAll">↻ Refresh</button>
            <button @click="logout">Sign out</button>
          </div>
        </div>

        <template v-if="stats && tab === 'overview'">
          <div class="kpis">
            <div class="kpi"><small>Total visits</small><b>{{ stats.total }}</b></div>
            <div class="kpi"><small>Unique visitors (IP)</small><b>{{ stats.uniqueVisitors }}</b></div>
            <div class="kpi"><small>Today</small><b>{{ stats.today }}</b></div>
            <div class="kpi"><small>Last 7 days</small><b>{{ stats.week }}</b></div>
            <div class="kpi"><small>New messages</small><b>{{ stats.newMessages }}</b></div>
          </div>
          <div class="two">
            <div class="panel">
              <h3>Visits, last 30 days</h3>
              <div v-if="stats.daily.length" class="bars">
                <div v-for="d in stats.daily" :key="d.date" :style="{ height: (d.n / maxDaily) * 100 + '%' }" :data-t="d.date + ': ' + d.n" />
              </div>
              <p v-else class="sub">No visits yet.</p>
            </div>
            <div class="panel">
              <h3>Top countries</h3>
              <div class="rank">
                <div v-for="c in stats.countries" :key="c.country + c.code" class="r">
                  <div><span>{{ flag(c.code) }} {{ c.country || 'Unknown' }}</span><span>{{ c.visits }} · {{ c.unique }} unique</span></div>
                  <div class="bar"><i :style="{ width: (c.visits / maxCountry) * 100 + '%' }" /></div>
                </div>
                <p v-if="!stats.countries.length" class="sub">No data yet.</p>
              </div>
            </div>
          </div>
          <div class="two" style="grid-template-columns:1fr 1fr">
            <div class="panel"><h3>Devices</h3><div class="rank"><div v-for="d in stats.devices" :key="d.name" class="r"><div><span>{{ d.name }}</span><span>{{ d.n }}</span></div></div></div></div>
            <div class="panel"><h3>Browsers</h3><div class="rank"><div v-for="d in stats.browsers" :key="d.name" class="r"><div><span>{{ d.name }}</span><span>{{ d.n }}</span></div></div></div></div>
          </div>
        </template>

        <div v-if="stats && tab === 'visits'" class="panel">
          <h3>All visits ({{ stats.total }})</h3>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Time</th><th>IP address</th><th>Country</th><th>City</th><th>Device</th><th>Browser / OS</th><th>Referrer</th></tr></thead>
              <tbody>
                <tr v-for="v in stats.recent" :key="v._id">
                  <td>{{ fmt(v.createdAt) }}</td>
                  <td>{{ v.ip }}</td>
                  <td>{{ flag(v.countryCode) }} {{ v.country }}</td>
                  <td>{{ v.city || '—' }}</td>
                  <td>{{ v.device }}</td>
                  <td>{{ v.browser }} / {{ v.os }}</td>
                  <td>{{ v.referrer ? v.referrer.replace(/^https?:\/\//, '').slice(0, 40) : 'Direct' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div class="pager">
            <button class="btn small" :disabled="page <= 1 || loading" @click="go(page - 1)">← Prev</button>
            <span>Page {{ stats.page }} of {{ stats.pages }}</span>
            <button class="btn small" :disabled="page >= stats.pages || loading" @click="go(page + 1)">Next →</button>
          </div>
        </div>

        <div v-if="tab === 'messages'">
          <p v-if="!messages.length" class="sub">No messages yet.</p>
          <div v-for="m in messages" :key="m._id" class="msg" :class="{ unread: !m.read }">
            <header>
              <div><span v-if="!m.read" class="dot" /><b>{{ m.name }}</b> · <a :href="'mailto:' + m.email" class="grad-text">{{ m.email }}</a></div>
              <span class="meta">{{ fmt(m.createdAt) }}</span>
            </header>
            <div v-if="m.subject"><b>{{ m.subject }}</b></div>
            <p>{{ m.message }}</p>
            <div class="meta">{{ m.ip }} · {{ m.city ? m.city + ', ' : '' }}{{ m.country }} · {{ m.emailed ? 'Email sent' : 'Email not sent' }}<template v-if="m.emailError"> ({{ m.emailError }})</template></div>
            <div class="acts" style="margin-top:12px">
              <a :href="'mailto:' + m.email + '?subject=' + encodeURIComponent('Re: ' + (m.subject || 'your message'))" class="btn small primary">Reply</a>
              <button class="btn small" @click="act(m._id, m.read ? 'unread' : 'read')">{{ m.read ? 'Mark unread' : 'Mark read' }}</button>
              <button class="btn small" @click="act(m._id, 'delete')">Delete</button>
            </div>
          </div>
        </div>

        <form v-if="tab === 'password'" class="card" style="max-width:460px" @submit.prevent="changePw">
          <h3 style="margin-bottom:18px">Change password</h3>
          <div class="field"><label>Current password</label><input v-model="pw.current" type="password" required autocomplete="current-password"></div>
          <div class="field"><label>New password (min 8 characters)</label><input v-model="pw.next" type="password" required minlength="8" autocomplete="new-password"></div>
          <div class="field"><label>Confirm new password</label><input v-model="pw.confirm" type="password" required minlength="8" autocomplete="new-password"></div>
          <div v-if="pwMsg" class="notice" :class="pwMsg.ok ? 'ok' : 'err'">{{ pwMsg.text }}</div>
          <button class="btn primary">Update password</button>
        </form>
      </div>
    </div>
  </div>
</template>
