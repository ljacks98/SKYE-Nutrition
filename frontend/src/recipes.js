// Easy kidney-friendly recipes for the patient card. General ideas, to be reviewed by a renal dietitian.
// hiddenFor: diet limits the recipe doesn't fit. A patient only sees recipes that fit all of their limits.
export const RECIPES = [
  {
    name: "Egg and cabbage fried rice", time: "20 min", method: "Stovetop",
    ingredients: ["2 cups cooked white rice", "2 eggs", "2 cups shredded cabbage", "1 tbsp vegetable oil", "½ tsp garlic powder", "Black pepper"],
    steps: ["Heat the oil in a big pan over medium heat.", "Cook the cabbage about 5 minutes, until soft.", "Push the cabbage to one side; scramble the eggs in the pan.", "Stir in the rice, garlic powder and pepper; cook until hot."],
    tip: "Leave out soy sauce. It has a lot of salt.",
  },
  {
    name: "Chicken, rice and green beans", time: "15 min", method: "Stovetop",
    ingredients: ["1 can chicken (5 oz)", "1 can green beans", "2 cups cooked white rice", "1 tbsp oil or butter", "½ tsp garlic powder", "½ tsp onion powder", "Lemon juice, if you have it"],
    steps: ["Drain the chicken and green beans and rinse both under the tap.", "Heat the oil, add chicken and green beans.", "Add garlic and onion powder; cook 5 minutes.", "Serve over rice with a little lemon."],
    tip: "Rinsing canned food washes off some of the salt.",
  },
  {
    name: "Chicken salad on crackers", time: "10 min", method: "No stove",
    ingredients: ["1 can chicken (5 oz)", "2 tbsp mayonnaise", "1 apple, chopped small", "Unsalted crackers"],
    steps: ["Drain and rinse the chicken; break it up with a fork.", "Mix in the mayonnaise and apple.", "Spoon onto crackers."],
    tip: "No cooking needed. Keeps 2 days in the fridge.",
  },
  {
    name: "Buttered noodles and cabbage", time: "20 min", method: "Stovetop",
    ingredients: ["8 oz egg noodles or pasta", "3 cups chopped cabbage", "1 small onion, sliced", "2 tbsp butter or oil", "Black pepper"],
    steps: ["Boil the noodles without salt; drain.", "Cook the onion and cabbage in butter 10 minutes, until soft.", "Stir in the noodles and pepper."],
    tip: "Pepper, garlic and onion add flavor without salt.",
  },
  {
    name: "Scrambled eggs with peppers", time: "10 min", method: "Stovetop",
    ingredients: ["3 eggs", "½ bell pepper, chopped", "½ onion, chopped", "1 tbsp oil", "Black pepper"],
    steps: ["Cook the pepper and onion in oil 4 minutes.", "Beat the eggs and pour in.", "Stir slowly until set."],
    tip: "Frozen peppers and onions work too. No need to thaw.",
  },
  {
    name: "Lemon garlic chicken with green beans", time: "35 min", method: "Oven",
    ingredients: ["2 boneless, skinless chicken breasts", "2 cups fresh green beans", "2 tbsp olive oil", "1 lemon", "2 cloves garlic (or 1 tsp garlic powder)", "Black pepper"],
    steps: ["Heat oven to 400°F.", "Put chicken and green beans on a pan.", "Add oil, garlic, pepper and half the lemon's juice.", "Bake 25–30 minutes until the chicken is white through.", "Squeeze the rest of the lemon on top."],
    tip: "Buy plain fresh chicken; some packs are “enhanced” with salt water. Check the label.",
  },
  {
    name: "Turkey, pepper and onion skillet", time: "20 min", method: "Stovetop",
    ingredients: ["1 lb lean ground turkey", "1 bell pepper", "1 onion", "1 cup shredded cabbage", "1 tbsp oil", "1 tsp garlic powder", "½ tsp paprika", "Black pepper", "Cooked white rice"],
    steps: ["Brown the turkey about 8 minutes.", "Add pepper, onion and cabbage; cook 6 minutes.", "Stir in seasonings; serve over rice."],
    tip: "Leftovers keep 3 days in the fridge. Good in a tortilla too.",
  },
  {
    name: "Baked fish with cucumber salad", time: "25 min", method: "Oven",
    ingredients: ["2 white fish fillets (cod or tilapia)", "1 tbsp olive oil", "1 lemon", "Black pepper", "1 cucumber", "¼ red onion", "1 tbsp vinegar", "1 tsp sugar (skip if you have diabetes)"],
    steps: ["Heat oven to 400°F.", "Top fish with oil, lemon juice and pepper; bake 12–15 minutes until it flakes.", "Mix cucumber, onion, vinegar and sugar."],
    tip: "Frozen fish fillets work too. Thaw them in the fridge overnight.",
  },
  {
    name: "Chicken and rice soup", time: "30 min", method: "Stovetop", hiddenFor: ["fluid limit"],
    ingredients: ["1 can chicken", "1 carton low-sodium chicken broth", "½ cup white rice", "1 carrot", "1 stalk celery", "Black pepper"],
    steps: ["Boil the broth.", "Add rice, carrot and celery; cook 15 minutes.", "Add rinsed chicken and pepper; heat 5 minutes."],
    tip: "Pick broth that says “low sodium” on the label.",
  },
  {
    name: "Warm cinnamon apples", time: "15 min", method: "Stovetop", hiddenFor: ["diabetes-friendly"],
    ingredients: ["2 apples, sliced thin", "1 tbsp butter", "½ tsp cinnamon", "1 tbsp brown sugar"],
    steps: ["Melt the butter.", "Add apples, cinnamon and sugar.", "Cook about 8 minutes, stirring, until soft."],
    tip: "Canned pears or peaches work too. Drain off the syrup first.",
  },
];

export const recipesFor = (limits = []) => RECIPES.filter((r) => !(r.hiddenFor ?? []).some((l) => limits.includes(l)));
