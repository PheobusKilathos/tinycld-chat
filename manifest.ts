const manifest = {
    name: 'Chat',
    slug: 'chat',
    version: '0.1.0',
    description: 'Chat for mail.canarybox.xyz',
    routes: { directory: 'screens' },
    nav: {
        label: 'Chat',
        icon: "message-square",
        order: 20,
        shortcut: '',
    },
    sidebar: { component: 'sidebar' },
    provider: { component: 'provider' },
    migrations: { directory: 'pb-migrations' },
    collections: { register: 'collections', types: 'types' },
    seed: { script: 'seed' },
}

export default manifest
