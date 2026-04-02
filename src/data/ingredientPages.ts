export interface IngredientPageData {
  slug: string;
  code: string;
  name: { ar: string; fr: string; en: string };
  status: "halal" | "haram" | "suspicious";
  origin: { ar: string; fr: string; en: string };
  description: { ar: string; fr: string; en: string };
  details: { ar: string; fr: string; en: string };
  usedIn: { ar: string[]; fr: string[]; en: string[] };
  alternatives: { ar: string[]; fr: string[]; en: string[] };
}

export const ingredientPages: IngredientPageData[] = [
  {
    slug: "هل-e471-حلال",
    code: "E471",
    name: { ar: "أحادي وثنائي الجليسريد", fr: "Mono et diglycérides", en: "Mono & Diglycerides" },
    status: "suspicious",
    origin: { ar: "قد يكون نباتي أو حيواني", fr: "Peut être végétal ou animal", en: "May be plant or animal-based" },
    description: {
      ar: "E471 هو مستحلب يُستخدم في الصناعات الغذائية. يمكن أن يكون من مصدر نباتي (زيت النخيل أو فول الصويا) أو حيواني (شحم الخنزير أو البقر). المشكلة أن الملصقات لا تحدد المصدر غالباً.",
      fr: "E471 est un émulsifiant utilisé dans l'industrie alimentaire. Il peut être d'origine végétale (huile de palme ou soja) ou animale (graisse de porc ou bœuf). Le problème est que les étiquettes ne précisent pas souvent la source.",
      en: "E471 is an emulsifier used in the food industry. It can be from plant sources (palm oil or soy) or animal sources (pork or beef fat). The issue is that labels often don't specify the source."
    },
    details: {
      ar: "يُستخدم E471 كمستحلب لتحسين قوام الأطعمة ومنع انفصال المكونات. عندما يكون من مصدر حيواني، وخاصة الخنزير، يُعتبر حراماً. لذلك يُصنف عادةً كمشبوه حتى يتم التحقق من مصدره.",
      fr: "E471 est utilisé comme émulsifiant pour améliorer la texture des aliments. Quand il est d'origine animale, surtout porcine, il est considéré haram. Il est donc classé suspect jusqu'à vérification de sa source.",
      en: "E471 is used as an emulsifier to improve food texture. When from animal sources, especially pork, it's considered haram. It's typically classified as suspicious until the source is verified."
    },
    usedIn: {
      ar: ["الخبز والمعجنات", "الشوكولاتة", "المارغرين", "الآيس كريم", "الحلويات"],
      fr: ["Pain et pâtisseries", "Chocolat", "Margarine", "Glaces", "Confiseries"],
      en: ["Bread and pastries", "Chocolate", "Margarine", "Ice cream", "Confectionery"]
    },
    alternatives: {
      ar: ["ليسيثين الصويا (E322 نباتي)", "صمغ الزانثان", "بكتين (E440)"],
      fr: ["Lécithine de soja (E322 végétal)", "Gomme xanthane", "Pectine (E440)"],
      en: ["Soy lecithin (E322 plant)", "Xanthan gum", "Pectin (E440)"]
    }
  },
  {
    slug: "هل-الجيلاتين-حلال",
    code: "E441",
    name: { ar: "الجيلاتين", fr: "Gélatine", en: "Gelatin" },
    status: "haram",
    origin: { ar: "حيواني (غالباً خنزير أو بقر)", fr: "Animal (souvent porc ou bœuf)", en: "Animal (often pork or beef)" },
    description: {
      ar: "الجيلاتين مادة بروتينية تُستخرج من جلود وعظام الحيوانات. أغلب الجيلاتين التجاري مصدره الخنزير، مما يجعله حراماً. يوجد جيلاتين حلال من البقر المذبوح حلالاً أو من الأسماك.",
      fr: "La gélatine est une protéine extraite de la peau et des os d'animaux. La plupart de la gélatine commerciale provient du porc, la rendant haram. Il existe de la gélatine halal de bœuf abattu halal ou de poisson.",
      en: "Gelatin is a protein extracted from animal skins and bones. Most commercial gelatin comes from pork, making it haram. Halal gelatin from halal-slaughtered beef or fish exists."
    },
    details: {
      ar: "يُستخدم الجيلاتين على نطاق واسع في الصناعات الغذائية والدوائية. للتأكد من حلاله، ابحث عن علامة 'جيلاتين حلال' أو 'جيلاتين بقري' أو 'جيلاتين السمك' على العبوة.",
      fr: "La gélatine est largement utilisée dans les industries alimentaire et pharmaceutique. Pour vérifier son statut halal, cherchez 'gélatine halal', 'gélatine bovine' ou 'gélatine de poisson' sur l'emballage.",
      en: "Gelatin is widely used in food and pharmaceutical industries. To verify its halal status, look for 'halal gelatin', 'bovine gelatin', or 'fish gelatin' on the packaging."
    },
    usedIn: {
      ar: ["الحلوى الجيلاتينية (Haribo)", "الزبادي", "الكبسولات الدوائية", "الحلويات", "الجيلي"],
      fr: ["Bonbons gélifiés (Haribo)", "Yaourts", "Capsules médicales", "Desserts", "Gelée"],
      en: ["Gummy candies (Haribo)", "Yogurt", "Medical capsules", "Desserts", "Jelly"]
    },
    alternatives: {
      ar: ["أجار أجار (نباتي)", "بكتين (E440)", "كاراجينان (E407)", "جيلاتين السمك"],
      fr: ["Agar-agar (végétal)", "Pectine (E440)", "Carraghénane (E407)", "Gélatine de poisson"],
      en: ["Agar-agar (plant)", "Pectin (E440)", "Carrageenan (E407)", "Fish gelatin"]
    }
  },
  {
    slug: "هل-e120-حلال",
    code: "E120",
    name: { ar: "كارمين (القرمز)", fr: "Carmin (Cochenille)", en: "Carmine (Cochineal)" },
    status: "haram",
    origin: { ar: "حشري (حشرة القرمز)", fr: "Insecte (cochenille)", en: "Insect (cochineal)" },
    description: {
      ar: "E120 هو صبغة حمراء طبيعية تُستخرج من حشرة القرمز. يُستخدم كملون غذائي في العديد من المنتجات. يُعتبر حراماً لأنه مشتق من الحشرات.",
      fr: "E120 est un colorant rouge naturel extrait de l'insecte cochenille. Il est utilisé comme colorant alimentaire dans de nombreux produits. Il est considéré haram car dérivé d'insectes.",
      en: "E120 is a natural red dye extracted from cochineal insects. It's used as a food colorant in many products. It's considered haram as it's derived from insects."
    },
    details: {
      ar: "يحتاج إنتاج كيلوغرام واحد من الكارمين إلى حوالي 70,000 حشرة قرمز. يوجد في مستحضرات التجميل والمشروبات والحلويات. البديل الحلال هو البيتا كاروتين أو الأنثوسيانين.",
      fr: "La production d'un kilogramme de carmin nécessite environ 70 000 insectes cochenilles. On le trouve dans les cosmétiques, boissons et confiseries. L'alternative halal est le bêta-carotène ou les anthocyanines.",
      en: "Producing one kilogram of carmine requires about 70,000 cochineal insects. Found in cosmetics, drinks, and sweets. Halal alternatives include beta-carotene or anthocyanins."
    },
    usedIn: {
      ar: ["مستحضرات التجميل", "المشروبات الحمراء", "الحلويات", "الزبادي بالفراولة", "أحمر الشفاه"],
      fr: ["Cosmétiques", "Boissons rouges", "Confiseries", "Yaourt à la fraise", "Rouge à lèvres"],
      en: ["Cosmetics", "Red drinks", "Sweets", "Strawberry yogurt", "Lipstick"]
    },
    alternatives: {
      ar: ["بيتا كاروتين (E160a)", "أنثوسيانين (E163)", "بنجر أحمر (E162)"],
      fr: ["Bêta-carotène (E160a)", "Anthocyanines (E163)", "Rouge de betterave (E162)"],
      en: ["Beta-carotene (E160a)", "Anthocyanins (E163)", "Beetroot red (E162)"]
    }
  },
  {
    slug: "هل-e322-حلال",
    code: "E322",
    name: { ar: "ليسيثين", fr: "Lécithine", en: "Lecithin" },
    status: "suspicious",
    origin: { ar: "نباتي أو حيواني", fr: "Végétal ou animal", en: "Plant or animal-based" },
    description: {
      ar: "E322 (ليسيثين) مستحلب شائع جداً. غالباً يكون من فول الصويا (حلال) لكن قد يكون من البيض أو مصادر حيوانية أخرى. ليسيثين الصويا هو الأكثر شيوعاً وهو حلال.",
      fr: "E322 (lécithine) est un émulsifiant très courant. Généralement issu du soja (halal) mais peut provenir d'œufs ou d'autres sources animales. La lécithine de soja est la plus courante et est halal.",
      en: "E322 (lecithin) is a very common emulsifier. Usually from soy (halal) but may come from eggs or other animal sources. Soy lecithin is most common and is halal."
    },
    details: {
      ar: "إذا كان مكتوب على العبوة 'ليسيثين الصويا' أو 'ليسيثين عباد الشمس' فهو حلال. إذا كتب فقط 'ليسيثين' أو 'E322' بدون تحديد المصدر، يُعتبر مشبوهاً.",
      fr: "Si l'emballage indique 'lécithine de soja' ou 'lécithine de tournesol', c'est halal. Si seul 'lécithine' ou 'E322' est mentionné sans source, c'est suspect.",
      en: "If the package says 'soy lecithin' or 'sunflower lecithin', it's halal. If only 'lecithin' or 'E322' without specifying source, it's suspicious."
    },
    usedIn: {
      ar: ["الشوكولاتة", "المخبوزات", "الصلصات", "الحليب المجفف", "المارغرين"],
      fr: ["Chocolat", "Boulangerie", "Sauces", "Lait en poudre", "Margarine"],
      en: ["Chocolate", "Baked goods", "Sauces", "Powdered milk", "Margarine"]
    },
    alternatives: {
      ar: ["ليسيثين الصويا (محدد المصدر)", "ليسيثين عباد الشمس"],
      fr: ["Lécithine de soja (source spécifiée)", "Lécithine de tournesol"],
      en: ["Soy lecithin (source specified)", "Sunflower lecithin"]
    }
  },
  {
    slug: "هل-e100-حلال",
    code: "E100",
    name: { ar: "كركمين", fr: "Curcumine", en: "Curcumin" },
    status: "halal",
    origin: { ar: "نباتي (الكركم)", fr: "Végétal (curcuma)", en: "Plant-based (turmeric)" },
    description: {
      ar: "E100 (كركمين) هو صبغة صفراء طبيعية تُستخرج من نبات الكركم. يُعتبر حلالاً 100% لأنه من مصدر نباتي بالكامل. يُستخدم كملون ونكهة طبيعية.",
      fr: "E100 (curcumine) est un colorant jaune naturel extrait du curcuma. Il est 100% halal car entièrement d'origine végétale. Utilisé comme colorant et arôme naturel.",
      en: "E100 (curcumin) is a natural yellow dye extracted from turmeric. It's 100% halal as it's entirely plant-based. Used as a natural colorant and flavor."
    },
    details: {
      ar: "الكركمين له فوائد صحية عديدة منها مضاد للالتهابات ومضاد للأكسدة. يُستخدم في المنتجات الغذائية والمكملات الغذائية. آمن تماماً ولا يوجد أي قلق شرعي حوله.",
      fr: "La curcumine a de nombreux bienfaits pour la santé, notamment anti-inflammatoire et antioxydant. Utilisée dans les produits alimentaires et les compléments. Totalement sûre sans aucune préoccupation religieuse.",
      en: "Curcumin has many health benefits including anti-inflammatory and antioxidant properties. Used in food products and supplements. Completely safe with no religious concerns."
    },
    usedIn: {
      ar: ["الخردل", "الجبن", "الحلويات", "المشروبات", "التوابل"],
      fr: ["Moutarde", "Fromage", "Confiseries", "Boissons", "Épices"],
      en: ["Mustard", "Cheese", "Sweets", "Beverages", "Spices"]
    },
    alternatives: { ar: [], fr: [], en: [] }
  },
  {
    slug: "هل-e330-حلال",
    code: "E330",
    name: { ar: "حمض الستريك", fr: "Acide citrique", en: "Citric Acid" },
    status: "halal",
    origin: { ar: "نباتي / صناعي", fr: "Végétal / synthétique", en: "Plant / synthetic" },
    description: {
      ar: "E330 (حمض الستريك) حمض طبيعي موجود في الحمضيات. يُنتج صناعياً عبر تخمير السكر. يُعتبر حلالاً لأنه لا يحتوي على أي مكونات حيوانية.",
      fr: "E330 (acide citrique) est un acide naturel présent dans les agrumes. Produit industriellement par fermentation du sucre. Considéré halal car ne contient aucun ingrédient animal.",
      en: "E330 (citric acid) is a natural acid found in citrus fruits. Industrially produced by sugar fermentation. Considered halal as it contains no animal ingredients."
    },
    details: {
      ar: "حمض الستريك من أكثر المضافات الغذائية استخداماً في العالم. يعمل كمنظم حموضة ومادة حافظة ومُحسن للنكهة. آمن تماماً وحلال بلا شك.",
      fr: "L'acide citrique est l'un des additifs alimentaires les plus utilisés au monde. Il agit comme régulateur d'acidité, conservateur et exhausteur de goût. Totalement sûr et halal sans aucun doute.",
      en: "Citric acid is one of the most widely used food additives in the world. It acts as an acidity regulator, preservative, and flavor enhancer. Completely safe and halal without doubt."
    },
    usedIn: {
      ar: ["المشروبات الغازية", "العصائر", "الحلويات", "المعلبات", "منتجات التنظيف"],
      fr: ["Boissons gazeuses", "Jus de fruits", "Confiseries", "Conserves", "Produits de nettoyage"],
      en: ["Soft drinks", "Juices", "Sweets", "Canned goods", "Cleaning products"]
    },
    alternatives: { ar: [], fr: [], en: [] }
  }
];
