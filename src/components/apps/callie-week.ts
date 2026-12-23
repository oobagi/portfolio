export interface Meal {
  name: string;
  kind: "breakfast" | "main";
  /** Position in the photo strip. */
  photo: number;
  /** Words that ask for it. */
  words: string;
  meat?: boolean;
  calories: number;
  carbs: number;
  protein: number;
  fat: number;
}

// Sample recipes, with rough nutrition for one serving.
export const meals: Meal[] = [
  {
    name: "Overnight oats",
    kind: "breakfast",
    photo: 0,
    words: "oats oatmeal",
    calories: 380,
    carbs: 58,
    protein: 14,
    fat: 10,
  },
  {
    name: "Yogurt bowl",
    kind: "breakfast",
    photo: 1,
    words: "yogurt granola",
    calories: 310,
    carbs: 42,
    protein: 19,
    fat: 7,
  },
  {
    name: "Avocado egg toast",
    kind: "breakfast",
    photo: 2,
    words: "avocado egg eggs toast",
    calories: 420,
    carbs: 34,
    protein: 18,
    fat: 24,
  },
  {
    name: "Teriyaki chicken bowl",
    kind: "main",
    photo: 3,
    words: "teriyaki chicken",
    meat: true,
    calories: 465,
    carbs: 45,
    protein: 43,
    fat: 12,
  },
  {
    name: "Cold sesame soba",
    kind: "main",
    photo: 4,
    words: "soba sesame noodle noodles pasta",
    calories: 440,
    carbs: 66,
    protein: 16,
    fat: 13,
  },
  {
    name: "Shrimp fried rice",
    kind: "main",
    photo: 5,
    words: "shrimp fried seafood",
    meat: true,
    calories: 510,
    carbs: 62,
    protein: 31,
    fat: 14,
  },
  {
    name: "Burrito bowl",
    kind: "main",
    photo: 6,
    words: "burrito beef",
    meat: true,
    calories: 560,
    carbs: 58,
    protein: 34,
    fat: 20,
  },
  {
    name: "Baja fish tacos",
    kind: "main",
    photo: 7,
    words: "taco tacos fish",
    meat: true,
    calories: 480,
    carbs: 44,
    protein: 29,
    fat: 20,
  },
  {
    name: "Chana masala",
    kind: "main",
    photo: 8,
    words: "chana masala chickpea chickpeas",
    calories: 430,
    carbs: 61,
    protein: 17,
    fat: 13,
  },
  {
    name: "Butter chicken",
    kind: "main",
    photo: 9,
    words: "butter curry indian",
    meat: true,
    calories: 590,
    carbs: 52,
    protein: 38,
    fat: 25,
  },
];

export const slots = ["Breakfast", "Lunch", "Dinner"] as const;

/** Meals for Monday to Sunday, as positions in the list above. */
export const week = [
  [0, 3, 4],
  [1, 3, 4],
  [0, 3, 5],
  [1, 8, 6],
  [0, 8, 6],
  [2, 6, 9],
  [2, 9, 8],
];

export const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const pick = <T>(from: T[]) => from[Math.floor(Math.random() * from.length)];

/** Something else for that meal, that isn't on the day already. */
export function another(day: number[], slot: number, allow: (meal: Meal) => boolean = () => true) {
  const choices = meals
    .map((meal, index) => ({ meal, index }))
    .filter(
      ({ meal, index }) =>
        (meal.kind === "breakfast") === (slot === 0) && !day.includes(index) && allow(meal),
    );
  return choices.length > 0 ? pick(choices).index : day[slot];
}

/** Works out a request like "tacos for dinner on Friday". */
export function ask(request: string, plan: number[][], today: number) {
  const words: string[] = request.toLowerCase().match(/[a-z]+/g) ?? [];
  const has = (...options: string[]) => options.some((option) => words.includes(option));
  const named = days.findIndex((name) => has(name.toLowerCase(), name.slice(0, 3).toLowerCase()));
  const day = named === -1 ? today : named;
  const when = day === today ? "" : ` on ${days[day]}`;
  const meal = [...plan[day]];
  const reply = (say: string) => ({ day, meals: meal, say });

  if (has("vegetarian", "veggie", "vegan", "meatless") || (has("no", "without") && has("meat"))) {
    meal.forEach((item, slot) => {
      if (meals[item].meat) meal[slot] = another(meal, slot, ({ meat }) => !meat);
    });
    return reply(`No meat${when || " today"}.`);
  }

  const wanted = meals.findIndex((item) => item.words.split(" ").some((word) => words.includes(word)));
  let slot = slots.findIndex((name) => words.includes(name.toLowerCase()));
  if (has("tonight")) slot = 2;

  if (wanted !== -1) {
    if (meals[wanted].kind === "breakfast") slot = 0;
    else if (slot < 1) slot = 2;
    meal[slot] = wanted;
    return reply(`${meals[wanted].name} for ${slots[slot].toLowerCase()}${when}.`);
  }
  if (slot !== -1 || has("surprise", "swap", "change", "else", "different")) {
    if (slot === -1) slot = 2;
    meal[slot] = another(meal, slot);
    return reply(`How about ${meals[meal[slot]].name.toLowerCase()}?`);
  }
  return reply("I don't have that one. Try soba, tacos or curry.");
}
