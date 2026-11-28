export const EMAIL = 'its@iqarul.dev'

export const nav = [
  { id: 'top', label: 'Home', icon: 'home' },
  { id: 'about', label: 'About', icon: 'user' },
  { id: 'skills', label: 'Skills', icon: 'spark' },
  { id: 'journey', label: 'Journey', icon: 'route' },
  { id: 'apps', label: 'Apps', icon: 'grid' },
  { id: 'contact', label: 'Contact', icon: 'mail' },
]

export const heroChips = ['Flutter', 'Dart', 'React Native', 'Android', 'iOS', 'PHP', 'Laravel', 'Node.js', 'REST APIs', 'MySQL', 'MongoDB', 'Firebase', 'AWS', 'Google Cloud', 'Linux', 'Payment gateways', 'WordPress', 'Git', 'Jira']
export const marquee = ['Flutter', 'React Native', 'PHP', 'Laravel', 'REST APIs', 'MySQL', 'MongoDB', 'Firebase', 'AWS', 'Payment gateways']

export const stats = [
  { n: 3, label: 'Years of experience' },
  { n: 20, label: 'Apps live on the stores' },
  { n: 40, label: 'Projects delivered' },
  { n: 10, label: 'Payment gateways integrated' },
]

export const aboutLine = "I'm a mobile and backend developer from Sivakasi who turns ideas into fast, reliable apps on Android and iOS."

export const skills = [
  { icon: 'phone', t: 'Mobile apps', tone: 'paper', tags: ['Flutter', 'Dart', 'React Native', 'Android', 'iOS', 'Windows', 'macOS', 'Firebase', 'Push notifications', 'Store publishing'] },
  { icon: 'server', t: 'Backend & APIs', tone: 'sun', tags: ['PHP', 'Laravel', 'Node.js', 'REST APIs', 'JSON', 'Auth & security', 'Payment gateways'] },
  { icon: 'db', t: 'Databases', tone: 'surface', tags: ['MySQL', 'MongoDB', 'Query optimisation', 'Schema design'] },
  { icon: 'globe', t: 'Web development', tone: 'ink', tags: ['HTML5', 'CSS3', 'JavaScript', 'AJAX', 'jQuery', 'WordPress'] },
  { icon: 'cloud', t: 'Cloud & servers', tone: 'surface', tags: ['AWS', 'Google Cloud', 'cPanel', 'HPanel', 'Linux', 'DNS', 'SSL', 'GoDaddy', 'Hostinger'] },
  { icon: 'tools', t: 'Tools & workflow', tone: 'paper', tags: ['Git', 'GitHub', 'Bitbucket', 'Jira', 'Agile sprints'] },
]

export const jobs = [
  {
    yr: '2026', span: 'Jan 2026 — Present', role: 'Mobile & Web Application Developer', org: 'FxCareer.eu', meta: 'Sivakasi · Full-time', tone: 'paper',
    points: [
      'Built and published the FxCareer.eu app with React Native, live on Google Play and the App Store.',
      'Work on Payit123, a running payment service provider built in PHP, with end-to-end gateway integrations.',
      'Integrated Cardstream, Xsell, Xpate and FmPay payment gateways.',
      'REST APIs, PHP, Laravel, WordPress and MySQL; Firebase for notifications and real-time features.',
      'Hosting on cPanel, AWS, GCP and Linux; Git, GitHub, Bitbucket and Jira.',
    ],
    tags: ['React Native', 'PHP', 'Laravel', 'Payments', 'AWS'],
  },
  {
    yr: '2023', span: 'Nov 2023 — Dec 2025', role: 'Mobile & Web Application Developer', org: 'Srisoftwarez', meta: 'Sivakasi · Full-time', tone: 'surface',
    points: [
      'Designed scalable web apps with structured backends and optimised database design.',
      'Built RESTful APIs linking web and mobile, with authentication, authorisation and secure data handling.',
      'Shipped Flutter apps for Android, iOS, Windows and macOS from a single codebase.',
      'Owned deployments: servers, domains, SSL and hosting, from requirements to ongoing support.',
    ],
    tags: ['Flutter', 'Firebase', 'PHP', 'MySQL', 'Linux'],
  },
  {
    yr: '2023', span: 'Jun — Oct 2023', role: 'Freelance Web Developer', org: 'Freelancer.com', meta: 'Remote · Part-time', tone: 'ink',
    points: [
      'Built client sites: portfolios, e-commerce, custom and billing websites.',
      'Handled server provisioning, domains, SSL and hosting; tuned queries and performance.',
      'Turned client requirements into working technical solutions.',
    ],
    tags: ['PHP', 'MySQL', 'JavaScript'],
  },
]

type Store = [string, string]
export const apps: { name: string; kind: string; text: string; tags: string[]; links: Store[]; icon: string; color: string }[] = [
  { name: 'FxCareer.eu', kind: 'Mobile · React Native', icon: 'Fx', color: '#FFD23F',
    text: 'The cross-platform app for the FxCareer.eu recruitment platform, live on both stores and maintained continuously.',
    tags: ['React Native', 'REST API', 'Firebase'],
    links: [['Google Play', 'https://play.google.com/store/apps/details?id=eu.fxcareer.mobile'], ['App Store', 'https://apps.apple.com/in/app/fxcareer-eu/id6759370193']] },
  { name: 'Payit123 PSP', kind: 'Fintech · PHP', icon: 'P', color: '#FF6B5E',
    text: 'A running payment service provider with end-to-end integrations for Cardstream, Xsell, Xpate, FmPay and more.',
    tags: ['PHP', 'Payment gateways', 'MySQL'], links: [] },
  { name: 'Connect Staff', kind: 'Mobile · Flutter', icon: 'Cs', color: '#8B7CF6',
    text: 'Payroll and workforce app: geofenced clock-in and clock-out, face-recognition attendance, ride tracking, leads, in-app chat and documents.',
    tags: ['Flutter', 'Firebase', 'Geofencing'],
    links: [['App Store', 'https://apps.apple.com/in/app/connect-staff/id6740335592']] },
  { name: 'Billing & Inventory', kind: 'Web · PHP', icon: 'B', color: '#4ADE80',
    text: 'Quotations, invoices, purchases, stock transfers, GST reports, PDF output, a dashboard and role-based permissions.',
    tags: ['PHP', 'JavaScript', 'MySQL'], links: [] },
  { name: 'Dolphin Primary Books', kind: 'Mobile · Flutter', icon: 'D', color: '#38BDF8',
    text: 'A safe, ad-free video streaming app with curated educational videos for primary-school children.',
    tags: ['Flutter', 'Video streaming'],
    links: [['Google Play', 'https://play.google.com/store/apps/details?id=com.srisoftwarez.dolphinprimarybooks']] },
  { name: 'Shop Maintenance', kind: 'Mobile · Flutter', icon: 'S', color: '#FFD23F',
    text: 'Order management for shops: order details, printable copies, instant new-order notifications and delivery status updates.',
    tags: ['Flutter', 'Push notifications'],
    links: [['Google Play', 'https://play.google.com/store/apps/details?id=com.srisoftwarez.shopmaintenance']] },
  { name: 'Sri KOT', kind: 'Business · Flutter', icon: 'K', color: '#FF6B5E',
    text: 'An intuitive billing app for managing invoices and estimates on the go.',
    tags: ['Flutter', 'Billing', 'PDF'],
    links: [['Google Play', 'https://play.google.com/store/apps/details?id=com.srisoftwarez.sri_kot']] },
  { name: 'Daybook Ledgerbook', kind: 'Finance · Flutter', icon: 'Db', color: '#8B7CF6',
    text: 'Track daily expenses, manage income and stay in control of your finances.',
    tags: ['Flutter', 'Firebase'],
    links: [['Google Play', 'https://play.google.com/store/apps/details?id=com.srisoftwarez.daytoday_ledgerbook'], ['App Store', 'https://apps.apple.com/in/app/daybook-ledgerbook/id6738385180']] },
  { name: 'BNI Specific Ask', kind: 'Community · Flutter', icon: 'Sa', color: '#4ADE80',
    text: 'A BNI members app to ask, view and connect on business queries, simple and secure.',
    tags: ['Flutter', 'REST API'],
    links: [['Google Play', 'https://play.google.com/store/apps/details?id=com.srisoftwarez.bni.specificask']] },
  { name: 'Allanmark Slingshot', kind: 'E-commerce · Flutter', icon: 'A', color: '#38BDF8',
    text: 'An online store app for buying premium slingshots and accessories.',
    tags: ['Flutter', 'E-commerce'],
    links: [['Google Play', 'https://play.google.com/store/apps/details?id=com.srisoftwarez.allanmarkslingshot']] },
  { name: 'Shenbagakutty Vagaiyara Temple', kind: 'Community · Flutter', icon: 'Sv', color: '#FFD23F',
    text: 'A complete solution to improve temple management and community engagement.',
    tags: ['Flutter', 'Firebase'],
    links: [['Google Play', 'https://play.google.com/store/apps/details?id=com.srisoftwarez.shenbagakutty_vagaiyara'], ['App Store', 'https://apps.apple.com/in/app/shenbagakutty-vagaiyara-temple/id6738375557']] },
  { name: 'Scansphere', kind: 'Mobile · Flutter', icon: 'Ss', color: '#FF6B5E',
    text: 'A Flutter app published on the App Store.',
    tags: ['Flutter', 'iOS'],
    links: [['App Store', 'https://apps.apple.com/in/app/scansphere/id6739062676']] },
]

export const socials = [
  { id: 'linkedin', label: 'LinkedIn', handle: 'linkedin.com/in/iqarul', href: 'https://www.linkedin.com/in/iqarul' },
  { id: 'github', label: 'GitHub', handle: 'github.com/iqarulx', href: 'https://github.com/iqarulx' },
  { id: 'instagram', label: 'Instagram', handle: 'instagram.com/iq.arul', href: 'https://www.instagram.com/iq.arul/' },
]
