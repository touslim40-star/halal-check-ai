import { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import {
  Search, Apple, Carrot, CupSoda, Wheat, Milk, Fish, Beef, Cookie,
  ShieldCheck, AlertTriangle, CircleHelp, ArrowLeft, Leaf, Filter,
} from "lucide-react";
import AppHeader from "@/components/AppHeader";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/contexts/LanguageContext";

type Status = "usually" | "check" | "avoid";
type Category = "all" | "fruit" | "vegetable" | "drink" | "grain" | "dairy" | "meat" | "seafood" | "snack";
type Item = { id: string; category: Exclude<Category,"all">; status: Status; ar: string; fr: string; en: string; note: {ar:string;fr:string;en:string}; aliases: string[] };

const ITEMS: Item[] = [
  // Fruit
  {id:"apple",category:"fruit",status:"usually",ar:"التفاح",fr:"Pomme",en:"Apple",aliases:["تفاح","apples"],note:{ar:"فاكهة طبيعية؛ انتبه فقط للطلاء أو الإضافات عند شراء المنتج المصنّع.",fr:"Fruit naturel ; vérifiez les enrobages et additifs des produits transformés.",en:"A natural fruit; check coatings and additives in processed products."}},
  {id:"banana",category:"fruit",status:"usually",ar:"الموز",fr:"Banane",en:"Banana",aliases:["banane"],note:{ar:"حلال بطبيعته عادةً، ما لم تُضف إليه مكونات أخرى.",fr:"Généralement permis à l’état naturel, sauf ajout d’autres ingrédients.",en:"Generally permissible in its natural state unless other ingredients are added."}},
  {id:"orange",category:"fruit",status:"usually",ar:"البرتقال",fr:"Orange",en:"Orange",aliases:["برتقال"],note:{ar:"فاكهة طبيعية؛ العصير الجاهز قد يحتوي إضافات تحتاج مراجعة.",fr:"Fruit naturel ; les jus industriels peuvent contenir des additifs à vérifier.",en:"A natural fruit; packaged juice may contain additives to review."}},
  {id:"grape",category:"fruit",status:"usually",ar:"العنب",fr:"Raisin",en:"Grapes",aliases:["عنب"],note:{ar:"العنب الطازج مباح عادةً؛ لا تخلط بينه وبين المشروبات الكحولية المصنوعة منه.",fr:"Le raisin frais est généralement permis ; ne le confondez pas avec les boissons alcoolisées.",en:"Fresh grapes are generally permissible; distinguish them from alcoholic drinks made from grapes."}},
  {id:"dates",category:"fruit",status:"usually",ar:"التمر",fr:"Dattes",en:"Dates",aliases:["تمر","dates"],note:{ar:"تمر طبيعي دون إضافات؛ راجع الحشوات أو الطلاء في الأنواع المحشوة.",fr:"Dattes nature sans ajout ; vérifiez les fourrages et enrobages.",en:"Plain dates without additives; check fillings and coatings."}},
  {id:"strawberry",category:"fruit",status:"usually",ar:"الفراولة",fr:"Fraise",en:"Strawberries",aliases:["فراولة"],note:{ar:"فاكهة طبيعية؛ المنتجات المنكهة أو المغطاة بالشوكولاتة تحتاج فحصاً.",fr:"Fruit naturel ; les produits aromatisés ou enrobés nécessitent une vérification.",en:"A natural fruit; flavored or chocolate-coated products need checking."}},
  {id:"watermelon",category:"fruit",status:"usually",ar:"الدلاع / البطيخ",fr:"Pastèque",en:"Watermelon",aliases:["دلاع","بطيخ"],note:{ar:"فاكهة طبيعية دون إضافات.",fr:"Fruit naturel sans ajout.",en:"A natural fruit with no added ingredients."}},
  {id:"pear",category:"fruit",status:"usually",ar:"الإجاص",fr:"Poire",en:"Pear",aliases:["كمثرى"],note:{ar:"فاكهة طبيعية؛ راجع الإضافات في المعلبات.",fr:"Fruit naturel ; vérifiez les ingrédients des conserves.",en:"A natural fruit; check canned versions for added ingredients."}},
  {id:"peach",category:"fruit",status:"usually",ar:"الخوخ",fr:"Pêche",en:"Peach",aliases:["خوخ"],note:{ar:"طبيعي عادةً؛ المعلبات والشراب المحلّى قد تحتوي إضافات.",fr:"Naturel généralement ; les conserves au sirop peuvent contenir des additifs.",en:"Usually natural; canned fruit in syrup may contain additives."}},
  {id:"fig",category:"fruit",status:"usually",ar:"التين",fr:"Figue",en:"Figs",aliases:["تين"],note:{ar:"فاكهة طبيعية؛ راجع أي حشوة أو تغليف.",fr:"Fruit naturel ; vérifiez tout fourrage ou enrobage.",en:"A natural fruit; check any filling or coating."}},
  {id:"pomegranate",category:"fruit",status:"usually",ar:"الرمان",fr:"Grenade",en:"Pomegranate",aliases:["رمان"],note:{ar:"فاكهة طبيعية؛ العصائر المركبة تحتاج مراجعة الملصق.",fr:"Fruit naturel ; les boissons mélangées nécessitent une lecture de l’étiquette.",en:"A natural fruit; blended drinks require label review."}},
  {id:"melon",category:"fruit",status:"usually",ar:"الشمام",fr:"Melon",en:"Melon",aliases:["شمام"],note:{ar:"فاكهة طبيعية دون إضافات.",fr:"Fruit naturel sans ajout.",en:"A natural fruit with no added ingredients."}},
  // Vegetables
  {id:"tomato",category:"vegetable",status:"usually",ar:"الطماطم",fr:"Tomate",en:"Tomato",aliases:["طماطم"],note:{ar:"خضار طبيعية؛ الصلصات الجاهزة قد تحتوي منكهات أو إضافات.",fr:"Légume naturel ; les sauces préparées peuvent contenir des arômes et additifs.",en:"A natural vegetable; prepared sauces may contain flavorings and additives."}},
  {id:"potato",category:"vegetable",status:"usually",ar:"البطاطا",fr:"Pomme de terre",en:"Potato",aliases:["بطاطا"],note:{ar:"البطاطا الطازجة مباحة عادةً؛ رقائق البطاطا المنكهة تحتاج مراجعة.",fr:"La pomme de terre nature est généralement permise ; vérifiez les chips aromatisées.",en:"Plain potatoes are generally permissible; check flavored crisps."}},
  {id:"carrot",category:"vegetable",status:"usually",ar:"الجزر",fr:"Carotte",en:"Carrot",aliases:["جزر"],note:{ar:"خضار طبيعية دون إضافات.",fr:"Légume naturel sans ajout.",en:"A natural vegetable with no added ingredients."}},
  {id:"onion",category:"vegetable",status:"usually",ar:"البصل",fr:"Oignon",en:"Onion",aliases:["بصل"],note:{ar:"خضار طبيعية؛ خلطات التوابل الجاهزة قد تحتوي مكونات أخرى.",fr:"Légume naturel ; vérifiez les mélanges d’épices préparés.",en:"A natural vegetable; check prepared seasoning mixes."}},
  {id:"garlic",category:"vegetable",status:"usually",ar:"الثوم",fr:"Ail",en:"Garlic",aliases:["ثوم"],note:{ar:"طبيعي عادةً؛ راجع الصلصات الجاهزة المحتوية عليه.",fr:"Naturel généralement ; vérifiez les sauces préparées.",en:"Generally natural; check prepared sauces containing it."}},
  {id:"cucumber",category:"vegetable",status:"usually",ar:"الخيار",fr:"Concombre",en:"Cucumber",aliases:["خيار"],note:{ar:"خضار طبيعية دون إضافات.",fr:"Légume naturel sans ajout.",en:"A natural vegetable with no added ingredients."}},
  {id:"lettuce",category:"vegetable",status:"usually",ar:"الخس",fr:"Laitue",en:"Lettuce",aliases:["خس"],note:{ar:"خضار طبيعية؛ راجع الصلصات المصاحبة للسلطة.",fr:"Légume naturel ; vérifiez les sauces d’accompagnement.",en:"A natural vegetable; check salad dressings served with it."}},
  {id:"pepper",category:"vegetable",status:"usually",ar:"الفلفل",fr:"Poivron",en:"Pepper",aliases:["فلفل"],note:{ar:"الفلفل الطازج مباح عادةً؛ التتبيلات والصلصات تحتاج مراجعة.",fr:"Le poivron frais est généralement permis ; vérifiez marinades et sauces.",en:"Fresh peppers are generally permissible; check marinades and sauces."}},
  {id:"zucchini",category:"vegetable",status:"usually",ar:"الكوسة",fr:"Courgette",en:"Zucchini",aliases:["كوسة"],note:{ar:"خضار طبيعية دون إضافات.",fr:"Légume naturel sans ajout.",en:"A natural vegetable with no added ingredients."}},
  {id:"eggplant",category:"vegetable",status:"usually",ar:"الباذنجان",fr:"Aubergine",en:"Eggplant",aliases:["باذنجان"],note:{ar:"طبيعي عادةً؛ راجع مكونات الحشوات والصلصات.",fr:"Naturel généralement ; vérifiez les farces et sauces.",en:"Generally natural; check fillings and sauces."}},
  {id:"peas",category:"vegetable",status:"usually",ar:"الجلبانة / البازلاء",fr:"Petits pois",en:"Peas",aliases:["جلبانة","بازلاء"],note:{ar:"البازلاء طبيعية؛ المعلبة قد تحتوي منكهات أو إضافات.",fr:"Les petits pois sont naturels ; les conserves peuvent contenir des additifs.",en:"Peas are natural; canned versions may contain additives."}},
  {id:"mushroom",category:"vegetable",status:"usually",ar:"الفطر",fr:"Champignon",en:"Mushrooms",aliases:["فطر","شمبنيون"],note:{ar:"الفطر الغذائي الطبيعي مباح عادةً؛ افحص الصلصات الجاهزة.",fr:"Les champignons comestibles nature sont généralement permis ; vérifiez les sauces.",en:"Plain edible mushrooms are generally permissible; check prepared sauces."}},
  // Drinks
  {id:"water",category:"drink",status:"usually",ar:"الماء",fr:"Eau",en:"Water",aliases:["ماء"],note:{ar:"ماء صالح للشرب دون إضافات محرّمة.",fr:"Eau potable sans ajout interdit.",en:"Drinking water without prohibited additives."}},
  {id:"milk",category:"drink",status:"usually",ar:"الحليب الطبيعي",fr:"Lait nature",en:"Plain milk",aliases:["حليب","lait"],note:{ar:"الحليب الطبيعي عادةً مباح؛ الحليب المنكّه قد يحتوي منكهات أو جيلاتين.",fr:"Le lait nature est généralement permis ; vérifiez les versions aromatisées.",en:"Plain milk is generally permissible; check flavored versions for additives."}},
  {id:"tea",category:"drink",status:"usually",ar:"الشاي",fr:"Thé",en:"Tea",aliases:["شاي"],note:{ar:"الشاي العادي دون إضافات محرّمة؛ الخلطات المنكهة تحتاج مراجعة.",fr:"Thé simple sans ingrédient interdit ; vérifiez les mélanges aromatisés.",en:"Plain tea without prohibited ingredients; check flavored blends."}},
  {id:"coffee",category:"drink",status:"usually",ar:"القهوة",fr:"Café",en:"Coffee",aliases:["قهوة"],note:{ar:"القهوة العادية مباحة عادةً؛ مشروبات القهوة الجاهزة قد تحتوي منكهات أو إضافات.",fr:"Le café simple est généralement permis ; vérifiez les boissons préparées.",en:"Plain coffee is generally permissible; check ready-made coffee drinks."}},
  {id:"orange-juice",category:"drink",status:"usually",ar:"عصير البرتقال الطبيعي",fr:"Jus d’orange pur",en:"Pure orange juice",aliases:["عصير برتقال"],note:{ar:"العصير الطبيعي دون تخمير أو إضافات محرّمة؛ راجع الملصق للعصائر المركبة.",fr:"Jus naturel sans fermentation ni additif interdit ; lisez l’étiquette.",en:"Natural juice without fermentation or prohibited additives; check mixed juices."}},
  {id:"soda",category:"drink",status:"check",ar:"المشروبات الغازية المنكّهة",fr:"Sodas aromatisés",en:"Flavored soft drinks",aliases:["غازي","مشروب غازي","soda","sodas"],note:{ar:"لا يُحكم عليها كلها بحكم واحد؛ راجع النكهات والمستخلصات ومصدرها وشهادة المنتج.",fr:"Leur statut dépend des arômes, extraits et de la certification du produit.",en:"They cannot all receive one ruling; check flavorings, extracts, and product certification."}},
  {id:"coca-cola",category:"drink",status:"check",ar:"كوكاكولا (Coca-Cola)",fr:"Coca-Cola",en:"Coca-Cola",aliases:["كوكا كولا","كوكولا","coke","coca cola","coca-cola"],note:{ar:"تختلف التركيبات والملصقات حسب البلد والإصدار؛ افحص العبوة المحلية والمواد المضافة وشهادة المنتج. لا يكفي الاسم التجاري لتأكيد حالة كل منتج.",fr:"La recette et l’étiquette peuvent varier selon le pays et la version ; vérifiez l’emballage local et les additifs.",en:"Formulas and labels can vary by country and version; check the local package, additives, and certification."}},
  {id:"pepsi",category:"drink",status:"check",ar:"بيبسي (Pepsi)",fr:"Pepsi",en:"Pepsi",aliases:["بيبسي","pepsi cola","pepsi-cola"],note:{ar:"افحص الإصدار والملصق المحلي؛ لا يكفي اسم العلامة لتأكيد حالة كل منتج.",fr:"Vérifiez la version et l’étiquette locale ; la marque seule ne confirme pas chaque produit.",en:"Check the exact version and local label; the brand name alone does not verify every product."}},
  {id:"sprite",category:"drink",status:"check",ar:"سبرايت (Sprite)",fr:"Sprite",en:"Sprite",aliases:["سبرايت"],note:{ar:"تحقق من تركيبة البلد والإصدار والمكونات المضافة على العبوة.",fr:"Vérifiez la formule locale, la version et les ingrédients sur l’emballage.",en:"Check the local formula, version, and ingredients printed on the package."}},
  {id:"fanta",category:"drink",status:"check",ar:"فانتا (Fanta)",fr:"Fanta",en:"Fanta",aliases:["فانتا"],note:{ar:"توجد نكهات وإصدارات مختلفة؛ افحص الملونات والمنكهات والمكونات الفعلية.",fr:"Les parfums et versions diffèrent ; vérifiez colorants, arômes et ingrédients.",en:"Flavors and versions differ; check colors, flavorings, and the actual ingredient list."}},
  {id:"hamoud",category:"drink",status:"check",ar:"حمود بوعلام (مشروبات حمود)",fr:"Hamoud Boualem",en:"Hamoud Boualem drinks",aliases:["حمود بوعلام","حمود","hamoud boualem","hamoud"],note:{ar:"تختلف الأنواع والنكهات؛ افحص ملصق المشروب المحدد ومكوناته وشهادة المنتج عند الحاجة.",fr:"Les recettes varient selon la boisson ; vérifiez l’étiquette et les ingrédients du produit précis.",en:"Recipes vary by drink; check the label and ingredients for the exact product."}},
  {id:"selecto",category:"drink",status:"check",ar:"سيليكتو (Selecto)",fr:"Selecto",en:"Selecto",aliases:["سيليكتو","selecto hamoud"],note:{ar:"افحص العبوة المحلية والإضافات الخاصة بالإصدار؛ هذا الدليل لا يمنح شهادة للعلامة.",fr:"Vérifiez l’emballage local et les additifs de la version ; ce guide ne certifie pas la marque.",en:"Check the local package and version-specific additives; this guide does not certify the brand."}},
  {id:"energy",category:"drink",status:"check",ar:"مشروبات الطاقة",fr:"Boissons énergisantes",en:"Energy drinks",aliases:["طاقة"],note:{ar:"افحص النكهات والمستخلصات ومصدر المكونات؛ هذا الدليل لا يقيّم السلامة الصحية أو ملاءمة العمر.",fr:"Vérifiez arômes et extraits ; ce guide n’évalue pas la sécurité ni l’âge approprié.",en:"Check flavorings and extracts; this guide does not assess health safety or age suitability."}},
  {id:"kombucha",category:"drink",status:"check",ar:"الكومبوتشا والمشروبات المخمّرة",fr:"Kombucha et boissons fermentées",en:"Kombucha and fermented drinks",aliases:["كومبوتشا"],note:{ar:"قد ينتج عن التخمير كحول؛ يلزم التحقق من النسبة وطبيعة المنتج ومعيار الجهة الشرعية.",fr:"La fermentation peut produire de l’alcool ; vérifiez la teneur et le référentiel halal.",en:"Fermentation may produce alcohol; verify the amount and the relevant halal standard."}},
  {id:"alcohol",category:"drink",status:"avoid",ar:"المشروبات المُسكِرة والكحولية",fr:"Boissons enivrantes et alcoolisées",en:"Intoxicating alcoholic drinks",aliases:["خمر","نبيذ كحولي","بيرة كحولية"],note:{ar:"المشروبات المسكرة محرّمة في الإسلام؛ لا تخلط بينها وبين العصير غير المخمّر.",fr:"Les boissons enivrantes sont interdites en islam ; ne les confondez pas avec les jus non fermentés.",en:"Intoxicating drinks are prohibited in Islam; distinguish them from unfermented juice."}},
  // Grains and staples
  {id:"rice",category:"grain",status:"usually",ar:"الأرز",fr:"Riz",en:"Rice",aliases:["رز"],note:{ar:"الأرز الطبيعي مباح عادةً؛ خلطات الأرز الجاهزة تحتاج مراجعة.",fr:"Le riz nature est généralement permis ; vérifiez les mélanges préparés.",en:"Plain rice is generally permissible; check prepared rice mixes."}},
  {id:"wheat",category:"grain",status:"usually",ar:"القمح والفرينة",fr:"Blé et farine",en:"Wheat and flour",aliases:["قمح","فرينة","دقيق"],note:{ar:"الحبوب والدقيق الطبيعيان مباحان عادةً؛ افحص الإضافات في المنتجات المصنعة.",fr:"Les céréales et farines nature sont généralement permises ; vérifiez les produits transformés.",en:"Plain grains and flour are generally permissible; check processed products."}},
  {id:"pasta",category:"grain",status:"usually",ar:"المعكرونة العادية",fr:"Pâtes nature",en:"Plain pasta",aliases:["مقرونة","عجائن"],note:{ar:"المعكرونة البسيطة غالباً لا تحتاج إلا مكونات نباتية؛ افحص البيض والمنكهات في الأنواع الخاصة.",fr:"Les pâtes simples sont généralement basiques ; vérifiez les versions spéciales.",en:"Plain pasta is generally simple; check egg and flavorings in specialty varieties."}},
  {id:"bread",category:"grain",status:"check",ar:"الخبز التجاري",fr:"Pain industriel",en:"Commercial bread",aliases:["خبز"],note:{ar:"افحص المحسّنات والدهون والمستحلبات مثل E471 ومصدرها.",fr:"Vérifiez les améliorants, graisses et émulsifiants comme E471.",en:"Check improvers, fats, and emulsifiers such as E471 and their sources."}},
  {id:"oats",category:"grain",status:"usually",ar:"الشوفان",fr:"Avoine",en:"Oats",aliases:["شوفان"],note:{ar:"الشوفان الطبيعي مباح عادةً؛ أكياس النكهات قد تحتوي إضافات.",fr:"L’avoine nature est généralement permise ; vérifiez les sachets aromatisés.",en:"Plain oats are generally permissible; check flavored sachets."}},
  {id:"couscous",category:"grain",status:"usually",ar:"الكسكس",fr:"Couscous",en:"Couscous",aliases:["كسكس"],note:{ar:"الكسكس المصنوع من السميد والماء غالباً بسيط؛ راجع الإضافات والمرق المصاحب.",fr:"Le couscous de semoule et d’eau est généralement simple ; vérifiez les sauces.",en:"Couscous made from semolina and water is generally simple; check accompanying sauces."}},
  // Dairy
  {id:"yogurt",category:"dairy",status:"check",ar:"الياغورت المنكّه",fr:"Yaourt aromatisé",en:"Flavored yogurt",aliases:["ياغورت","زبادي"],note:{ar:"افحص الجيلاتين والمنكهات والملونات ومصدرها؛ الزبادي الطبيعي أبسط عادةً.",fr:"Vérifiez gélatine, arômes et colorants ; le yaourt nature est généralement plus simple.",en:"Check gelatin, flavorings, and colors; plain yogurt is usually simpler."}},
  {id:"cheese",category:"dairy",status:"check",ar:"الجبن",fr:"Fromage",en:"Cheese",aliases:["جبن"],note:{ar:"تحقق من المنفحة/الإنزيمات ومصدرها؛ توجد أنواع نباتية وميكروبية وحيوانية.",fr:"Vérifiez la présure et les enzymes : elles peuvent être végétales, microbiennes ou animales.",en:"Check rennet and enzymes; they may be plant, microbial, or animal-derived."}},
  {id:"butter",category:"dairy",status:"usually",ar:"الزبدة الطبيعية",fr:"Beurre nature",en:"Plain butter",aliases:["زبدة"],note:{ar:"الزبدة الطبيعية من الحليب عادةً مباحة؛ افحص خلطات الدهن والنكهات.",fr:"Le beurre laitier nature est généralement permis ; vérifiez les mélanges et arômes.",en:"Plain dairy butter is generally permissible; check blended fats and flavorings."}},
  {id:"icecream",category:"dairy",status:"check",ar:"المثلجات والآيس كريم",fr:"Glaces",en:"Ice cream",aliases:["ايس كريم","مثلجات"],note:{ar:"افحص الجيلاتين والمستحلبات والمنكهات ومصدرها، خاصة في المنتجات المركبة.",fr:"Vérifiez gélatine, émulsifiants et arômes, surtout dans les produits composés.",en:"Check gelatin, emulsifiers, and flavorings, especially in composite products."}},
  {id:"milk-powder",category:"dairy",status:"check",ar:"مسحوق الحليب ومبيض القهوة",fr:"Lait en poudre et crémier",en:"Milk powder and coffee creamer",aliases:["حليب بودرة","مبيض"],note:{ar:"افحص المستحلبات والدهون والنكهات ومصدرها في الخلطات.",fr:"Vérifiez émulsifiants, graisses et arômes dans les mélanges.",en:"Check emulsifiers, fats, and flavorings in blends."}},
  // Meat and eggs
  {id:"chicken",category:"meat",status:"check",ar:"الدجاج",fr:"Poulet",en:"Chicken",aliases:["دجاج"],note:{ar:"نوع الحيوان وحده لا يكفي؛ تحقق من الذبح الشرعي والتلوث والإضافات.",fr:"L’espèce seule ne suffit pas ; vérifiez l’abattage, la contamination et les additifs.",en:"The animal species alone is not enough; verify slaughter, cross-contamination, and additives."}},
  {id:"beef",category:"meat",status:"check",ar:"لحم البقر",fr:"Bœuf",en:"Beef",aliases:["لحم بقري"],note:{ar:"تحقق من طريقة الذبح والمصدر وشهادة موثوقة عند الحاجة.",fr:"Vérifiez la méthode d’abattage, l’origine et une certification fiable si nécessaire.",en:"Verify slaughter method, source, and reliable certification when needed."}},
  {id:"lamb",category:"meat",status:"check",ar:"لحم الغنم",fr:"Agneau",en:"Lamb",aliases:["غنم","لحم غنم"],note:{ar:"تحقق من الذبح الشرعي والمصدر؛ لا يكفي اسم الحيوان وحده.",fr:"Vérifiez l’abattage et l’origine ; le nom de l’animal ne suffit pas.",en:"Verify slaughter and source; the animal name alone is not enough."}},
  {id:"pork",category:"meat",status:"avoid",ar:"لحم الخنزير ومشتقاته",fr:"Porc et dérivés",en:"Pork and pork derivatives",aliases:["خنزير","لحم خنزير","porc"],note:{ar:"لحم الخنزير ومشتقاته الغذائية محرّمة في الإسلام.",fr:"Le porc et ses dérivés alimentaires sont interdits en islam.",en:"Pork and its food derivatives are prohibited in Islam."}},
  {id:"eggs",category:"meat",status:"usually",ar:"البيض",fr:"Œufs",en:"Eggs",aliases:["بيض"],note:{ar:"البيض الطبيعي مباح عادةً؛ افحص المايونيز والصلصات أو المنتجات المضافة إليه.",fr:"Les œufs nature sont généralement permis ; vérifiez mayonnaise et sauces.",en:"Plain eggs are generally permissible; check mayonnaise, sauces, and prepared products."}},
  {id:"sausage",category:"meat",status:"check",ar:"النقانق والمرتديلا",fr:"Saucisses et mortadelle",en:"Sausages and luncheon meat",aliases:["مرقاز","نقانق","مرتديلا"],note:{ar:"افحص نوع اللحم والجيلاتين والدهون وشهادة الحلال؛ قد تختلف المنتجات كثيراً.",fr:"Vérifiez viande, gélatine, graisses et certification halal ; les recettes varient.",en:"Check meat type, gelatin, fats, and halal certification; recipes vary widely."}},
  {id:"gelatin",category:"meat",status:"check",ar:"الجيلاتين",fr:"Gélatine",en:"Gelatin",aliases:["جيلاتين"],note:{ar:"يتوقف الحكم على المصدر وطريقة الإنتاج؛ الجيلاتين السمكي أو النباتي يختلف عن مصادر أخرى.",fr:"Le statut dépend de l’origine et du procédé ; la gélatine de poisson ou végétale diffère d’autres sources.",en:"Status depends on source and processing; fish or plant gelatin differs from other sources."}},
  // Seafood
  {id:"fish",category:"seafood",status:"usually",ar:"السمك",fr:"Poisson",en:"Fish",aliases:["سمك","حوت"],note:{ar:"السمك الطبيعي مباح عند جمهور العلماء؛ راجع التتبيلة والصلصة والمواد المضافة.",fr:"Le poisson est généralement permis ; vérifiez marinades, sauces et additifs.",en:"Fish is generally permissible; check marinades, sauces, and additives."}},
  {id:"shrimp",category:"seafood",status:"usually",ar:"الروبيان والجمبري",fr:"Crevettes",en:"Shrimp",aliases:["جمبري","روبيان"],note:{ar:"مباح عند جمهور العلماء؛ توجد اختلافات فقهية في بعض المأكولات البحرية.",fr:"Permis selon la majorité ; certaines espèces marines font l’objet de divergences.",en:"Permissible according to the majority; some seafood rulings differ among schools."}},
  {id:"canned-tuna",category:"seafood",status:"check",ar:"التونة المعلبة",fr:"Thon en conserve",en:"Canned tuna",aliases:["تونة"],note:{ar:"التونة نفسها سمك؛ افحص الزيت والصلصات والمنكهات والإضافات.",fr:"Le thon est un poisson ; vérifiez huile, sauces, arômes et additifs.",en:"Tuna is fish; check oil, sauces, flavorings, and additives."}},
  // Snacks and prepared foods
  {id:"chocolate",category:"snack",status:"check",ar:"الشوكولاتة",fr:"Chocolat",en:"Chocolate",aliases:["شوكولا"],note:{ar:"افحص الحشوات والمنكهات والمستحلبات والجيلاتين؛ الشوكولاتة البسيطة قد تكون أبسط.",fr:"Vérifiez fourrages, arômes, émulsifiants et gélatine ; le chocolat simple peut être plus simple.",en:"Check fillings, flavorings, emulsifiers, and gelatin; plain chocolate may be simpler."}},
  {id:"chips",category:"snack",status:"check",ar:"رقائق البطاطا المنكّهة",fr:"Chips aromatisées",en:"Flavored crisps",aliases:["شيبس","رقائق"],note:{ar:"افحص منكهات اللحم والجبن والإنزيمات ومصدرها.",fr:"Vérifiez arômes de viande ou fromage, enzymes et leur origine.",en:"Check meat or cheese flavorings, enzymes, and their source."}},
  {id:"biscuits",category:"snack",status:"check",ar:"البسكويت",fr:"Biscuits",en:"Biscuits",aliases:["بسكويت"],note:{ar:"افحص الدهون والسمن والمستحلبات والمنكهات والحشوات.",fr:"Vérifiez graisses, shortening, émulsifiants, arômes et fourrages.",en:"Check fats, shortening, emulsifiers, flavorings, and fillings."}},
  {id:"candy",category:"snack",status:"check",ar:"الحلوى والسكاكر",fr:"Bonbons",en:"Candy and sweets",aliases:["حلوى","سكاكر"],note:{ar:"افحص الجيلاتين والملونات مثل E120 والمنكهات؛ تختلف الوصفات.",fr:"Vérifiez gélatine, colorants comme E120 et arômes ; les recettes varient.",en:"Check gelatin, colors such as E120, and flavorings; recipes vary."}},
  {id:"marshmallow",category:"snack",status:"check",ar:"المارشميلو",fr:"Guimauves",en:"Marshmallows",aliases:["مارشميلو"],note:{ar:"غالباً يحتاج التحقق من نوع الجيلاتين ومصدره أو وجود بديل نباتي.",fr:"Vérifiez souvent le type et l’origine de la gélatine ou l’existence d’une alternative végétale.",en:"Often requires checking gelatin type and source, or whether a plant alternative is used."}},
  {id:"soup-cube",category:"snack",status:"check",ar:"مكعبات المرق والبهارات الجاهزة",fr:"Bouillons cubes et assaisonnements",en:"Stock cubes and seasoning mixes",aliases:["مكعب مرق","ماجي","بهارات"],note:{ar:"افحص مستخلصات اللحم والدهون والمنكهات ومصدرها.",fr:"Vérifiez extraits de viande, graisses, arômes et leur origine.",en:"Check meat extracts, fats, flavorings, and their source."}},
  {id:"sauce",category:"snack",status:"check",ar:"الصلصات والمايونيز",fr:"Sauces et mayonnaise",en:"Sauces and mayonnaise",aliases:["صلصة","مايونيز"],note:{ar:"افحص الخل والمنكهات والبيض والمضافات وطريقة التصنيع؛ لا تحكم من الاسم وحده.",fr:"Vérifiez vinaigre, arômes, œufs, additifs et procédé ; le nom seul ne suffit pas.",en:"Check vinegar, flavorings, eggs, additives, and processing; the name alone is not enough."}},
];

const TEXT = {
 ar: {
  title:"موسوعة المشتريات الحلال", subtitle:"دليل سريع لأشهر ما نشتريه: الفواكه والخضر والمشروبات والحبوب والألبان واللحوم والأسماك والحلويات.",
  search:"ابحث عن منتج: موز، حليب، دجاج، شوكولاتة...", all:"الكل", categories:{fruit:"الفواكه",vegetable:"الخضر",drink:"المشروبات",grain:"الحبوب والخبز",dairy:"الألبان",meat:"اللحوم والبيض",seafood:"الأسماك",snack:"الحلويات والمعلبات"},
  status:{usually:"حلال بطبيعته غالباً",check:"تحقق من المكونات والمصدر",avoid:"محرّم"},
  count:"منتج في الدليل", noResults:"لم نعثر على منتج بهذا الاسم. جرّب اسماً آخر أو افحص الملصق.",
  noteTitle:"تنبيه مهم", note:"هذا دليل إرشادي عام وليس فتوى ولا شهادة حلال. الحكم قد يتغير بسبب طريقة الذبح أو مصدر الجيلاتين والإنزيمات والمنكهات أو التلوث أثناء التصنيع. لا تعتبر المنتج حلالاً لمجرد أنه غير موجود هنا. افحص ملصق المنتج الفعلي وشهادة موثوقة عند الحاجة.",
  method:"كيف تستعمل الدليل؟", methodText:"الأطعمة الطبيعية غير المصنّعة مثل الفواكه والخضر تكون مباحة عادةً. أما المنتجات المركبة واللحوم والمضافات فتحتاج فحص المصدر وطريقة التصنيع. اضغط على المنتج لقراءة سبب التصنيف.",
  back:"العودة إلى المزيد", inspect:"افحص منتجاً بالتصوير أو الباركود", disclaimer:"التصنيف عام؛ لا يحسم حالة كل علامة تجارية أو وصفة.",
 },
 fr: {
  title:"Guide des courses halal",subtitle:"Un guide des achats courants : fruits, légumes, boissons, céréales, produits laitiers, viandes, poissons et confiseries.",
  search:"Rechercher : banane, lait, poulet, chocolat...",all:"Tout",categories:{fruit:"Fruits",vegetable:"Légumes",drink:"Boissons",grain:"Céréales et pain",dairy:"Produits laitiers",meat:"Viandes et œufs",seafood:"Poissons et fruits de mer",snack:"Confiseries et produits préparés"},
  status:{usually:"Généralement permis à l’état naturel",check:"Vérifier les ingrédients et l’origine",avoid:"Interdit"},
  count:"produits dans le guide",noResults:"Aucun produit trouvé. Essayez un autre nom ou vérifiez l’étiquette.",
  noteTitle:"Information importante",note:"Ce guide est général : il ne constitue ni une fatwa ni une certification halal. Le statut peut dépendre de l’abattage, de l’origine de la gélatine, des enzymes, des arômes ou d’une contamination en fabrication. L’absence d’un produit dans cette liste ne prouve pas qu’il est halal.",
  method:"Comment utiliser ce guide ?",methodText:"Les aliments naturels non transformés, comme les fruits et légumes, sont généralement permis. Les produits composés, viandes et additifs nécessitent de vérifier leur origine et leur fabrication. Ouvrez un produit pour lire le détail.",
  back:"Retour aux fonctionnalités",inspect:"Scanner un produit par photo ou code-barres",disclaimer:"Classification générale ; elle ne confirme pas chaque marque ou recette.",
 },
 en: {
  title:"Halal grocery guide",subtitle:"A quick guide to common groceries: fruit, vegetables, drinks, grains, dairy, meat, fish, sweets, and prepared foods.",
  search:"Search: banana, milk, chicken, chocolate...",all:"All",categories:{fruit:"Fruit",vegetable:"Vegetables",drink:"Drinks",grain:"Grains and bread",dairy:"Dairy",meat:"Meat and eggs",seafood:"Fish and seafood",snack:"Sweets and prepared foods"},
  status:{usually:"Generally permissible in natural form",check:"Check ingredients and source",avoid:"Prohibited"},
  count:"items in this guide",noResults:"No item found. Try another name or check the product label.",
  noteTitle:"Important",note:"This is general guidance, not a fatwa or halal certification. Status can depend on slaughter, gelatin and enzyme sources, flavorings, or manufacturing cross-contamination. A product missing from this list is not automatically halal. Check the actual label and reliable certification when needed.",
  method:"How to use this guide",methodText:"Natural, unprocessed foods such as fruit and vegetables are generally permissible. Composite products, meat, and additives require source and processing checks. Open an item to read why it is classified this way.",
  back:"Back to more features",inspect:"Scan a product by photo or barcode",disclaimer:"General classification; it does not verify every brand or recipe.",
 },
};

const ICONS = {fruit:Apple,vegetable:Carrot,drink:CupSoda,grain:Wheat,dairy:Milk,meat:Beef,seafood:Fish,snack:Cookie};
const normalize=(s:string)=>s.normalize("NFKC").toLocaleLowerCase().replace(/[\u064B-\u065F\u0670]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").trim();

export default function GroceryHalalGuide(){
 const {lang}=useLanguage();
 const language=lang==="fr"||lang==="en"?lang:"ar";
 const t=TEXT[language];
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState<Category>("all");
 const [expanded,setExpanded]=useState<string|null>(null);
 const filtered=useMemo(()=>ITEMS.filter(item=>{
  const categoryMatch=category==="all"||item.category===category;
  const q=normalize(query);
  const textMatch=!q||[item.ar,item.fr,item.en,...item.aliases].some(x=>normalize(x).includes(q));
  return categoryMatch&&textMatch;
 }),[category,query]);
 const dir=language==="ar"?"rtl":"ltr";
 const categoryKeys:Exclude<Category,"all">[]=["fruit","vegetable","drink","grain","dairy","meat","seafood","snack"];
 const statusStyle=(s:Status)=>s==="usually"?"border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300":s==="check"?"border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300":"border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-300";
 return <div className="min-h-screen pb-24" dir={dir}>
  <Helmet><title>{t.title} | HalalCheck AI</title><meta name="description" content={t.subtitle}/></Helmet>
  <AppHeader/>
  <main className="container max-w-5xl space-y-5 px-4 py-6">
   <section className="overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/12 via-card to-emerald-500/[0.06] p-5 shadow-lg sm:p-7">
    <div className="flex items-start gap-3"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-primary"><Leaf className="h-6 w-6"/></div><div><h1 className="text-2xl font-black text-foreground">{t.title}</h1><p className="mt-2 text-sm leading-7 text-muted-foreground">{t.subtitle}</p></div></div>
    <div className="relative mt-5"><Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"/><Input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search} className="h-12 rounded-xl bg-background ps-10 text-sm"/></div>
    <div className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><Filter className="h-4 w-4"/><span>{filtered.length} {t.count}</span></div>
   </section>
   <div className="flex gap-2 overflow-x-auto pb-1" aria-label={t.all}>
    <button onClick={()=>setCategory("all")} className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${category==="all"?"border-primary bg-primary text-primary-foreground":"border-border bg-card text-foreground"}`}>{t.all}</button>
    {categoryKeys.map(key=>{const Icon=ICONS[key];return <button key={key} onClick={()=>setCategory(key)} className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-bold transition ${category===key?"border-primary bg-primary text-primary-foreground":"border-border bg-card text-foreground"}`}><Icon className="h-3.5 w-3.5"/>{t.categories[key]}</button>})}
   </div>
   {filtered.length===0?<Card className="p-8 text-center text-sm text-muted-foreground">{t.noResults}</Card>:<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
    {filtered.map(item=><Card key={item.id} className="overflow-hidden border-border/70 bg-card/90 transition hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-md">
     <button type="button" onClick={()=>setExpanded(expanded===item.id?null:item.id)} aria-expanded={expanded===item.id} className="w-full p-4 text-start">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="font-black text-foreground">{item[language]}</h2><p className="mt-1 text-[11px] text-muted-foreground">{t.categories[item.category]}</p></div>{item.status==="usually"?<ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600"/>:item.status==="check"?<CircleHelp className="h-5 w-5 shrink-0 text-amber-600"/>:<AlertTriangle className="h-5 w-5 shrink-0 text-rose-600"/>}</div>
      <span className={`mt-3 inline-flex rounded-full border px-2.5 py-1 text-[10px] font-bold ${statusStyle(item.status)}`}>{t.status[item.status]}</span>
      {expanded===item.id&&<p className="mt-3 border-t border-border pt-3 text-xs leading-6 text-muted-foreground">{item.note[language]}</p>}
     </button>
    </Card>)}
   </div>}
   <Card className="border-primary/20 bg-primary/[0.04] p-4"><h2 className="font-black text-foreground">{t.method}</h2><p className="mt-2 text-xs leading-6 text-muted-foreground">{t.methodText}</p></Card>
   <Card className="border-amber-500/25 bg-amber-500/[0.05] p-4"><div className="flex items-start gap-2"><AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"/><div><h2 className="font-black text-foreground">{t.noteTitle}</h2><p className="mt-1 text-xs leading-6 text-muted-foreground">{t.note}</p></div></div></Card>
   <div className="grid gap-3 sm:grid-cols-2"><Link to="/" className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground"><Search className="h-4 w-4"/>{t.inspect}</Link><Link to="/المزيد" className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-sm font-bold text-foreground"><ArrowLeft className="h-4 w-4"/>{t.back}</Link></div>
   <p className="text-center text-[10px] leading-5 text-muted-foreground">{t.disclaimer}</p>
  </main>
 </div>;
}
