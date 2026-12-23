const github = (repo: string) => `https://github.com/oobagi/${repo}`;

// `repo` is the GitHub repository name, when there's a public one.
export interface Project {
  name: string;
  description: string;
  url: string;
  linkLabel: string;
  icon?: string;
  repo?: string;
}

export const projects = {
  nightOwl: {
    name: "Night Owl",
    icon: "/projects/night-owl-icon.svg",
    description:
      "AI receptionists that answer calls and book jobs for local businesses. I founded it, and I build the site, the phone agents, and the dashboard each client signs in to.",
    url: "https://callnightowl.com",
    linkLabel: "callnightowl.com",
  },
  yap: {
    name: "Yap",
    icon: "/projects/yap-icon.png",
    description:
      "Hold a key, speak, and let go. Your words land wherever you were typing. Free and open source for Mac and Windows.",
    url: github("yap"),
    linkLabel: "GitHub",
    repo: "yap",
  },
  notebook: {
    name: "Notebook",
    icon: "/projects/notebook-cover.webp",
    description:
      "A note editor that never leaves the terminal, with 14 kinds of blocks and 16 themes.",
    url: github("notebook-cli"),
    linkLabel: "GitHub",
    repo: "notebook-cli",
  },
  cottonwood: {
    name: "Cottonwood Community Library",
    icon: "/projects/cottonwood-icon.svg",
    description:
      "A new website for a small-town library. Staff post news and events by asking ChatGPT.",
    url: "https://www.cottonwoodcommunitylibrary.com",
    linkLabel: "cottonwoodcommunitylibrary.com",
  },
  callie: {
    name: "Callie AI",
    icon: "/projects/callie-icon.png",
    description:
      "Plans a week of meals you can cook together, then writes the shopping list and walks you through cook day. Made with a classmate.",
    url: github("callie-ai"),
    linkLabel: "GitHub",
    repo: "callie-ai",
  },
  appIcon: {
    name: "expo-awesome-app-icon",
    description:
      "Lets people pick their own app icon in any Expo app, on iPhone and Android.",
    url: github("expo-awesome-app-icon"),
    linkLabel: "GitHub",
    repo: "expo-awesome-app-icon",
  },
} satisfies Record<string, Project>;

export const otherProjects = [
  {
    name: "PictureThat",
    detail: "A daily photo prompt, shared by everyone",
    url: github("picturethat"),
    repo: "picturethat",
  },
  {
    name: "Mark",
    detail: "Better Facebook Marketplace links for Discord",
    url: github("mark"),
    repo: "mark",
  },
];
