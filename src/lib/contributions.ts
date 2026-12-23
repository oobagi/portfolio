export interface Contribution {
  repo: string;
  url: string;
  description: string;
}

// Merged pull requests to other people's projects.
export const contributions: Contribution[] = [
  {
    repo: "react-native-menu/menu",
    url: "https://github.com/react-native-menu/menu/pull/1197",
    description: "Fix Android build on Expo SDK 55+56 / RN 0.83 / Kotlin 2.x",
  },
  {
    repo: "mdn/content",
    url: "https://github.com/mdn/content/pull/11740",
    description: "Fix some awkward hyperlink formatting",
  },
];
