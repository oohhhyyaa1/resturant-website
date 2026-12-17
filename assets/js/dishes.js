// The single list of dishes. Both pages and the cart read from here.
(() => {
  const photo = id => `https://images.unsplash.com/photo-${id}?w=640&h=480&fit=crop&q=70&auto=format`;
  const local = file => `./assets/images/${file}`;
  // [name, category, price, rating, tags, image, description, signature]
  const rows = [
    ["Grilled Chicken Salad", "starters", 990, 4.8, "", local("food2.png"), "Charred chicken breast over crisp leaves, tomato, cucumber and toasted sesame."],
    ["Olivier Crouton Salad", "starters", 850, 4.6, "veg", local("food1.png"), "Creamy egg and dill salad with green peas, ripe tomato and rye croutons."],
    ["Balsamic Penne Salad", "starters", 890, 4.7, "veg", local("food3.png"), "Penne, sweet corn, peppers and greens under a dark balsamic glaze."],
    ["Black Truffle Risotto", "starters", 1850, 4.7, "veg", photo("1609770424775-39ec362f2d94"), "Arborio rice with black truffle, wild mushrooms and Parmigiano-Reggiano."],
    ["Salmon Tataki", "starters", 2250, 4.2, "seafood", photo("1560717845-968823efbee1"), "Lightly seared salmon with ponzu, avocado mousse and crispy shallots."],
    ["Crispy Samosas", "starters", 450, 4.8, "veg spicy", photo("1601050690597-df0568f70950"), "Hand-folded pastry with spiced potato and peas, served with green chutney."],
    ["Crispy Fried Prawns", "starters", 1390, 4.6, "seafood", photo("1579887829114-282b4fa31072"), "Panko-crusted prawns with a chilli-lime mayo."],
    ["Chicken Biryani", "mains", 1190, 4.9, "spicy", photo("1589302168068-964664d93dc0"), "Saffron basmati layered with masala chicken, fried onion and mint, cooked on dum.", 1],
    ["Chicken Karahi", "mains", 1790, 4.9, "spicy", photo("1694579740719-0e601c5d2437"), "Wok-fired with tomato, green chilli, ginger and cracked black pepper.", 1],
    ["Royal Butter Chicken", "mains", 1650, 5.0, "spicy", photo("1772730064970-a7b2735c93b9"), "Tandoori chicken in tomato gravy with cashew, fenugreek and cream.", 1],
    ["Seekh Kebab", "mains", 1250, 4.8, "spicy", photo("1708782341231-426344114ace"), "Minced beef skewers off the coals with lemon, onion and mint.", 1],
    ["Mixed Grill Platter", "mains", 3450, 4.8, "", photo("1555939594-58d7cb561ad1"), "Kebabs, tikka and grilled vegetables with garlic sauce. Feeds two."],
    ["Chicken Tikka", "mains", 990, 4.7, "spicy", photo("1727280376746-b89107a5b0df"), "Yoghurt and chilli marinated, charred in the tandoor."],
    ["Slow-Braised Beef Stew", "mains", 1590, 4.7, "", photo("1608500218861-01091cdc501e"), "Beef shank cooked for six hours with carrots and whole spices."],
    ["Angus Ribeye Steak", "mains", 2950, 4.6, "", photo("1546964124-0cce460f38ef"), "12oz ribeye with peppercorn jus, asparagus and roasted garlic."],
    ["Whole Grilled Fish", "mains", 2390, 4.7, "seafood", photo("1665401015549-712c0dc5ef85"), "Catch of the day with lemon, herbs and pickled onion."],
    ["Sushi Platter", "mains", 2690, 4.5, "seafood", local("menu3.jpg"), "Maki rolls, salmon sashimi, prawns, pickled ginger and wasabi."],
    ["Margherita Pizza", "mains", 1350, 4.6, "veg", photo("1598023696416-0193a0bcd302"), "Wood-fired base, San Marzano tomato, mozzarella and basil."],
    ["Smoked Beef Burger", "mains", 1150, 4.8, "", local("menu4.jpg"), "Beef patty, smoked strips, chilli jam, pickles and a brioche bun."],
    ["Wild Mushroom Ravioli", "mains", 1450, 4.9, "veg", photo("1628885363743-fbf9c98d4196"), "Handmade pasta with porcini in sage brown butter and truffle oil."],
    ["Garden Fusilli", "mains", 1190, 4.4, "veg", local("menu5.jpg"), "Fusilli with blistered tomatoes, asparagus, peas and basil."],
    ["Mediterranean Bowl", "mains", 1250, 4.3, "", local("menu2.jpg"), "Grilled chicken, red rice, corn, avocado cream and pickled cabbage."],
    ["Dal Tadka", "mains", 690, 4.7, "veg", photo("1626500155537-93690c24099e"), "Yellow lentils finished with sizzling cumin, garlic and chilli."],
    ["Charred Naan", "mains", 150, 4.8, "veg", photo("1640625314547-aee9a7696589"), "Pulled from the tandoor and brushed with butter."],
    ["Gulab Jamun", "desserts", 490, 4.9, "veg", photo("1593701461250-d7b22dfd3a77"), "Warm milk dumplings soaked in cardamom syrup."],
    ["Cinnamon Kheer", "desserts", 450, 4.6, "veg", photo("1665529555367-8a4672d97641"), "Slow-cooked rice pudding with cinnamon and almonds."],
    ["Molten Lava Cake", "desserts", 750, 4.9, "veg", photo("1617305855058-336d24456869"), "Dark chocolate cake with a flowing centre."],
    ["Berry Cheesecake", "desserts", 790, 4.7, "veg", photo("1695088957420-c3b97d1f1138"), "Baked cheesecake with a dark berry compote."],
    ["Rose Lassi", "drinks", 390, 4.8, "veg", photo("1692620609860-be6717812f71"), "Thick chilled yoghurt with rose and pistachio."],
    ["Mint Lemonade", "drinks", 350, 4.7, "veg", photo("1621263764928-df1444c5e859"), "Fresh lemon, muddled mint and crushed ice."],
    ["Kulhar Chai", "drinks", 220, 4.9, "veg", photo("1761483281417-778013dc0177"), "Strong milk tea poured into clay cups."],
    ["Iced Coffee", "drinks", 490, 4.5, "veg", photo("1461023058943-07fcbe16d735"), "Double espresso over ice with cold milk."],
    ["Fresh Lemonade", "drinks", 320, 4.6, "veg", photo("1523677011781-c91d1bbe2f9e"), "Sweet, sharp and pressed to order."]
  ];
  window.DISHES = rows.map(([name, category, price, rating, tags, image, text, signature]) => ({
    id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name, category, price, rating, tags: tags ? tags.split(" ") : [], image, text, signature: !!signature
  }));
})();
