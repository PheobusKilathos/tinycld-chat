const manifest = {
	name: "Chat",
	slug: "chat",
	version: "0.1.0",
	description: "Chat for mail.canarybox.xyz",
	routes: { directory: "screens" },
	nav: {
		label: "Chat",
		icon: "message-square",
		order: 20,
		shortcut: "",
	},
	sidebar: { component: "sidebar" },
	provider: { component: "provider" },
	migrations: { directory: "pb-migrations" },
	collections: { register: "collections", types: "types" },
	seed: { script: "seed" },
	repository: { url: "https://github.com/PheobusKilathos/tinycld-chat" },
	peerVersions: { "@tinycld/core": ">=0.12.0 <0.13.0" },
};

export default manifest;
