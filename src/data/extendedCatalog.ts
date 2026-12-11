import type { ApplianceId, MealId, Recipe, RecipeIngredientRef, RecipeStep, VeggieStyle } from '../types';

type CompactStep = [text: string, appliance?: ApplianceId, timer?: number];
type CompactRecipe = [
  id: string,
  name: string,
  mealType: MealId,
  emoji: string,
  time: number,
  appliance: ApplianceId,
  kcal: number,
  protein: number,
  veggieStyle: VeggieStyle,
  batchFriendly: boolean,
  ingredients: Array<[string, number]>,
  steps: CompactStep[],
];

function hydrate(rows: CompactRecipe[]): Recipe[] {
  return rows.map(
    ([
      id,
      name,
      mealType,
      emoji,
      time,
      appliance,
      kcal,
      protein,
      veggieStyle,
      batchFriendly,
      ingredients,
      steps,
    ]): Recipe => ({
      id,
      name,
      mealType,
      emoji,
      time,
      appliance,
      kcal,
      protein,
      veggieStyle,
      batchFriendly,
      ingredients: ingredients.map(([ingId, qty]): RecipeIngredientRef => ({ id: ingId, qty })),
      steps: steps.map(([text, stepApp, timer]): RecipeStep => ({
        text,
        appliance: stepApp ?? appliance,
        ...(timer ? { timer } : {}),
      })),
    })
  );
}

// =========================================================================
// 1. EXCLUSIVAS FREIDORA DE AIRE (AIRFRYER) — 40 RECETAS 100% SOLO AIRFRYER
// =========================================================================
const AIRFRYER_ROWS: CompactRecipe[] = [
  // DESAYUNOS AIRFRYER (8)
  [
    'af_des_nido_huevo', 'Tostada nido con huevo y jamón en airfryer', 'desayuno', '🍳', 9, 'airfryer', 390, 22, 'none', false,
    [['pan_integral', 60], ['huevos', 1], ['jamon_serrano', 30], ['queso_rallado', 20]],
    [
      ['Aplasta ligeramente el centro de la rebanada de pan con una cuchara para crear un hueco y colócala sobre papel apto para freidora de aire.', 'sin_fuego'],
      ['Casca el huevo en el centro, añade sal y rodea con el jamón serrano picado y el queso rallado.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 185 ºC durante 7 minutos hasta que la clara cuaje y el borde quede dorado.', 'airfryer', 420],
      ['Retira con cuidado con una espátula y sirve recién hecho.', 'sin_fuego'],
    ],
  ],
  [
    'af_des_torrija_platano', 'Tostada francesa de plátano y canela en airfryer', 'desayuno', '🍌', 10, 'airfryer', 410, 15, 'none', false,
    [['pan_integral', 65], ['huevos', 1], ['leche', 60], ['platano', 0.5], ['canela', 2]],
    [
      ['Bate con tenedor en un plato hondo el huevo, la leche y la canela molida hasta integrar.', 'sin_fuego'],
      ['Empapa el pan 30 segundos por cada lado y colócalo en la cesta de la airfryer con rodajas de plátano encima.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 180 ºC durante 8 minutos, volteando a mitad de tiempo para un dorado uniforme.', 'airfryer', 480],
    ],
  ],
  [
    'af_des_manzana_avena', 'Manzana asada con avena, nueces y miel en airfryer', 'desayuno', '🍎', 14, 'airfryer', 360, 9, 'none', true,
    [['manzana', 1], ['copos_avena', 35], ['nueces', 15], ['miel', 10], ['canela', 2]],
    [
      ['Parte la manzana por la mitad, retira el corazón con una cucharita y colócala en un molde pequeño apto para airfryer.', 'sin_fuego'],
      ['Mezcla los copos de avena, las nueces picadas, la canela y la miel, y rellena el centro de la manzana.', 'sin_fuego'],
      ['Asa en la freidora de aire a 180 ºC durante 12 minutos hasta que la manzana esté tierna y la avena crujiente.', 'airfryer', 720],
    ],
  ],
  [
    'af_des_huevos_cocotte', 'Huevos en cocotte con tomate y queso en airfryer', 'desayuno', '🥚', 11, 'airfryer', 345, 20, 'sauce', false,
    [['huevos', 2], ['tomate_frito', 50], ['queso_rallado', 25], ['pan_tostado', 30]],
    [
      ['Coloca el tomate frito en la base de una cazuelita o molde de silicona apto para airfryer.', 'sin_fuego'],
      ['Casca los huevos encima sin romper la yema, añade una pizca de sal y cubre los bordes con queso mozzarella.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 180 ºC durante 8-9 minutos hasta que la clara esté firme y el queso fundido.', 'airfryer', 510],
      ['Acompaña con las tostas crujientes para mojar.', 'sin_fuego'],
    ],
  ],
  [
    'af_des_panini_pavo', 'Panini tostado de pavo, tomate y queso en airfryer', 'desayuno', '🥖', 8, 'airfryer', 370, 23, 'sauce', false,
    [['pan_barra', 0.5], ['pavo_lonchas', 60], ['tomate_triturado', 40], ['queso_lonchas', 30]],
    [
      ['Abre la barra por la mitad, unta el tomate triturado fino y coloca las lonchas de pavo y el queso tierno encima.', 'sin_fuego'],
      ['Introduce en la cesta de la freidora de aire a 190 ºC durante 6 minutos hasta que el pan esté crujiente y el queso fundido.', 'airfryer', 360],
      ['Deja templar 1 minuto y sirve recién salido.', 'sin_fuego'],
    ],
  ],
  [
    'af_des_bizcocho_avena', 'Bizcochito rápido de avena, plátano y cacao en airfryer', 'desayuno', '🧁', 15, 'airfryer', 385, 14, 'none', true,
    [['copos_avena', 45], ['platano', 1], ['huevos', 1], ['cacao_puro', 10], ['leche', 50]],
    [
      ['Chafa bien el plátano maduro con un tenedor en un bol hasta hacerlo papilla.', 'sin_fuego'],
      ['Añade el huevo, los copos de avena, el cacao puro y la leche; mezcla enérgicamente y vierte en un molde apto para airfryer.', 'sin_fuego'],
      ['Hornea en la freidora de aire a 170 ºC durante 13 minutos hasta que al pinchar salga limpio.', 'airfryer', 780],
    ],
  ],
  [
    'af_des_wrap_jamon_huevo', 'Wrap crujiente de jamón york y queso en airfryer', 'desayuno', '🌯', 8, 'airfryer', 360, 21, 'none', false,
    [['tortillas_trigo', 1], ['jamon_york', 60], ['queso_lonchas', 40], ['tomate_frito', 20]],
    [
      ['Extiende la tortilla de trigo, unta una fina capa de tomate frito y coloca el jamón cocido y el queso en lonchas.', 'sin_fuego'],
      ['Dobla los bordes hacia adentro y enróllalo apretado formando un paquetito cerrado.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 190 ºC durante 6 minutos con el pliegue hacia abajo hasta que esté crujiente.', 'airfryer', 360],
    ],
  ],
  [
    'af_des_tostada_aguacate_queso', 'Tosta tibia de queso fresco, tomate y aguacate en airfryer', 'desayuno', '🥑', 7, 'airfryer', 375, 15, 'sauce', false,
    [['pan_barra', 0.5], ['aguacate', 0.5], ['queso_fresco', 60], ['tomate_triturado', 40], ['aceite_oliva', 5]],
    [
      ['Coloca el pan abierto en la cesta con unas gotas de aceite y tuéstalo en la airfryer a 190 ºC durante 4 minutos.', 'airfryer', 240],
      ['Unta el tomate triturado y reparte el aguacate laminado y el queso fresco por encima.', 'sin_fuego'],
      ['Remata con una pizca de sal y sirve al instante.', 'sin_fuego'],
    ],
  ],

  // COMIDAS AIRFRYER (14)
  [
    'af_com_pollo_limon_patata', 'Pollo al limón con patatas en dados en airfryer', 'comida', '🍋', 25, 'airfryer', 525, 42, 'none', true,
    [['contramuslo', 170], ['patatas', 180], ['limon', 0.5], ['aceite_oliva', 10], ['pimenton', 2], ['sal', 2]],
    [
      ['Lava y corta las patatas en dados pequeños de 2 cm; mézclalas con aceite, sal y pimentón dulce.', 'sin_fuego'],
      ['Cocina primero las patatas en la airfryer a 195 ºC durante 12 minutos agitando la cesta a mitad.', 'airfryer', 720],
      ['Añade el pollo troceado adobado con zumo de limón, sal y un toque de aceite junto a las patatas.', 'sin_fuego'],
      ['Cocina todo junto en la freidora de aire a 190 ºC durante 13 minutos más hasta que el pollo esté jugoso y dorado.', 'airfryer', 780],
    ],
  ],
  [
    'af_com_salmon_boniato', 'Salmón jugoso con chips de boniato en airfryer', 'comida', '🐟', 22, 'airfryer', 550, 34, 'none', true,
    [['salmon_fresco', 150], ['boniato', 170], ['limon', 0.5], ['aceite_oliva', 10], ['sal', 2]],
    [
      ['Pela y corta el boniato en bastones uniformes; mezcla con la mitad del aceite y sal.', 'sin_fuego'],
      ['Cocina el boniato en la airfryer a 190 ºC durante 12 minutos agitando la cesta a mitad de cocción.', 'airfryer', 720],
      ['Coloca el lomo de salmón salpimentado con zumo de limón encima o al lado del boniato y cocina 10 minutos a 180 ºC.', 'airfryer', 600],
      ['Sirve inmediatamente o deja enfriar para tupper semanal.', 'sin_fuego'],
    ],
  ],
  [
    'af_com_merluza_panadera', 'Merluza crujiente con patatas panadera en airfryer', 'comida', '🐠', 24, 'airfryer', 460, 35, 'none', true,
    [['merluza_fresca', 160], ['patatas', 180], ['aceite_oliva', 10], ['limon', 0.5], ['pimenton', 2], ['sal', 2]],
    [
      ['Corta las patatas en rodajas muy finas tipo panadera y embadúrnalas con aceite, sal y pimentón.', 'sin_fuego'],
      ['Cocina las patatas en la airfryer a 190 ºC durante 14 minutos removiendo una vez para que se ablanden.', 'airfryer', 840],
      ['Coloca los filetes de merluza encima con un chorrito de limón y cocina 9 minutos a 180 ºC.', 'airfryer', 540],
      ['Emplata recogiendo las patatas doradas y el jugo del pescado.', 'sin_fuego'],
    ],
  ],
  [
    'af_com_albondigas_tomate', 'Albóndigas doradas con tomate y mozzarella en airfryer', 'comida', '🧆', 20, 'airfryer', 560, 32, 'sauce', true,
    [['albondigas', 160], ['tomate_frito', 110], ['queso_rallado', 35], ['patatas', 140], ['aceite_oliva', 5]],
    [
      ['Corta las patatas en cubos pequeños, rocía con aceite y cocínalas junto a las albóndigas en la airfryer a 190 ºC durante 12 minutos.', 'airfryer', 720],
      ['Pasa las albóndigas a un recipiente apto para airfryer, cúbrelas con el tomate frito casero y espolvorea mozzarella.', 'sin_fuego'],
      ['Gratina en la freidora de aire a 185 ºC durante 6 minutos hasta que el queso burbujee.', 'airfryer', 360],
      ['Sirve junto a las patatas doradas o guarda en tuppers herméticos.', 'sin_fuego'],
    ],
  ],
  [
    'af_com_lomo_pimenton', 'Cinta de lomo adobada con boniato asado en airfryer', 'comida', '🥩', 22, 'airfryer', 520, 38, 'none', true,
    [['lomo_cerdo', 160], ['boniato', 180], ['pimenton', 3], ['aceite_oliva', 10], ['sal', 2]],
    [
      ['Corta el boniato en dados y adoba la cinta de lomo en tiras con pimentón dulce, sal y aceite de oliva.', 'sin_fuego'],
      ['Cocina primero el boniato en la airfryer a 190 ºC durante 12 minutos.', 'airfryer', 720],
      ['Añade el lomo adobado a la cesta y cocina 10 minutos a 190 ºC moviendo a mitad para dorar por igual.', 'airfryer', 600],
      ['Deja reposar 2 minutos antes de servir para conservar los jugos.', 'sin_fuego'],
    ],
  ],
  [
    'af_com_bacalao_gratinado', 'Bacalao gratinado sobre cama de patata en airfryer', 'comida', '🐟', 24, 'airfryer', 495, 36, 'none', true,
    [['bacalao_lomo', 150], ['patatas', 180], ['queso_crema', 35], ['aceite_oliva', 10], ['sal', 1]],
    [
      ['Corta las patatas en láminas finas, mezcla con aceite y cocínalas en la airfryer a 190 ºC durante 14 minutos.', 'airfryer', 840],
      ['Coloca el lomo de bacalao sobre las patatas y extiende una capa fina de queso crema por encima.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 185 ºC durante 10 minutos hasta que el bacalao se separe en lascas y se dore la superficie.', 'airfryer', 600],
    ],
  ],
  [
    'af_com_noquis_mozzarella', 'Ñoquis crujientes con tomate y mozzarella en airfryer', 'comida', '🍝', 16, 'airfryer', 540, 20, 'sauce', true,
    [['noquis', 160], ['tomate_frito', 100], ['queso_rallado', 45], ['jamon_york', 50], ['aceite_oliva', 5]],
    [
      ['Mezcla los ñoquis directamente sin cocer con el aceite de oliva y cocínalos en la airfryer a 195 ºC durante 9 minutos agitando a mitad.', 'airfryer', 540],
      ['Transfiere a un molde apto para airfryer, mezcla con el tomate frito y el jamón york en taquitos, y cubre con mozzarella.', 'sin_fuego'],
      ['Gratina en la airfryer a 190 ºC durante 5 minutos hasta fundir por completo.', 'airfryer', 300],
    ],
  ],
  [
    'af_com_burger_boniato', 'Hamburguesa de vacuno con bastones de boniato en airfryer', 'comida', '🍔', 20, 'airfryer', 590, 34, 'none', false,
    [['hamburguesa_vac', 1], ['pan_hamburguesa', 1], ['boniato', 150], ['queso_lonchas', 25], ['aceite_oliva', 8]],
    [
      ['Corta el boniato en bastones finos, sazona con aceite y sal y cocina en la airfryer a 195 ºC durante 12 minutos.', 'airfryer', 720],
      ['Retira el boniato a un plato templado y cocina la hamburguesa en la airfryer a 190 ºC durante 7 minutos.', 'airfryer', 420],
      ['Coloca el queso sobre la carne y el pan abierto 1 minuto en la airfryer apagada con calor residual.', 'airfryer', 60],
      ['Monta la hamburguesa y sirve con los bastones de boniato.', 'sin_fuego'],
    ],
  ],
  [
    'af_com_pollo_curry_garbanzos', 'Pollo al curry con garbanzos crujientes en airfryer', 'comida', '🍛', 19, 'airfryer', 530, 44, 'none', true,
    [['pechuga_pollo', 160], ['garbanzos_bote', 130], ['yogur_griego', 45], ['curry', 3], ['aceite_oliva', 8], ['sal', 2]],
    [
      ['Escurre y seca muy bien los garbanzos con papel de cocina; corta la pechuga en dados.', 'sin_fuego'],
      ['Mezcla el pollo y los garbanzos con el yogur griego, el curry, el aceite y la sal hasta impregnarlo todo.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 190 ºC durante 15 minutos, removiendo a los 8 minutos para dorar por todos los lados.', 'airfryer', 900],
      ['Sirve caliente o reparte en tuppers para varios días.', 'sin_fuego'],
    ],
  ],
  [
    'af_com_pavo_patatas_hierbas', 'Tacos de pavo especiados con patatas gajo en airfryer', 'comida', '🍗', 23, 'airfryer', 490, 40, 'none', true,
    [['pechuga_pavo', 160], ['patatas', 180], ['pimenton', 3], ['aceite_oliva', 10], ['sal', 2]],
    [
      ['Corta las patatas en gajos y mézclalas con aceite, sal y la mitad del pimentón.', 'sin_fuego'],
      ['Cocina las patatas en la airfryer a 195 ºC durante 13 minutos agitando a mitad.', 'airfryer', 780],
      ['Incorpora la pechuga de pavo en tacos con el resto del pimentón y cocina 9 minutos más a 190 ºC.', 'airfryer', 540],
    ],
  ],
  [
    'af_com_dorada_patata', 'Dorada al limón con patatas asadas en airfryer', 'comida', '🐟', 22, 'airfryer', 485, 36, 'none', true,
    [['dorada_filete', 150], ['patatas', 170], ['limon', 0.5], ['aceite_oliva', 10], ['sal', 2]],
    [
      ['Corta las patatas en rodajas finas, sazona con aceite y sal y cocina en la airfryer a 195 ºC durante 13 minutos.', 'airfryer', 780],
      ['Coloca el filete de dorada con la piel hacia arriba sobre las patatas y rocía con limón.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 185 ºC durante 9 minutos hasta que la piel quede crujiente.', 'airfryer', 540],
    ],
  ],
  [
    'af_com_pastel_patata_bacon', 'Pastel gratinado de patata, bacon y huevo en airfryer', 'comida', '🥧', 24, 'airfryer', 570, 26, 'none', true,
    [['patatas', 180], ['bacon_tiras', 55], ['huevos', 2], ['queso_rallado', 35], ['nata_cocinar', 45]],
    [
      ['Corta las patatas en láminas muy finas y cocínalas 12 minutos a 190 ºC en la airfryer con un hilo de aceite.', 'airfryer', 720],
      ['Bate los huevos con la nata ligera y sal; mezcla en un molde apto para airfryer con las patatas, el bacon y el queso.', 'sin_fuego'],
      ['Cuaja en la freidora de aire a 175 ºC durante 11 minutos hasta que esté firme y dorado por arriba.', 'airfryer', 660],
    ],
  ],
  [
    'af_com_pimientos_rellenos', 'Pimientos rellenos de carne y queso en airfryer', 'comida', '🫑', 24, 'airfryer', 515, 33, 'whole', true,
    [['pimiento_rojo', 180], ['carne_picada', 150], ['tomate_frito', 70], ['queso_rallado', 35], ['sal', 2]],
    [
      ['Parte los pimientos por la mitad a lo largo y retira las semillas; mezcla la carne picada cruda con tomate frito y sal.', 'sin_fuego'],
      ['Rellena bien las mitades de pimiento con la carne y colócalas en la cesta de la airfryer.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 180 ºC durante 17 minutos.', 'airfryer', 1020],
      ['Espolvorea el queso rallado encima y gratina 4 minutos más a 190 ºC.', 'airfryer', 240],
    ],
  ],
  [
    'af_com_pollo_soja_patata', 'Pollo glaseado con soja y miel con patatas en airfryer', 'comida', '🍗', 23, 'airfryer', 545, 39, 'none', true,
    [['contramuslo', 170], ['patatas', 170], ['salsa_soja', 15], ['miel', 10], ['aceite_oliva', 8]],
    [
      ['Corta las patatas en cubos y cocínalas con aceite en la airfryer a 195 ºC durante 12 minutos.', 'airfryer', 720],
      ['Mezcla los dados de pollo con la salsa de soja y la miel hasta cubrirlos bien.', 'sin_fuego'],
      ['Añade el pollo a la cesta y cocina 11 minutos a 185 ºC removiendo una vez para que caramelice sin quemarse.', 'airfryer', 660],
    ],
  ],

  // CENAS AIRFRYER (12)
  [
    'af_cen_panini_atun', 'Panini rústico de atún y mozzarella en airfryer', 'cena', '🥖', 10, 'airfryer', 450, 28, 'sauce', false,
    [['pan_barra', 0.5], ['atun_lata', 80], ['tomate_frito', 60], ['queso_rallado', 40]],
    [
      ['Abre el pan por la mitad y extiende el tomate frito casero de forma generosa.', 'sin_fuego'],
      ['Reparte el atún bien escurrido y cubre con la mozzarella rallada.', 'sin_fuego'],
      ['Hornea en la freidora de aire a 195 ºC durante 7 minutos hasta fundir el queso y tostar el borde.', 'airfryer', 420],
    ],
  ],
  [
    'af_cen_quesadilla_pavo', 'Quesadilla crujiente de pavo y mozzarella en airfryer', 'cena', '🌮', 9, 'airfryer', 430, 27, 'sauce', false,
    [['tortillas_trigo', 2], ['pavo_lonchas', 70], ['queso_rallado', 45], ['tomate_frito', 35]],
    [
      ['Unta una tortilla con tomate frito, cubre con el pavo picado y el queso, y tapa con la otra tortilla.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 190 ºC durante 6 minutos volteando a mitad para dorar ambas caras.', 'airfryer', 360],
      ['Corta en cuatro triángulos y sirve caliente.', 'sin_fuego'],
    ],
  ],
  [
    'af_cen_huevos_plato_jamon', 'Huevos al plato con tomate y jamón en airfryer', 'cena', '🍳', 12, 'airfryer', 385, 25, 'sauce', false,
    [['huevos', 2], ['tomate_frito', 90], ['jamon_serrano', 35], ['pan_barra', 0.25], ['queso_rallado', 20]],
    [
      ['Vierte el tomate frito en un recipiente apto para airfryer, añade el jamón troceado y casca los 2 huevos encima.', 'sin_fuego'],
      ['Espolvorea el queso por los bordes y cocina en la airfryer a 180 ºC durante 9 minutos.', 'airfryer', 540],
      ['Acompaña con el pan para mojar en la yema.', 'sin_fuego'],
    ],
  ],
  [
    'af_cen_pollo_avena_crujiente', 'Tiras de pollo empanadas en avena en airfryer', 'cena', '🍗', 16, 'airfryer', 440, 41, 'none', true,
    [['pechuga_pollo', 160], ['copos_avena', 30], ['huevos', 0.5], ['pimenton', 2], ['aceite_oliva', 6], ['sal', 2]],
    [
      ['Corta la pechuga en tiras, pásalas por huevo batido y rebózalas en copos de avena mezclados con pimentón y sal.', 'sin_fuego'],
      ['Colócalas sin amontonar en la cesta con unas gotas de aceite.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 195 ºC durante 13 minutos dando la vuelta a los 7 minutos.', 'airfryer', 780],
    ],
  ],
  [
    'af_cen_pizza_tortilla', 'Pizza fina en tortilla con jamón y queso en airfryer', 'cena', '🍕', 9, 'airfryer', 425, 24, 'sauce', false,
    [['tortillas_trigo', 2], ['tomate_frito', 70], ['jamon_york', 70], ['queso_rallado', 45]],
    [
      ['Extiende las tortillas, unta el tomate frito, coloca el jamón cocido troceado y reparte la mozzarella.', 'sin_fuego'],
      ['Cocina cada pizza en la freidora de aire a 190 ºC durante 6 minutos hasta que los bordes estén crujientes.', 'airfryer', 360],
      ['Corta en porciones y sirve recién hecha.', 'sin_fuego'],
    ],
  ],
  [
    'af_cen_calzone_atun', 'Calzone exprés de atún, huevo y tomate en airfryer', 'cena', '🥟', 11, 'airfryer', 440, 29, 'sauce', true,
    [['tortillas_trigo', 1], ['atun_lata', 80], ['tomate_frito', 50], ['queso_rallado', 35], ['huevos', 0.5]],
    [
      ['Mezcla el atún escurrido, el tomate frito y la mozzarella en un bol.', 'sin_fuego'],
      ['Pon el relleno en la mitad de la tortilla, dobla en media luna, sella los bordes y pinta con huevo batido.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 185 ºC durante 8 minutos hasta dorar.', 'airfryer', 480],
    ],
  ],
  [
    'af_cen_merluza_parmesano', 'Merluza con costra de parmesano en airfryer', 'cena', '🐟', 14, 'airfryer', 360, 36, 'none', true,
    [['merluza_fresca', 160], ['queso_parmesano', 25], ['aceite_oliva', 8], ['limon', 0.5], ['patatas', 100]],
    [
      ['Corta la patata en dados muy finos y cocina 8 minutos en airfryer a 195 ºC.', 'airfryer', 480],
      ['Pincela la merluza con aceite y limón, cúbrela con parmesano y colócala sobre las patatas.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 185 ºC durante 8 minutos hasta crear una costra dorada.', 'airfryer', 480],
    ],
  ],
  [
    'af_cen_tortilla_molde', 'Tortilla esponjosa de jamón y queso en molde airfryer', 'cena', '🍳', 14, 'airfryer', 395, 29, 'none', true,
    [['huevos', 2], ['jamon_york', 60], ['queso_rallado', 30], ['leche', 30], ['sal', 1]],
    [
      ['Bate los huevos con la leche, sal, el jamón picado y el queso rallado.', 'sin_fuego'],
      ['Vierte en un molde pequeño de silicona engrasado y colócalo en la cesta.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 175 ºC durante 11 minutos hasta que cuaje por completo.', 'airfryer', 660],
    ],
  ],
  [
    'af_cen_berenjena_atun', 'Berenjena asada rellena de atún y queso en airfryer', 'cena', '🍆', 20, 'airfryer', 370, 27, 'whole', true,
    [['berenjena', 200], ['atun_lata', 80], ['tomate_frito', 60], ['queso_rallado', 35], ['aceite_oliva', 8]],
    [
      ['Parte la berenjena por la mitad, haz cortes en rejilla, rocía con aceite y asa en la airfryer a 190 ºC durante 12 minutos.', 'airfryer', 720],
      ['Aplasta ligeramente la pulpa tierna con un tenedor y reparte el atún mezclado con tomate frito y queso.', 'sin_fuego'],
      ['Gratina en la freidora de aire a 190 ºC durante 6 minutos.', 'airfryer', 360],
    ],
  ],
  [
    'af_cen_brochetas_pavo', 'Dados de pavo y champiñones al ajillo en airfryer', 'cena', '🍄', 15, 'airfryer', 350, 36, 'whole', true,
    [['pechuga_pavo', 150], ['champinones', 110], ['aceite_oliva', 10], ['ajo', 0.25], ['sal', 2]],
    [
      ['Corta el pavo en dados y mézclalo con los champiñones laminados, ajo muy picado, aceite y sal.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 190 ºC durante 12 minutos removiendo a mitad de cocción.', 'airfryer', 720],
      ['Sirve caliente con un toque de limón o guarda en tupper.', 'sin_fuego'],
    ],
  ],
  [
    'af_cen_salmon_eneldo', 'Lomo de salmón exprés con calabacín en airfryer', 'cena', '🐟', 14, 'airfryer', 420, 32, 'whole', true,
    [['salmon_fresco', 140], ['calabacin', 140], ['aceite_oliva', 8], ['limon', 0.5], ['sal', 2]],
    [
      ['Corta el calabacín en medias lunas y mézclalo con aceite y sal en la cesta de la airfryer.', 'sin_fuego'],
      ['Coloca el lomo de salmón encima con zumo de limón y cocina todo junto a 185 ºC durante 11 minutos.', 'airfryer', 660],
      ['Sirve con los jugos del pescado por encima.', 'sin_fuego'],
    ],
  ],
  [
    'af_cen_rollitos_bacon_queso', 'Rollitos crujientes de tortilla, queso y jamón en airfryer', 'cena', '🌯', 10, 'airfryer', 435, 22, 'none', false,
    [['tortillas_trigo', 2], ['queso_crema', 45], ['jamon_serrano', 40], ['queso_rallado', 20]],
    [
      ['Unta las tortillas con queso crema, coloca el jamón serrano y el queso rallado y enrolla formando flautas finas.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 195 ºC durante 7 minutos hasta que estén doradas y crujientes.', 'airfryer', 420],
      ['Sirve cortadas por la mitad.', 'sin_fuego'],
    ],
  ],

  // MERIENDAS AIRFRYER (6)
  [
    'af_mer_chips_manzana', 'Chips crujientes de manzana y canela en airfryer', 'merienda', '🍎', 12, 'airfryer', 145, 1, 'none', true,
    [['manzana', 1], ['canela', 2], ['miel', 5]],
    [
      ['Corta la manzana en láminas muy finas y espolvorea canela por ambos lados.', 'sin_fuego'],
      ['Extiéndelas en la cesta y cocina en la airfryer a 160 ºC durante 11 minutos agitando un par de veces.', 'airfryer', 660],
      ['Deja enfriar 2 minutos para que terminen de quedar crujientes.', 'sin_fuego'],
    ],
  ],
  [
    'af_mer_garbanzos_snack', 'Garbanzos crujientes al pimentón en airfryer', 'merienda', '🫘', 15, 'airfryer', 210, 10, 'none', true,
    [['garbanzos_bote', 130], ['aceite_oliva', 5], ['pimenton', 2], ['sal', 1]],
    [
      ['Escurre y seca a conciencia los garbanzos con papel absorbente.', 'sin_fuego'],
      ['Mézclalos con aceite, pimentón dulce y sal y cocina en la airfryer a 190 ºC durante 14 minutos agitando a mitad.', 'airfryer', 840],
    ],
  ],
  [
    'af_mer_platano_cacao', 'Plátano asado con cacao y nueces en airfryer', 'merienda', '🍌', 9, 'airfryer', 235, 5, 'none', false,
    [['platano', 1], ['cacao_puro', 5], ['nueces', 15], ['canela', 1]],
    [
      ['Parte el plátano a lo largo, colócalo en papel de airfryer y espolvorea cacao y canela.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 180 ºC durante 7 minutos y remata con nueces troceadas.', 'airfryer', 420],
    ],
  ],
  [
    'af_mer_tosta_queso_miel', 'Tosta caliente de queso crema y miel en airfryer', 'merienda', '🍯', 6, 'airfryer', 225, 8, 'none', false,
    [['pan_integral', 40], ['queso_crema', 35], ['miel', 10], ['nueces', 10]],
    [
      ['Unta el pan con queso crema y reparte las nueces troceadas encima.', 'sin_fuego'],
      ['Tuesta en la airfryer a 185 ºC durante 5 minutos y termina con un hilo de miel.', 'airfryer', 300],
    ],
  ],
  [
    'af_mer_boniato_canela', 'Bastones dulces de boniato con canela en airfryer', 'merienda', '🍠', 14, 'airfryer', 195, 3, 'none', true,
    [['boniato', 150], ['aceite_oliva', 5], ['canela', 2]],
    [
      ['Pela y corta el boniato en bastones finos, mezcla con aceite y canela.', 'sin_fuego'],
      ['Cocina en la freidora de aire a 190 ºC durante 13 minutos agitando a mitad.', 'airfryer', 780],
    ],
  ],
  [
    'af_mer_rollito_pavo', 'Mini rollito caliente de pavo y queso en airfryer', 'merienda', '🌯', 7, 'airfryer', 240, 16, 'none', false,
    [['tortillas_trigo', 1], ['pavo_lonchas', 40], ['queso_lonchas', 25]],
    [
      ['Coloca el pavo y el queso sobre la tortilla y enrolla firmemente.', 'sin_fuego'],
      ['Dora en la airfryer a 190 ºC durante 5 minutos hasta que funda el queso.', 'airfryer', 300],
    ],
  ],
];

// =========================================================================
// 2. EXCLUSIVAS HORNO — 24 RECETAS 100% SOLO HORNO
// =========================================================================
const HORNO_ROWS: CompactRecipe[] = [
  // DESAYUNOS HORNO (6)
  [
    'hor_des_avena_horneada', 'Avena horneada con plátano y frutos rojos', 'desayuno', '🫐', 20, 'horno', 375, 13, 'none', true,
    [['copos_avena', 50], ['platano', 0.5], ['leche', 100], ['huevos', 0.5], ['frutos_rojos', 50]],
    [
      ['Precalienta el horno a 180 ºC y chafa el plátano en una fuente pequeña apta para horno.', 'sin_fuego'],
      ['Mezcla la avena, leche, huevo y frutos rojos en la fuente.', 'sin_fuego'],
      ['Hornea 18 minutos a 180 ºC hasta cuajar; aguanta 3 días en nevera para desayunos rápidos.', 'horno', 1080],
    ],
  ],
  [
    'hor_des_tosta_gratinada', 'Tosta gratinada de jamón york y mozzarella al horno', 'desayuno', '🧀', 10, 'horno', 360, 21, 'sauce', false,
    [['pan_barra', 0.5], ['jamon_york', 55], ['queso_rallado', 35], ['tomate_frito', 30]],
    [
      ['Precalienta el horno a 200 ºC y coloca el pan abierto en la bandeja.', 'sin_fuego'],
      ['Unta tomate frito, coloca el jamón y cubre con mozzarella.', 'sin_fuego'],
      ['Hornea 8 minutos hasta que el queso esté dorado y burbujeante.', 'horno', 480],
    ],
  ],
  [
    'hor_des_huevos_molde', 'Huevos al horno con queso y jamón serrano', 'desayuno', '🥚', 14, 'horno', 355, 24, 'sauce', false,
    [['huevos', 2], ['tomate_triturado', 60], ['jamon_serrano', 30], ['queso_rallado', 20], ['pan_tostado', 25]],
    [
      ['Reparte el tomate triturado en una cazuelita de barro, casca los huevos y añade jamón y queso.', 'sin_fuego'],
      ['Hornea a 190 ºC durante 11 minutos hasta que la clara cuaje.', 'horno', 660],
      ['Sirve acompañado de tostas integrales.', 'sin_fuego'],
    ],
  ],
  [
    'hor_des_manzana_canela', 'Manzana asada tradicional al horno con nueces', 'desayuno', '🍎', 22, 'horno', 330, 7, 'none', true,
    [['manzana', 1], ['nueces', 20], ['miel', 12], ['canela', 2], ['yogur_griego', 80]],
    [
      ['Descorazona la manzana, rellena con nueces picadas, canela y miel y ponla en una fuente.', 'sin_fuego'],
      ['Asa en el horno a 190 ºC durante 20 minutos hasta que quede tierna y caramelizada.', 'horno', 1200],
      ['Sirve templada con yogur griego al lado.', 'sin_fuego'],
    ],
  ],
  [
    'hor_des_muffin_avena', 'Muffins salados de huevo, pavo y queso al horno', 'desayuno', '🧁', 18, 'horno', 340, 26, 'none', true,
    [['huevos', 2], ['pavo_lonchas', 55], ['queso_rallado', 30], ['espinacas', 25], ['sal', 1]],
    [
      ['Bate los huevos con sal, el pavo picado y el queso en un bol.', 'sin_fuego'],
      ['Reparte la mezcla en moldes de magdalena engrasados.', 'sin_fuego'],
      ['Hornea a 180 ºC durante 15 minutos hasta que suban y doren; ideales para llevar.', 'horno', 900],
    ],
  ],
  [
    'hor_des_granola_casera', 'Avena crujiente tostada al horno con yogur y miel', 'desayuno', '🥣', 16, 'horno', 410, 15, 'none', true,
    [['copos_avena', 50], ['almendras', 15], ['miel', 12], ['canela', 2], ['yogur_griego', 125]],
    [
      ['Mezcla los copos de avena con almendras picadas, canela y miel y extiéndelo en bandeja.', 'sin_fuego'],
      ['Tuesta en el horno a 175 ºC durante 12 minutos removiendo a mitad.', 'horno', 720],
      ['Deja enfriar y sirve sobre el yogur griego.', 'sin_fuego'],
    ],
  ],

  // COMIDAS HORNO (10)
  [
    'hor_com_pollo_patatas_rustico', 'Contramuslos al horno con patatas panadera y limón', 'comida', '🍗', 38, 'horno', 550, 40, 'none', true,
    [['contramuslo', 180], ['patatas', 200], ['cebolla', 60], ['limon', 0.5], ['aceite_oliva', 12], ['sal', 2]],
    [
      ['Precalienta el horno a 200 ºC y coloca en una fuente las patatas y cebolla en láminas con aceite y sal.', 'sin_fuego'],
      ['Dispón encima los contramuslos salpimentados con zumo de limón.', 'sin_fuego'],
      ['Hornea 35 minutos a 200 ºC regando con sus jugos a mitad de cocción.', 'horno', 2100],
    ],
  ],
  [
    'hor_com_dorada_horno', 'Dorada al horno con cama de patata y pimentón', 'comida', '🐟', 28, 'horno', 485, 36, 'none', true,
    [['dorada_filete', 160], ['patatas', 180], ['aceite_oliva', 12], ['limon', 0.5], ['pimenton', 2], ['sal', 2]],
    [
      ['Extiende las patatas en rodajas finas con aceite, sal y pimentón en la bandeja del horno.', 'sin_fuego'],
      ['Hornea las patatas 15 minutos a 200 ºC para que tomen delantera.', 'horno', 900],
      ['Coloca la dorada encima con rodajas de limón y hornea 12 minutos más a 190 ºC.', 'horno', 720],
    ],
  ],
  [
    'hor_com_lomo_boniato', 'Lomo asado en bandeja con boniato y manzana', 'comida', '🥩', 32, 'horno', 530, 38, 'none', true,
    [['lomo_cerdo', 160], ['boniato', 170], ['manzana', 0.5], ['aceite_oliva', 10], ['pimenton', 2], ['sal', 2]],
    [
      ['Corta el boniato y la manzana en gajos y mézclalos con aceite, sal y pimentón en una fuente.', 'sin_fuego'],
      ['Coloca encima la cinta de lomo adobada.', 'sin_fuego'],
      ['Hornea 28 minutos a 195 ºC dando la vuelta al lomo a mitad de tiempo.', 'horno', 1680],
    ],
  ],
  [
    'hor_com_salmon_papillote', 'Salmón en papillote al horno con patata y limón', 'comida', '🐟', 25, 'horno', 540, 34, 'none', true,
    [['salmon_fresco', 150], ['patatas', 160], ['limon', 0.5], ['aceite_oliva', 10], ['sal', 2]],
    [
      ['Coloca sobre papel de horno una cama de patata en láminas finísimas con aceite y sal.', 'sin_fuego'],
      ['Pon el lomo de salmón encima con zumo de limón y cierra el papel formando un paquete hermético.', 'sin_fuego'],
      ['Hornea a 195 ºC durante 22 minutos para que se cocine en su propio vapor.', 'horno', 1320],
    ],
  ],
  [
    'hor_com_pastel_atun_horno', 'Pastel salado de atún, huevo y tomate al horno', 'comida', '🥧', 30, 'horno', 485, 34, 'sauce', true,
    [['atun_lata', 110], ['huevos', 2], ['tomate_frito', 100], ['nata_cocinar', 60], ['pan_integral', 40]],
    [
      ['Desmenuza el atún escurrido y mézclalo con los huevos batidos, el tomate frito, la nata y el pan troceado.', 'sin_fuego'],
      ['Vierte la mezcla en un molde engrasado apto para horno.', 'sin_fuego'],
      ['Hornea a 180 ºC durante 26 minutos hasta que cuaje; perfecto frío o templado en tuppers.', 'horno', 1560],
    ],
  ],
  [
    'hor_com_bacalao_tomate', 'Bacalao al horno con tomate casero y patata', 'comida', '🐠', 30, 'horno', 490, 35, 'sauce', true,
    [['bacalao_lomo', 150], ['patatas', 180], ['tomate_frito', 100], ['aceite_oliva', 8], ['sal', 1]],
    [
      ['Dispón las patatas en láminas finas en una fuente y hornea 16 minutos a 200 ºC.', 'horno', 960],
      ['Cubre con el tomate frito y coloca encima el lomo de bacalao.', 'sin_fuego'],
      ['Hornea 12 minutos más a 190 ºC hasta que quede jugoso.', 'horno', 720],
    ],
  ],
  [
    'hor_com_noquis_gratinados', 'Fuente de ñoquis al horno con carne y queso', 'comida', '🍝', 24, 'horno', 585, 32, 'sauce', true,
    [['noquis', 150], ['carne_picada', 110], ['tomate_frito', 110], ['queso_rallado', 45], ['sal', 2]],
    [
      ['Mezcla en una fuente de horno los ñoquis, la carne picada bien desmenuzada, el tomate frito y sal.', 'sin_fuego'],
      ['Cubre con mozzarella rallada y tapa 12 minutos con papel de horno a 200 ºC.', 'horno', 720],
      ['Destapa y gratina 10 minutos más hasta que la superficie dore.', 'horno', 600],
    ],
  ],
  [
    'hor_com_albondigas_patatas_horno', 'Bandeja de albóndigas con patatas y salsa al horno', 'comida', '🧆', 28, 'horno', 560, 30, 'sauce', true,
    [['albondigas', 160], ['patatas', 170], ['tomate_frito', 100], ['aceite_oliva', 8], ['queso_parmesano', 15]],
    [
      ['Coloca las patatas en dados con aceite en la bandeja y hornea 14 minutos a 200 ºC.', 'horno', 840],
      ['Añade las albóndigas y el tomate frito, mezcla y hornea 13 minutos más.', 'horno', 780],
      ['Espolvorea parmesano rallado antes de servir.', 'sin_fuego'],
    ],
  ],
  [
    'hor_com_pisto_horno', 'Pisto manchego asado al horno con huevo cuajado', 'comida', '🥘', 36, 'horno', 430, 17, 'whole', true,
    [['calabacin', 120], ['berenjena', 100], ['pimiento_rojo', 80], ['tomate_triturado', 120], ['huevos', 2], ['aceite_oliva', 12]],
    [
      ['Corta todas las verduras en dados pequeños, mezcla con aceite y sal y hornea 25 minutos a 200 ºC.', 'horno', 1500],
      ['Añade el tomate triturado, remueve y hornea 8 minutos más.', 'horno', 480],
      ['Haz dos huecos, casca los huevos y hornea 5 minutos hasta cuajar las claras.', 'horno', 300],
    ],
  ],
  [
    'hor_com_pavo_calabaza_horno', 'Pechuga de pavo asada con calabaza y boniato al horno', 'comida', '🎃', 30, 'horno', 490, 39, 'whole', true,
    [['pechuga_pavo', 160], ['calabaza', 150], ['boniato', 120], ['aceite_oliva', 10], ['pimenton', 2], ['sal', 2]],
    [
      ['Reparte la calabaza y el boniato en dados con aceite y sal en una bandeja y hornea 15 minutos a 200 ºC.', 'horno', 900],
      ['Añade los filetes o tacos de pavo adobados con pimentón y hornea 14 minutos más.', 'horno', 840],
      ['Sirve o reparte en tuppers semanales.', 'sin_fuego'],
    ],
  ],

  // CENAS HORNO (8)
  [
    'hor_cen_merluza_limon', 'Filetes de merluza al horno con limón y patata fina', 'cena', '🐟', 22, 'horno', 395, 34, 'none', true,
    [['merluza_fresca', 160], ['patatas', 130], ['limon', 0.5], ['aceite_oliva', 8], ['sal', 2]],
    [
      ['Corta la patata en láminas finas y hornea 12 minutos a 200 ºC con aceite y sal.', 'horno', 720],
      ['Coloca la merluza encima con zumo de limón y hornea 9 minutos más.', 'horno', 540],
    ],
  ],
  [
    'hor_cen_pizza_pan_pavo', 'Coca rápida de pan, tomate, pavo y mozzarella al horno', 'cena', '🍕', 12, 'horno', 440, 26, 'sauce', false,
    [['pan_barra', 0.5], ['tomate_frito', 60], ['pavo_lonchas', 70], ['queso_rallado', 40]],
    [
      ['Abre la barra de pan, cubre con tomate frito, pavo troceado y mozzarella.', 'sin_fuego'],
      ['Hornea 10 minutos a 200 ºC hasta fundir y dorar.', 'horno', 600],
    ],
  ],
  [
    'hor_cen_quiche_sin_base', 'Quiche ligera sin masa de jamón york y queso al horno', 'cena', '🥧', 24, 'horno', 410, 29, 'none', true,
    [['huevos', 2], ['nata_cocinar', 70], ['jamon_york', 70], ['queso_rallado', 35], ['sal', 1]],
    [
      ['Bate los huevos con la nata, sal, jamón york picado y queso rallado.', 'sin_fuego'],
      ['Vierte en una fuente pequeña engrasada y hornea 22 minutos a 180 ºC hasta dorar.', 'horno', 1320],
    ],
  ],
  [
    'hor_cen_calabacin_relleno', 'Calabacines rellenos de atún y queso gratinado al horno', 'cena', '🥒', 26, 'horno', 385, 28, 'whole', true,
    [['calabacin', 200], ['atun_lata', 85], ['tomate_frito', 65], ['queso_rallado', 35], ['aceite_oliva', 6]],
    [
      ['Parte el calabacín por la mitad, haz cortes en la pulpa y asa 15 minutos a 200 ºC.', 'horno', 900],
      ['Mezcla el atún con tomate frito, cubre los calabacines y añade mozzarella.', 'sin_fuego'],
      ['Gratina 8 minutos a 200 ºC.', 'horno', 480],
    ],
  ],
  [
    'hor_cen_fajitas_gratinadas', 'Enchiladas rápidas de pollo y queso gratinadas al horno', 'cena', '🌯', 16, 'horno', 475, 32, 'sauce', true,
    [['tortillas_trigo', 2], ['pechuga_pollo', 120], ['tomate_frito', 80], ['queso_rallado', 40]],
    [
      ['Corta la pechuga en daditos minúsculos, mézclala con la mitad del tomate frito y rellena las tortillas enrollándolas.', 'sin_fuego'],
      ['Coloca los rollos en una fuente, cubre con el resto del tomate y la mozzarella.', 'sin_fuego'],
      ['Hornea 15 minutos a 195 ºC hasta que el pollo esté hecho y el queso dorado.', 'horno', 900],
    ],
  ],
  [
    'hor_cen_champi_rellenos', 'Champiñones asados con jamón serrano y queso al horno', 'cena', '🍄', 18, 'horno', 360, 24, 'whole', false,
    [['champinones', 180], ['jamon_serrano', 45], ['queso_crema', 50], ['pan_tostado', 35], ['aceite_oliva', 5]],
    [
      ['Dispón los champiñones en una fuente con aceite, reparte el queso crema y el jamón picado por encima.', 'sin_fuego'],
      ['Hornea 15 minutos a 195 ºC hasta que estén tiernos y dorados.', 'horno', 900],
      ['Sirve con tostas crujientes.', 'sin_fuego'],
    ],
  ],
  [
    'hor_cen_brocoli_queso', 'Gratinado de brócoli con huevo y parmesano al horno', 'cena', '🥦', 22, 'horno', 380, 25, 'whole', true,
    [['brocoli', 180], ['huevos', 2], ['nata_cocinar', 60], ['queso_parmesano', 25], ['sal', 2]],
    [
      ['Corta el brócoli en ramilletes pequeños y colócalos en una fuente de horno.', 'sin_fuego'],
      ['Bate los huevos con nata, sal y parmesano y viértelo sobre el brócoli.', 'sin_fuego'],
      ['Hornea 20 minutos a 190 ºC hasta cuajar y gratinar.', 'horno', 1200],
    ],
  ],
  [
    'hor_cen_pollo_parmesano', 'Filetes de pollo gratinados con tomate y queso al horno', 'cena', '🍗', 20, 'horno', 455, 42, 'sauce', true,
    [['pechuga_pollo', 160], ['tomate_frito', 80], ['queso_rallado', 40], ['aceite_oliva', 5], ['sal', 2]],
    [
      ['Coloca los filetes de pollo en una fuente con unas gotas de aceite, cubre con tomate frito y mozzarella.', 'sin_fuego'],
      ['Hornea a 195 ºC durante 18 minutos hasta que el pollo esté jugoso y el queso fundido.', 'horno', 1080],
    ],
  ],
];

// =========================================================================
// 3. EXCLUSIVAS MICROONDAS — 24 RECETAS 100% SOLO MICROONDAS
// =========================================================================
const MICROONDAS_ROWS: CompactRecipe[] = [
  // DESAYUNOS MICROONDAS (6)
  [
    'mic_des_mugcake_platano', 'Bizcocho en taza (mugcake) de plátano, avena y cacao', 'desayuno', '☕', 5, 'microondas', 370, 14, 'none', false,
    [['platano', 1], ['copos_avena', 40], ['huevos', 1], ['cacao_puro', 8], ['leche', 40]],
    [
      ['Chafa el plátano con tenedor dentro de una taza grande apta para microondas.', 'sin_fuego'],
      ['Añade el huevo, la avena, el cacao y la leche; mezcla bien con el tenedor.', 'sin_fuego'],
      ['Cocina en el microondas a máxima potencia durante 2 minutos y medio hasta que suba esponjoso.', 'microondas', 150],
    ],
  ],
  [
    'mic_des_porridge_manzana', 'Porridge caliente de manzana, canela y nueces al micro', 'desayuno', '🥣', 6, 'microondas', 385, 11, 'none', false,
    [['copos_avena', 50], ['leche', 200], ['manzana', 0.5], ['nueces', 15], ['canela', 2]],
    [
      ['Pon la avena, la leche, la manzana en daditos y la canela en un bol hondo.', 'sin_fuego'],
      ['Calienta en el microondas 2 minutos y medio removiendo a mitad para una crema suave.', 'microondas', 150],
      ['Reparte las nueces por encima y sirve templado.', 'sin_fuego'],
    ],
  ],
  [
    'mic_des_huevos_taza', 'Huevos revueltos cremosos en taza al microondas', 'desayuno', '🥚', 4, 'microondas', 340, 21, 'none', false,
    [['huevos', 2], ['queso_rallado', 25], ['jamon_york', 40], ['pan_integral', 45]],
    [
      ['Bate los huevos en una taza engrasada con el jamón picado, el queso y una pizca de sal.', 'sin_fuego'],
      ['Cocina en el microondas 45 segundos, remueve con tenedor y cocina 45 segundos más hasta cuajar jugoso.', 'microondas', 90],
      ['Acompaña con el pan integral.', 'sin_fuego'],
    ],
  ],
  [
    'mic_des_manzana_compota', 'Compota exprés de manzana y yogur al microondas', 'desayuno', '🍎', 6, 'microondas', 325, 11, 'none', true,
    [['manzana', 1], ['canela', 2], ['yogur_griego', 125], ['copos_avena', 30], ['miel', 8]],
    [
      ['Pela y corta la manzana en dados pequeños en un bol con 2 cucharadas de agua y canela.', 'sin_fuego'],
      ['Tapa y cocina en el microondas 3 minutos y medio hasta que quede blandita.', 'microondas', 210],
      ['Sirve tibia sobre el yogur griego con copos de avena y miel.', 'sin_fuego'],
    ],
  ],
  [
    'mic_des_porridge_cacao', 'Gachas de avena, cacao puro y crema de cacahuete al micro', 'desayuno', '🍫', 5, 'microondas', 415, 15, 'none', false,
    [['copos_avena', 50], ['bebida_avena', 200], ['cacao_puro', 10], ['crema_cacahuete', 15]],
    [
      ['Mezcla la avena, bebida de avena y cacao en un bol apto para microondas.', 'sin_fuego'],
      ['Cocina 2 minutos a potencia máxima, remueve y deja reposar 1 minuto.', 'microondas', 120],
      ['Corona con la cucharada de crema de cacahuete para que se funda con el calor.', 'sin_fuego'],
    ],
  ],
  [
    'mic_des_taza_avena_frutos', 'Porridge templado de frutos rojos y miel al micro', 'desayuno', '🍓', 5, 'microondas', 350, 12, 'none', false,
    [['copos_avena', 45], ['leche', 180], ['frutos_rojos', 70], ['miel', 10]],
    [
      ['Pon la avena, la leche y los frutos rojos en un bol hondo.', 'sin_fuego'],
      ['Calienta 2 minutos y medio en el microondas removiendo a mitad.', 'microondas', 150],
      ['Añade la miel y mezcla bien antes de servir.', 'sin_fuego'],
    ],
  ],

  // COMIDAS MICROONDAS (10)
  [
    'mic_com_pastel_atun', 'Pastel rápido de atún y huevo al microondas', 'comida', '🥧', 10, 'microondas', 470, 36, 'sauce', true,
    [['atun_lata', 110], ['huevos', 2], ['tomate_frito', 90], ['queso_crema', 40], ['pan_tostado', 40]],
    [
      ['Mezcla en un bol apto para microondas el atún escurrido, los huevos batidos, el tomate frito y el queso crema.', 'sin_fuego'],
      ['Tapa con plato o tapa apta y cocina en el microondas a 800W durante 6 minutos y medio.', 'microondas', 390],
      ['Deja reposar 2 minutos antes de desmoldar y acompaña con tostas; ideal para tupper.', 'sin_fuego'],
    ],
  ],
  [
    'mic_com_patata_rellena_atun', 'Patata asada exprés rellena de atún y queso al micro', 'comida', '🥔', 12, 'microondas', 495, 31, 'sauce', true,
    [['patatas', 260], ['atun_lata', 90], ['queso_rallado', 40], ['tomate_frito', 60], ['aceite_oliva', 5]],
    [
      ['Lava la patata, pínchala varias veces con un tenedor y cocínala en el microondas 8 minutos dándole la vuelta a mitad.', 'microondas', 480],
      ['Ábrela por la mitad, ahueca un poco la pulpa y mézclala con el atún, tomate frito y aceite.', 'sin_fuego'],
      ['Rellena de nuevo, cubre con queso rallado y funde 1 minuto más en el microondas.', 'microondas', 60],
    ],
  ],
  [
    'mic_com_merluza_vapor', 'Merluza al vapor con patata y pimentón al microondas', 'comida', '🐟', 12, 'microondas', 435, 35, 'none', true,
    [['merluza_fresca', 160], ['patatas', 180], ['aceite_oliva', 10], ['pimenton', 2], ['limon', 0.5], ['sal', 2]],
    [
      ['Corta las patatas en láminas muy finas, ponlas en un recipiente con tapa apto para microondas con 2 cucharadas de agua y sal.', 'sin_fuego'],
      ['Cocina las patatas tapadas 6 minutos en el microondas a máxima potencia.', 'microondas', 360],
      ['Coloca encima la merluza con limón, aceite y pimentón y cocina tapado 3 minutos y medio más.', 'microondas', 210],
    ],
  ],
  [
    'mic_com_pollo_limon_vapor', 'Pollo jugoso al limón con boniato al vapor en micro', 'comida', '🍋', 13, 'microondas', 475, 41, 'none', true,
    [['pechuga_pollo', 160], ['boniato', 180], ['limon', 0.5], ['aceite_oliva', 8], ['pimenton', 2], ['sal', 2]],
    [
      ['Corta el boniato en dados pequeños y cocínalo tapado en el microondas 5 minutos con 2 cucharadas de agua.', 'microondas', 300],
      ['Añade el pollo en tiras finas adobado con limón, aceite, pimentón y sal.', 'sin_fuego'],
      ['Tapa y cocina 4 minutos y medio más en el microondas removiendo a mitad.', 'microondas', 270],
    ],
  ],
  [
    'mic_com_lentejas_pavo', 'Lentejas exprés con pavo y pimentón al microondas', 'comida', '🍲', 8, 'microondas', 460, 32, 'sauce', true,
    [['lentejas_bote', 200], ['pavo_lonchas', 80], ['tomate_frito', 70], ['caldo_verduras', 120], ['pimenton', 2]],
    [
      ['Enjuaga las lentejas cocidas y ponlas en un bol hondo apto para microondas con el caldo, tomate frito, pavo picado y pimentón.', 'sin_fuego'],
      ['Tapa y cocina 5 minutos a máxima potencia removiendo a mitad para ligar el caldo.', 'microondas', 300],
      ['Deja reposar 2 minutos para que espese y sirve o guarda en tupper.', 'sin_fuego'],
    ],
  ],
  [
    'mic_com_garbanzos_huevo', 'Garbanzos con tomate casero y huevo cuajado al micro', 'comida', '🫘', 9, 'microondas', 485, 25, 'sauce', true,
    [['garbanzos_bote', 200], ['tomate_frito', 100], ['huevos', 1], ['aceite_oliva', 8], ['pimenton', 2]],
    [
      ['Escurre los garbanzos y mézclalos en un bol apto con tomate frito, aceite y pimentón.', 'sin_fuego'],
      ['Calienta tapado 3 minutos en el microondas.', 'microondas', 180],
      ['Haz un hueco, casca el huevo, pincha suavemente la yema con un palillo, tapa y cocina 1 minuto y medio más.', 'microondas', 90],
    ],
  ],
  [
    'mic_com_salmon_vapor_boniato', 'Salmón al vapor con boniato tierno al microondas', 'comida', '🐟', 11, 'microondas', 525, 33, 'none', true,
    [['salmon_fresco', 150], ['boniato', 180], ['limon', 0.5], ['aceite_oliva', 8], ['sal', 2]],
    [
      ['Corta el boniato en cubos pequeños y cocina tapado 6 minutos en el microondas con un chorrito de agua.', 'microondas', 360],
      ['Coloca el lomo de salmón encima con limón, sal y aceite y cocina tapado 3 minutos y medio.', 'microondas', 210],
    ],
  ],
  [
    'mic_com_noquis_queso', 'Ñoquis cremosos con nata, jamón y parmesano al micro', 'comida', '🍝', 8, 'microondas', 555, 24, 'none', true,
    [['noquis', 160], ['nata_cocinar', 80], ['jamon_york', 60], ['queso_parmesano', 25], ['sal', 1]],
    [
      ['Pon los ñoquis en un bol hondo con la nata ligera, 3 cucharadas de agua, jamón picado y sal.', 'sin_fuego'],
      ['Tapa y cocina 4 minutos y medio en el microondas removiendo a mitad.', 'microondas', 270],
      ['Incorpora el parmesano rallado y mezcla hasta crear una salsa cremosa.', 'sin_fuego'],
    ],
  ],
  [
    'mic_com_alubias_atun', 'Alubias blancas con tomate y atún calientes al micro', 'comida', '🫘', 7, 'microondas', 475, 33, 'sauce', true,
    [['alubias_bote', 200], ['atun_lata', 90], ['tomate_frito', 80], ['aceite_oliva', 8], ['pimenton', 1]],
    [
      ['Enjuaga las alubias y ponlas en un recipiente apto con el tomate frito, pimentón y aceite.', 'sin_fuego'],
      ['Calienta tapado 3 minutos y medio en el microondas.', 'microondas', 210],
      ['Añade el atún escurrido, remueve y calienta 1 minuto más.', 'microondas', 60],
    ],
  ],
  [
    'mic_com_bacalao_vapor', 'Bacalao al vapor con patata gallega al microondas', 'comida', '🐠', 12, 'microondas', 450, 35, 'none', true,
    [['bacalao_lomo', 150], ['patatas', 180], ['aceite_oliva', 10], ['pimenton', 3], ['sal', 1]],
    [
      ['Corta las patatas en rodajas finas y cocínalas tapadas 6 minutos en el microondas con 2 cucharadas de agua.', 'microondas', 360],
      ['Coloca el bacalao encima, tapa y cocina 3 minutos y medio más.', 'microondas', 210],
      ['Aliña al sacar con aceite de oliva virgen extra y pimentón dulce.', 'sin_fuego'],
    ],
  ],

  // CENAS MICROONDAS (8)
  [
    'mic_cen_tortilla_francesa', 'Tortilla francesa jugosa de pavo y queso al micro', 'cena', '🍳', 5, 'microondas', 360, 29, 'none', false,
    [['huevos', 2], ['pavo_lonchas', 60], ['queso_rallado', 30], ['sal', 1]],
    [
      ['Bate los huevos en un plato hondo engrasado con el pavo picado, queso y sal.', 'sin_fuego'],
      ['Cocina en el microondas 2 minutos a 800W (comprobando a los 90 segundos).', 'microondas', 120],
      ['Dobla por la mitad y sirve al instante.', 'sin_fuego'],
    ],
  ],
  [
    'mic_cen_sopa_fideos_huevo', 'Sopa caliente de fideos y huevo escalfado al micro', 'cena', '🍜', 9, 'microondas', 350, 16, 'none', false,
    [['caldo_pollo', 350], ['fideos_sopa', 50], ['huevos', 1], ['jamon_serrano', 25]],
    [
      ['Calienta el caldo de pollo con los fideos en un bol grande 5 minutos en el microondas.', 'microondas', 300],
      ['Añade el jamón picado, casca el huevo dentro pinchando la yema y cocina 1 minuto y medio más.', 'microondas', 90],
    ],
  ],
  [
    'mic_cen_pastel_calabacin', 'Flan salado de calabacín y queso al microondas', 'cena', '🥒', 10, 'microondas', 365, 22, 'whole', true,
    [['calabacin', 160], ['huevos', 2], ['queso_crema', 45], ['jamon_york', 50], ['sal', 1]],
    [
      ['Ralla o pica muy fino el calabacín y cocínalo tapado 3 minutos en el microondas.', 'microondas', 180],
      ['Mezcla con los huevos batidos, queso crema, jamón picado y sal; cocina tapado 4 minutos más.', 'microondas', 240],
    ],
  ],
  [
    'mic_cen_fajita_fundida', 'Quesadilla enrollada de pavo y mozzarella al micro', 'cena', '🌯', 4, 'microondas', 395, 26, 'sauce', false,
    [['tortillas_trigo', 2], ['pavo_lonchas', 70], ['queso_rallado', 40], ['tomate_frito', 30]],
    [
      ['Extiende las tortillas, unta tomate frito, pon el pavo y la mozzarella y enrolla.', 'sin_fuego'],
      ['Calienta 1 minuto y medio en el microondas hasta fundir por completo el queso.', 'microondas', 90],
    ],
  ],
  [
    'mic_cen_revuelto_champi', 'Revuelto exprés de champiñones y jamón al micro', 'cena', '🍄', 8, 'microondas', 340, 24, 'whole', false,
    [['champinones', 140], ['huevos', 2], ['jamon_serrano', 35], ['aceite_oliva', 5]],
    [
      ['Cocina los champiñones laminados con aceite tapados 3 minutos en el microondas y escurre el agua.', 'microondas', 180],
      ['Añade los huevos batidos y el jamón; cocina 1 minuto y medio removiendo a mitad.', 'microondas', 90],
    ],
  ],
  [
    'mic_cen_berenjena_micro', 'Berenjena tierna con tomate y queso al microondas', 'cena', '🍆', 10, 'microondas', 350, 18, 'whole', true,
    [['berenjena', 200], ['tomate_frito', 75], ['queso_rallado', 45], ['atun_lata', 60]],
    [
      ['Parte la berenjena por la mitad con cortes en rejilla, tapa y cocina 6 minutos en el microondas.', 'microondas', 360],
      ['Cubre con atún, tomate frito y mozzarella y calienta 2 minutos más hasta fundir.', 'microondas', 120],
    ],
  ],
  [
    'mic_cen_merluza_curry', 'Merluza al curry y leche de coco al microondas', 'cena', '🍛', 9, 'microondas', 390, 33, 'sauce', true,
    [['merluza_fresca', 160], ['leche_coco', 80], ['curry', 2], ['guisantes_cong', 60], ['sal', 2]],
    [
      ['Coloca la merluza, los guisantes, la leche de coco, curry y sal en un recipiente con tapa apto para microondas.', 'sin_fuego'],
      ['Cocina tapado 5 minutos a máxima potencia y deja reposar 2 minutos.', 'microondas', 300],
    ],
  ],
  [
    'mic_cen_huevos_tomate_micro', 'Huevos en salsa de tomate y atún al microondas', 'cena', '🍅', 6, 'microondas', 375, 31, 'sauce', false,
    [['huevos', 2], ['tomate_frito', 90], ['atun_lata', 60], ['pan_tostado', 30]],
    [
      ['Pon el tomate frito y el atún en un bol y calienta 1 minuto y medio.', 'microondas', 90],
      ['Casca los huevos, pincha la yema, tapa y cocina 2 minutos más hasta cuajar.', 'microondas', 120],
      ['Acompaña con tostas crujientes.', 'sin_fuego'],
    ],
  ],
];

// =========================================================================
// 4. EXCLUSIVAS OLLA — 22 RECETAS 100% SOLO OLLA
// =========================================================================
const OLLA_ROWS: CompactRecipe[] = [
  // DESAYUNOS OLLA (6)
  [
    'oll_des_gachas_avena', 'Gachas tradicionales en cazo con canela y plátano', 'desayuno', '🥣', 8, 'olla', 380, 13, 'none', true,
    [['copos_avena', 55], ['leche', 220], ['platano', 0.5], ['canela', 2], ['miel', 8]],
    [
      ['Pon la leche, los copos de avena y la canela en un cazo u olla pequeña.', 'sin_fuego'],
      ['Cuece a fuego suave 5 minutos removiendo constantemente hasta espesar cremoso.', 'olla', 300],
      ['Sirve con rodajas de plátano y un hilo de miel.', 'sin_fuego'],
    ],
  ],
  [
    'oll_des_compota_manzana', 'Compota casera de manzana con yogur y nueces', 'desayuno', '🍎', 14, 'olla', 355, 11, 'none', true,
    [['manzana', 1], ['canela', 2], ['yogur_griego', 125], ['nueces', 20]],
    [
      ['Pela y trocea la manzana; ponla en la olla con 3 cucharadas de agua y canela.', 'sin_fuego'],
      ['Cuece tapado a fuego medio 10 minutos hasta poder chafarla suavemente.', 'olla', 600],
      ['Sirve sobre yogur griego con nueces picadas.', 'sin_fuego'],
    ],
  ],
  [
    'oll_des_huevos_cocidos_pan', 'Huevos mollet cocidos con pan rústico y tomate', 'desayuno', '🥚', 10, 'olla', 365, 19, 'sauce', true,
    [['huevos', 2], ['pan_barra', 0.5], ['tomate_triturado', 60], ['aceite_oliva', 8]],
    [
      ['Hierve agua en la olla y cuece los huevos exactamente 6 minutos y medio para yema cremosa.', 'olla', 390],
      ['Refresca en agua fría, pela y sirve sobre el pan con tomate triturado y aceite.', 'sin_fuego'],
    ],
  ],
  [
    'oll_des_arroz_leche_fit', 'Arroz cremoso con leche, canela y manzana en olla', 'desayuno', '🍚', 18, 'olla', 395, 11, 'none', true,
    [['arroz_redondo', 45], ['leche', 240], ['canela', 2], ['miel', 10], ['manzana', 0.5]],
    [
      ['Pon el arroz lavado, la leche y la canela en la olla a fuego suave.', 'sin_fuego'],
      ['Cuece 16 minutos removiendo a menudo hasta que quede meloso.', 'olla', 960],
      ['Endulza con miel y añade daditos de manzana; ideal para preparar varias raciones.', 'sin_fuego'],
    ],
  ],
  [
    'oll_des_porridge_cacao_olla', 'Gachas de chocolate y almendras en olla', 'desayuno', '🍫', 8, 'olla', 390, 14, 'none', true,
    [['copos_avena', 50], ['bebida_avena', 220], ['cacao_puro', 10], ['almendras', 15], ['miel', 8]],
    [
      ['Cuece la avena con bebida de avena y cacao puro en la olla durante 5 minutos sin dejar de remover.', 'olla', 300],
      ['Sirve con miel y almendras picadas.', 'sin_fuego'],
    ],
  ],
  [
    'oll_des_porridge_frutos', 'Gachas cremosas con frutos rojos en olla', 'desayuno', '🫐', 8, 'olla', 355, 12, 'none', true,
    [['copos_avena', 50], ['leche', 200], ['frutos_rojos', 70], ['miel', 8]],
    [
      ['Cuece la avena con la leche y los frutos rojos en la olla 6 minutos hasta teñirse de morado.', 'olla', 360],
      ['Termina con un hilo de miel y sirve templado.', 'sin_fuego'],
    ],
  ],

  // COMIDAS OLLA (10)
  [
    'oll_com_lentejas_abuela', 'Lentejas estofadas tradicionales en olla', 'comida', '🍲', 22, 'olla', 490, 24, 'whole', true,
    [['lentejas_bote', 220], ['patatas', 130], ['zanahoria', 70], ['cebolla', 50], ['tomate_triturado', 60], ['pimenton', 2], ['aceite_oliva', 10]],
    [
      ['Pica cebolla, zanahoria y patata en dados pequeños y rehógalos en la olla con aceite y pimentón 4 minutos.', 'olla', 240],
      ['Añade el tomate triturado, las lentejas enjuagadas y agua o caldo hasta cubrir.', 'sin_fuego'],
      ['Cuece a fuego medio 15 minutos hasta que la patata esté tierna y el caldo espeso; perfecto para tuppers.', 'olla', 900],
    ],
  ],
  [
    'oll_com_marmitako_salmon', 'Marmitako exprés de salmón y patata en olla', 'comida', '🍲', 25, 'olla', 535, 33, 'sauce', true,
    [['salmon_fresco', 150], ['patatas', 200], ['tomate_triturado', 80], ['caldo_verduras', 220], ['pimenton', 3], ['aceite_oliva', 10]],
    [
      ['Chasca las patatas en trozos medianos y rehógalas en la olla con aceite, pimentón y tomate triturado 3 minutos.', 'olla', 180],
      ['Cubre con caldo de verduras y cuece 16 minutos hasta ablandar la patata.', 'olla', 960],
      ['Añade el salmón en dados, apaga casi el fuego y cuece 3 minutos suaves para que quede jugoso.', 'olla', 180],
    ],
  ],
  [
    'oll_com_pollo_guisado_patata', 'Guiso casero de pollo con patatas y guisantes en olla', 'comida', '🍗', 28, 'olla', 540, 41, 'none', true,
    [['contramuslo', 175], ['patatas', 180], ['guisantes_cong', 70], ['caldo_pollo', 200], ['tomate_frito', 60], ['aceite_oliva', 10]],
    [
      ['Dora el pollo troceado en la olla con aceite de oliva durante 5 minutos.', 'olla', 300],
      ['Añade las patatas chascadas, el tomate frito y el caldo de pollo; cuece tapado 16 minutos.', 'olla', 960],
      ['Incorpora los guisantes los últimos 5 minutos y sirve o guarda en tuppers.', 'olla', 300],
    ],
  ],
  [
    'oll_com_alubias_almeja_merluza', 'Potaje de alubias blancas con merluza en olla', 'comida', '🫘', 20, 'olla', 490, 38, 'sauce', true,
    [['alubias_bote', 210], ['merluza_fresca', 140], ['tomate_triturado', 70], ['caldo_verduras', 200], ['pimenton', 2], ['aceite_oliva', 10]],
    [
      ['Calienta el aceite en la olla, añade el tomate triturado y el pimentón y sofríe 3 minutos.', 'olla', 180],
      ['Incorpora las alubias enjuagadas y el caldo; cuece 10 minutos a fuego medio.', 'olla', 600],
      ['Añade la merluza troceada y cuece 4 minutos suaves sin remover demasiado.', 'olla', 240],
    ],
  ],
  [
    'oll_com_arroz_caldoso_pollo', 'Arroz caldoso de pollo y pimentón en olla', 'comida', '🍚', 24, 'olla', 540, 37, 'sauce', true,
    [['arroz_redondo', 90], ['pechuga_pollo', 150], ['caldo_pollo', 340], ['tomate_triturado', 60], ['pimenton', 2], ['aceite_oliva', 10]],
    [
      ['Dora el pollo en dados en la olla con aceite 4 minutos y añade el tomate y pimentón.', 'olla', 240],
      ['Incorpora el arroz, nacara 1 minuto y vierte el caldo caliente.', 'olla', 60],
      ['Cuece 16 minutos a fuego medio hasta que el arroz esté en su punto y meloso.', 'olla', 960],
    ],
  ],
  [
    'oll_com_garbanzos_bacalao', 'Potaje clásico de garbanzos con bacalao y espinacas', 'comida', '🍲', 22, 'olla', 505, 37, 'whole', true,
    [['garbanzos_bote', 200], ['bacalao_lomo', 130], ['espinacas', 60], ['caldo_verduras', 220], ['pimenton', 2], ['aceite_oliva', 10]],
    [
      ['Rehoga el pimentón en la olla con aceite, añade los garbanzos enjuagados y el caldo.', 'olla', 120],
      ['Cuece 12 minutos a fuego medio para ligar el potaje.', 'olla', 720],
      ['Añade el bacalao en trozos y las espinacas y cuece 4 minutos más.', 'olla', 240],
    ],
  ],
  [
    'oll_com_estofado_ternera', 'Estofado tierno de ternera con patatas en olla', 'comida', '🥘', 38, 'olla', 570, 38, 'sauce', true,
    [['ternera_guisar', 160], ['patatas', 180], ['tomate_triturado', 80], ['caldo_pollo', 240], ['aceite_oliva', 10], ['sal', 2]],
    [
      ['Sella los dados de ternera en la olla con aceite bien caliente durante 5 minutos.', 'olla', 300],
      ['Añade el tomate triturado y el caldo; cuece tapado (o en olla express) 22 minutos hasta enternecer.', 'olla', 1320],
      ['Añade las patatas chascadas y cuece 12 minutos más hasta espesar la salsa.', 'olla', 720],
    ],
  ],
  [
    'oll_com_macarrones_una_olla', 'Macarrones one-pot con carne picada y tomate en olla', 'comida', '🍝', 20, 'olla', 580, 33, 'sauce', true,
    [['macarrones', 95], ['carne_picada', 110], ['tomate_frito', 110], ['caldo_pollo', 240], ['queso_rallado', 25]],
    [
      ['Dora la carne picada en la olla 4 minutos con una pizca de sal.', 'olla', 240],
      ['Añade los macarrones crudos, el tomate frito y el caldo caliente; remueve bien.', 'sin_fuego'],
      ['Cuece tapado 12 minutos removiendo un par de veces hasta que la pasta absorba la salsa y remata con queso.', 'olla', 720],
    ],
  ],
  [
    'oll_com_lomo_salsa_olla', 'Guiso de lomo de cerdo en salsa de tomate y patatas', 'comida', '🍖', 26, 'olla', 540, 37, 'sauce', true,
    [['lomo_cerdo', 160], ['patatas', 170], ['tomate_frito', 100], ['caldo_pollo', 160], ['aceite_oliva', 8]],
    [
      ['Dora el lomo en dados en la olla con aceite 4 minutos.', 'olla', 240],
      ['Agrega las patatas, el tomate frito y el caldo; cuece tapado 18 minutos hasta que todo esté tierno.', 'olla', 1080],
    ],
  ],
  [
    'oll_com_arroz_curry_garbanzos', 'Arroz meloso al curry con garbanzos y coco en olla', 'comida', '🍛', 22, 'olla', 530, 19, 'sauce', true,
    [['arroz_basmati', 85], ['garbanzos_bote', 140], ['leche_coco', 110], ['caldo_verduras', 180], ['curry', 3]],
    [
      ['Tuesta el curry 30 segundos en la olla y añade el arroz, los garbanzos, la leche de coco y el caldo.', 'olla', 60],
      ['Cuece a fuego medio-bajo 15 minutos tapado hasta que quede cremoso y aromático.', 'olla', 900],
    ],
  ],

  // CENAS OLLA (6)
  [
    'oll_cen_sopa_pollo_fideos', 'Sopa reconfortante de pollo, fideos y huevo en olla', 'cena', '🍜', 15, 'olla', 385, 28, 'none', true,
    [['caldo_pollo', 400], ['fideos_sopa', 55], ['pechuga_pollo', 90], ['huevos', 1]],
    [
      ['Cuece la pechuga troceada pequeña en el caldo de pollo en la olla durante 7 minutos.', 'olla', 420],
      ['Añade los fideos y cuece 4 minutos más.', 'olla', 240],
      ['Casca el huevo en el caldo hirviendo, remueve suavemente 1 minuto para hacer hilos y sirve.', 'olla', 60],
    ],
  ],
  [
    'oll_cen_patatas_riojana', 'Patatas guisadas con jamón y pimentón en olla', 'cena', '🍲', 22, 'olla', 420, 17, 'none', true,
    [['patatas', 220], ['jamon_serrano', 45], ['caldo_pollo', 250], ['pimenton', 3], ['aceite_oliva', 8]],
    [
      ['Rehoga el jamón y las patatas chascadas en la olla con aceite y pimentón 2 minutos.', 'olla', 120],
      ['Cubre con caldo y cuece 17 minutos a fuego medio hasta que el caldo quede espesito.', 'olla', 1020],
    ],
  ],
  [
    'oll_cen_merluza_sopa', 'Caldereta ligera de merluza y guisantes en olla', 'cena', '🐟', 18, 'olla', 380, 35, 'sauce', true,
    [['merluza_fresca', 160], ['patatas', 130], ['guisantes_cong', 60], ['caldo_verduras', 250], ['aceite_oliva', 8]],
    [
      ['Cuece las patatas en láminas con el caldo y aceite 11 minutos en la olla.', 'olla', 660],
      ['Añade la merluza y los guisantes y cuece 5 minutos más a fuego suave.', 'olla', 300],
    ],
  ],
  [
    'oll_cen_sopa_ajo', 'Sopa castellana rápida de pan, jamón y huevo en olla', 'cena', '🥣', 14, 'olla', 395, 20, 'none', false,
    [['caldo_pollo', 380], ['pan_barra', 0.4], ['jamon_serrano', 35], ['huevos', 1], ['pimenton', 2], ['aceite_oliva', 8]],
    [
      ['Rehoga el pan troceado y el jamón en la olla con aceite y pimentón 2 minutos.', 'olla', 120],
      ['Vierte el caldo, cuece 8 minutos y escalfa el huevo 2 minutos antes de servir.', 'olla', 600],
    ],
  ],
  [
    'oll_cen_alubias_espinacas', 'Caldito suave de alubias, espinacas y huevo en olla', 'cena', '🍲', 14, 'olla', 405, 23, 'whole', true,
    [['alubias_bote', 170], ['espinacas', 60], ['caldo_verduras', 250], ['huevos', 1], ['aceite_oliva', 6]],
    [
      ['Cuece las alubias enjuagadas en el caldo de verduras 8 minutos en la olla.', 'olla', 480],
      ['Añade las espinacas y escalfa el huevo 3 minutos más hasta cuajar.', 'olla', 180],
    ],
  ],
  [
    'oll_cen_arroz_sopa_gambas', 'Arroz caldosito ligero de gambas en olla', 'cena', '🍤', 18, 'olla', 415, 25, 'sauce', true,
    [['arroz_redondo', 70], ['gambas_peladas', 100], ['caldo_verduras', 320], ['tomate_triturado', 50], ['aceite_oliva', 8]],
    [
      ['Sofríe el tomate en la olla 2 minutos, añade el arroz y el caldo caliente y cuece 14 minutos.', 'olla', 840],
      ['Incorpora las gambas los últimos 2 minutos para que queden tiernas.', 'olla', 120],
    ],
  ],
];

// =========================================================================
// 5. EXCLUSIVAS INDUCCIÓN / VITROCERÁMICA (SARTÉN/CAZO EN VITRO) — 26 RECETAS
// =========================================================================
const INDUCCION_ROWS: CompactRecipe[] = [
  // DESAYUNOS INDUCCIÓN (6)
  [
    'ind_des_revuelto_jamon', 'Huevos revueltos con jamón serrano y pan en sartén', 'desayuno', '🍳', 7, 'induccion', 380, 23, 'none', false,
    [['huevos', 2], ['jamon_serrano', 35], ['pan_integral', 55], ['aceite_oliva', 5]],
    [
      ['Calienta la sartén en la vitro con unas gotas de aceite y saltea el jamón 1 minuto.', 'induccion', 60],
      ['Añade los huevos batidos y cuaja a fuego suave removiendo 2 minutos para dejarlos jugosos.', 'induccion', 120],
      ['Sirve junto al pan integral.', 'sin_fuego'],
    ],
  ],
  [
    'ind_des_tortilla_queso', 'Tortilla francesa cremosa de queso tierno en sartén', 'desayuno', '🍳', 6, 'induccion', 370, 21, 'none', false,
    [['huevos', 2], ['queso_lonchas', 35], ['pan_barra', 0.4], ['aceite_oliva', 5]],
    [
      ['Bate los huevos con sal en un bol con tenedor.', 'sin_fuego'],
      ['Cuaja en la sartén caliente a fuego medio, coloca el queso en el centro y dobla la tortilla.', 'induccion', 180],
    ],
  ],
  [
    'ind_des_crepe_avena', 'Crepe fina de avena, yogur y fruta en sartén', 'desayuno', '🥞', 9, 'induccion', 365, 16, 'none', false,
    [['copos_avena', 40], ['huevos', 1], ['leche', 70], ['yogur_griego', 60], ['platano', 0.5]],
    [
      ['Mezcla el huevo, leche y copos de avena finos con tenedor y deja reposar 2 minutos.', 'sin_fuego'],
      ['Dora la masa en la sartén engrasada 2 minutos por cada lado en la inducción.', 'induccion', 240],
      ['Rellena con yogur griego y rodajas de plátano.', 'sin_fuego'],
    ],
  ],
  [
    'ind_des_tostada_sarten_huevo', 'Tostada a la sartén con huevo a la plancha y tomate', 'desayuno', '🍞', 7, 'induccion', 385, 18, 'sauce', false,
    [['pan_integral', 60], ['huevos', 1], ['tomate_triturado', 60], ['aceite_oliva', 8]],
    [
      ['Tuesta el pan directamente en la sartén caliente 2 minutos por cada lado.', 'induccion', 180],
      ['En la misma sartén con una gota de aceite, cocina el huevo a la plancha 2 minutos y sirve sobre el pan con tomate.', 'induccion', 120],
    ],
  ],
  [
    'ind_des_torrija_sarten', 'Tostada francesa rápida de canela y miel en sartén', 'desayuno', '🍯', 8, 'induccion', 395, 14, 'none', false,
    [['pan_integral', 65], ['huevos', 1], ['leche', 60], ['canela', 2], ['miel', 10]],
    [
      ['Empapa el pan en huevo batido con leche y canela.', 'sin_fuego'],
      ['Dora en la sartén en la vitro 2 minutos por cada lado y sirve con un hilo de miel.', 'induccion', 240],
    ],
  ],
  [
    'ind_des_revuelto_espinacas', 'Revuelto verde de espinacas y queso fresco en sartén', 'desayuno', '🥬', 7, 'induccion', 345, 22, 'whole', false,
    [['huevos', 2], ['espinacas', 50], ['queso_fresco', 55], ['pan_tostado', 30], ['aceite_oliva', 5]],
    [
      ['Saltea las espinacas en la sartén 1 minuto hasta que pierdan volumen.', 'induccion', 60],
      ['Añade los huevos batidos y el queso fresco en dados y cuaja 2 minutos a fuego medio.', 'induccion', 120],
    ],
  ],

  // COMIDAS INDUCCIÓN (12)
  [
    'ind_com_pollo_ajillo', 'Pollo al ajillo tradicional con patatas en sartén', 'comida', '🍗', 22, 'induccion', 535, 42, 'none', true,
    [['contramuslo', 175], ['patatas', 170], ['ajo', 0.5], ['aceite_oliva', 12], ['sal', 2]],
    [
      ['Dora las patatas en dados finos en sartén tapada a fuego medio-bajo 10 minutos y resérvalas.', 'induccion', 600],
      ['Saltea los ajos laminados y el pollo troceado en la sartén 10 minutos hasta dorar bien.', 'induccion', 600],
      ['Mezcla de nuevo con las patatas 2 minutos y sirve o guarda en tuppers.', 'induccion', 120],
    ],
  ],
  [
    'ind_com_noquis_sarten_pollo', 'Ñoquis salteados en sartén con pollo y nata', 'comida', '🍝', 15, 'induccion', 570, 36, 'none', true,
    [['noquis', 150], ['pechuga_pollo', 140], ['nata_cocinar', 80], ['queso_parmesano', 20], ['aceite_oliva', 8]],
    [
      ['Dora el pollo en tiras en la sartén con aceite 5 minutos.', 'induccion', 300],
      ['Añade los ñoquis directamente con 3 cucharadas de agua y saltea 5 minutos hasta dorar ligeramente.', 'induccion', 300],
      ['Vierte la nata ligera y el parmesano y cocina 3 minutos hasta envolverlo todo.', 'induccion', 180],
    ],
  ],
  [
    'ind_com_fajitas_ternera', 'Salteado estilo fajita de carne, pimientos y tortillas', 'comida', '🌮', 16, 'induccion', 560, 34, 'whole', true,
    [['carne_picada', 140], ['pimiento_rojo', 80], ['pimiento_verde', 70], ['tortillas_trigo', 2], ['tomate_frito', 50], ['aceite_oliva', 8]],
    [
      ['Saltea los pimientos en tiras en la sartén 5 minutos a fuego vivo.', 'induccion', 300],
      ['Añade la carne picada y el tomate frito y cocina 6 minutos más.', 'induccion', 360],
      ['Calienta las tortillas 30 segundos en la sartén y sirve rellenas.', 'induccion', 60],
    ],
  ],
  [
    'ind_com_garbanzos_atun_tomate', 'Salteado de garbanzos con tomate, atún y pimentón', 'comida', '🫘', 12, 'induccion', 485, 33, 'sauce', true,
    [['garbanzos_bote', 200], ['atun_lata', 90], ['tomate_frito', 90], ['pimenton', 2], ['aceite_oliva', 8]],
    [
      ['Saltea los garbanzos escurridos en la sartén con aceite y pimentón 3 minutos.', 'induccion', 180],
      ['Añade el tomate frito y el atún escurrido y cocina 5 minutos a fuego suave.', 'induccion', 300],
    ],
  ],
  [
    'ind_com_lomo_champinones', 'Lomo en salsa cremosa de champiñones en sartén', 'comida', '🍄', 18, 'induccion', 525, 38, 'whole', true,
    [['lomo_cerdo', 160], ['champinones', 120], ['nata_cocinar', 85], ['patatas', 130], ['aceite_oliva', 10]],
    [
      ['Dora la cinta de lomo en tiras en la sartén 4 minutos y retira a un plato.', 'induccion', 240],
      ['Saltea los champiñones y patatas en láminas muy finas 9 minutos tapado.', 'induccion', 540],
      ['Vuelve a añadir el lomo y la nata ligera y cocina 4 minutos hasta espesar.', 'induccion', 240],
    ],
  ],
  [
    'ind_com_albondigas_sarten', 'Albóndigas en sartén con salsa de tomate y guisantes', 'comida', '🧆', 18, 'induccion', 540, 32, 'sauce', true,
    [['albondigas', 165], ['tomate_frito', 120], ['guisantes_cong', 70], ['pan_barra', 0.4], ['aceite_oliva', 8]],
    [
      ['Dora las albóndigas en la sartén con aceite 5 minutos girándolas bien.', 'induccion', 300],
      ['Vierte el tomate frito, 4 cucharadas de agua y los guisantes; cocina tapado 10 minutos.', 'induccion', 600],
    ],
  ],
  [
    'ind_com_salmon_soja_sarten', 'Salmón glaseado en soja y miel en sartén con boniato', 'comida', '🐟', 18, 'induccion', 545, 34, 'none', true,
    [['salmon_fresco', 150], ['boniato', 150], ['salsa_soja', 15], ['miel', 10], ['aceite_oliva', 8]],
    [
      ['Saltea el boniato en cubos muy pequeños en sartén tapada 10 minutos con aceite.', 'induccion', 600],
      ['Dora el salmón 3 minutos por lado, añade soja y miel y glasea 1 minuto.', 'induccion', 420],
    ],
  ],
  [
    'ind_com_lentejas_salteadas', 'Salteado proteico de lentejas, pavo y tomate en sartén', 'comida', '🍲', 12, 'induccion', 475, 36, 'sauce', true,
    [['lentejas_bote', 200], ['pechuga_pavo', 120], ['tomate_frito', 80], ['pimenton', 2], ['aceite_oliva', 8]],
    [
      ['Dora el pavo en dados en la sartén con aceite y pimentón 5 minutos.', 'induccion', 300],
      ['Añade las lentejas enjuagadas y el tomate frito y cocina 5 minutos integrando sabores.', 'induccion', 300],
    ],
  ],
  [
    'ind_com_noquis_bolonesa', 'Ñoquis a la boloñesa exprés en sartén', 'comida', '🍝', 15, 'induccion', 585, 32, 'sauce', true,
    [['noquis', 150], ['carne_picada', 120], ['tomate_frito', 110], ['queso_parmesano', 20], ['aceite_oliva', 5]],
    [
      ['Dora la carne picada en la sartén 5 minutos rompiendo los grumos.', 'induccion', 300],
      ['Añade el tomate frito, los ñoquis y 3 cucharadas de agua; cocina tapado 6 minutos removiendo.', 'induccion', 360],
      ['Termina con parmesano rallado.', 'sin_fuego'],
    ],
  ],
  [
    'ind_com_bacalao_tomate_sarten', 'Bacalao encebollado con tomate en sartén', 'comida', '🐠', 18, 'induccion', 470, 35, 'sauce', true,
    [['bacalao_lomo', 150], ['tomate_triturado', 120], ['patatas', 140], ['aceite_oliva', 10], ['pimenton', 1]],
    [
      ['Cocina las patatas en láminas finas en sartén tapada 9 minutos y aparta.', 'induccion', 540],
      ['Sofríe el tomate triturado 4 minutos, coloca el bacalao encima y cocina tapado 5 minutos.', 'induccion', 540],
    ],
  ],
  [
    'ind_com_pollo_coco_curry', 'Pollo cremoso al curry y leche de coco en sartén', 'comida', '🍛', 16, 'induccion', 520, 41, 'sauce', true,
    [['pechuga_pollo', 170], ['leche_coco', 120], ['curry', 3], ['guisantes_cong', 60], ['pan_barra', 0.4], ['aceite_oliva', 8]],
    [
      ['Dora el pollo en dados en la sartén con aceite y curry 5 minutos.', 'induccion', 300],
      ['Vierte la leche de coco y los guisantes y reduce 8 minutos hasta salsa cremosa.', 'induccion', 480],
    ],
  ],
  [
    'ind_com_merluza_gambas', 'Merluza en sartén con gambas al ajillo', 'comida', '🍤', 15, 'induccion', 445, 42, 'none', true,
    [['merluza_fresca', 160], ['gambas_peladas', 80], ['ajo', 0.25], ['aceite_oliva', 10], ['patatas', 130]],
    [
      ['Dora las patatas en dados finos tapadas 9 minutos y resérvalas.', 'induccion', 540],
      ['Cocina la merluza 3 minutos por lado, añade ajo laminado y gambas los últimos 2 minutos.', 'induccion', 480],
    ],
  ],

  // CENAS INDUCCIÓN (8)
  [
    'ind_cen_tortilla_atun', 'Tortilla jugosa de atún y cebolla en sartén', 'cena', '🍳', 11, 'induccion', 415, 34, 'whole', true,
    [['huevos', 2], ['atun_lata', 90], ['cebolla', 50], ['aceite_oliva', 8]],
    [
      ['Pocha la cebolla picada fina en la sartén 5 minutos.', 'induccion', 300],
      ['Mezcla con huevos batidos y atún escurrido y cuaja la tortilla 2 minutos por cada lado.', 'induccion', 240],
    ],
  ],
  [
    'ind_cen_revuelto_gambas', 'Revuelto jugoso de gambas y ajo en sartén', 'cena', '🍤', 9, 'induccion', 365, 31, 'none', false,
    [['huevos', 2], ['gambas_peladas', 100], ['ajo', 0.25], ['aceite_oliva', 8], ['pan_tostado', 30]],
    [
      ['Saltea las gambas con ajo picado y aceite 3 minutos a fuego vivo.', 'induccion', 180],
      ['Añade los huevos batidos y remueve a fuego suave 2 minutos hasta cuajar cremoso.', 'induccion', 120],
    ],
  ],
  [
    'ind_cen_quesadilla_sarten', 'Quesadilla dorada en sartén de pollo y queso', 'cena', '🌮', 11, 'induccion', 465, 34, 'sauce', false,
    [['tortillas_trigo', 2], ['pechuga_pollo', 110], ['queso_rallado', 40], ['tomate_frito', 35]],
    [
      ['Saltea el pollo en tiritas finas en la sartén 5 minutos.', 'induccion', 300],
      ['Monta la quesadilla con tomate frito, pollo y queso y tuéstala en la sartén 2 minutos por lado.', 'induccion', 240],
    ],
  ],
  [
    'ind_cen_huevos_rotos_jamon', 'Huevos rotos ligeros con patata en sartén y jamón', 'cena', '🍳', 16, 'induccion', 460, 24, 'none', false,
    [['patatas', 180], ['huevos', 2], ['jamon_serrano', 35], ['aceite_oliva', 10]],
    [
      ['Cocina las patatas en láminas finas en sartén tapada 11 minutos hasta que estén tiernas.', 'induccion', 660],
      ['Casca los huevos encima, tapa 2 minutos hasta cuajar las claras y corona con jamón.', 'induccion', 120],
    ],
  ],
  [
    'ind_cen_salteado_pavo_calabacin', 'Salteado rápido de pavo, calabacín y soja en sartén', 'cena', '🥒', 12, 'induccion', 370, 35, 'whole', true,
    [['pechuga_pavo', 140], ['calabacin', 160], ['salsa_soja', 15], ['aceite_oliva', 8]],
    [
      ['Saltea el pavo en dados en la sartén 4 minutos.', 'induccion', 240],
      ['Añade el calabacín en medias lunas y la salsa de soja y saltea 5 minutos más.', 'induccion', 300],
    ],
  ],
  [
    'ind_cen_tortilla_bacon_queso', 'Tortilla enrollada de bacon y mozzarella en sartén', 'cena', '🍳', 9, 'induccion', 430, 26, 'none', false,
    [['huevos', 2], ['bacon_tiras', 45], ['queso_rallado', 35], ['pan_tostado', 25]],
    [
      ['Dora las tiras de bacon en la sartén sin aceite 3 minutos.', 'induccion', 180],
      ['Vierte los huevos batidos, espolvorea queso y cuaja 3 minutos doblando la tortilla.', 'induccion', 180],
    ],
  ],
  [
    'ind_cen_merluza_sarten', 'Merluza a la sartén con tomate cherry salteado', 'cena', '🐟', 12, 'induccion', 345, 34, 'whole', true,
    [['merluza_fresca', 160], ['tomate_cherry', 120], ['aceite_oliva', 8], ['limon', 0.5], ['sal', 2]],
    [
      ['Dora la merluza en la sartén 3 minutos por cada lado.', 'induccion', 360],
      ['Añade los tomates cherry y limón y saltea 2 minutos más.', 'induccion', 120],
    ],
  ],
  [
    'ind_cen_alubias_jamon_sarten', 'Salteado exprés de alubias con jamón y pimentón', 'cena', '🫘', 10, 'induccion', 415, 25, 'none', true,
    [['alubias_bote', 180], ['jamon_serrano', 40], ['pimenton', 2], ['aceite_oliva', 8]],
    [
      ['Saltea el jamón picado en la sartén 1 minuto con aceite.', 'induccion', 60],
      ['Añade las alubias enjuagadas y pimentón y saltea 5 minutos hasta dorar ligeramente.', 'induccion', 300],
    ],
  ],
];

// =========================================================================
// 6. EXCLUSIVAS PLANCHA / TOSTADORA — 20 RECETAS 100% SOLO PLANCHA
// =========================================================================
const PLANCHA_ROWS: CompactRecipe[] = [
  // DESAYUNOS PLANCHA (4 extra + 4 existentes = 8!)
  [
    'pla_des_tosta_aguacate', 'Tostada crujiente de aguacate y queso fresco', 'desayuno', '🥑', 5, 'plancha', 370, 15, 'none', false,
    [['pan_barra', 0.5], ['aguacate', 0.5], ['queso_fresco', 60], ['sal', 1]],
    [
      ['Tuesta el pan en la tostadora o plancha 2 minutos hasta quedar crujiente.', 'plancha', 120],
      ['Chafa el aguacate con un tenedor, úntalo y corona con láminas de queso fresco y sal.', 'sin_fuego'],
    ],
  ],
  [
    'pla_des_sandwich_mixto', 'Bikini clásico caliente de jamón cocido y queso', 'desayuno', '🥪', 6, 'plancha', 385, 22, 'none', false,
    [['pan_integral', 65], ['jamon_york', 55], ['queso_lonchas', 40], ['mantequilla', 5]],
    [
      ['Monta el sándwich con el jamón y el queso tierno y pinta ligeramente con mantequilla.', 'sin_fuego'],
      ['Tuéstalo en la plancha o sandwichera 4 minutos hasta que el queso funda.', 'plancha', 240],
    ],
  ],
  [
    'pla_des_tosta_cacahuete', 'Tostada caliente de crema de cacahuete y plátano', 'desayuno', '🥜', 5, 'plancha', 395, 13, 'none', false,
    [['pan_integral', 60], ['crema_cacahuete', 20], ['platano', 1], ['canela', 1]],
    [
      ['Tuesta el pan 2 minutos en la tostadora o plancha.', 'plancha', 120],
      ['Unta la crema de cacahuete en caliente, añade rodajas de plátano y canela.', 'sin_fuego'],
    ],
  ],
  [
    'pla_des_tosta_salmon', 'Tosta tibia de queso crema y salmón ahumado', 'desayuno', '🐟', 5, 'plancha', 355, 20, 'none', false,
    [['pan_barra', 0.5], ['queso_crema', 35], ['salmon_ahumado', 45]],
    [
      ['Tuesta el pan en la tostadora o plancha 2 minutos.', 'plancha', 120],
      ['Unta el queso crema y coloca encima las lonchas de salmón ahumado.', 'sin_fuego'],
    ],
  ],

  // COMIDAS PLANCHA (8)
  [
    'pla_com_burger_brioche', 'Hamburguesa de vacuno a la plancha en pan brioche', 'comida', '🍔', 12, 'plancha', 595, 35, 'sauce', false,
    [['hamburguesa_vac', 1], ['pan_hamburguesa', 1], ['queso_lonchas', 30], ['tomate_ensalada', 60], ['lechuga_romana', 30]],
    [
      ['Cocina la hamburguesa en la plancha caliente 4 minutos por cada lado.', 'plancha', 480],
      ['Coloca el queso encima el último minuto y tuesta el pan brioche en la plancha.', 'plancha', 60],
      ['Monta con tomate y lechuga y sirve.', 'sin_fuego'],
    ],
  ],
  [
    'pla_com_pollo_plancha_tosta', 'Pechuga de pollo a la plancha con tomate y pan rústico', 'comida', '🍗', 12, 'plancha', 480, 44, 'sauce', true,
    [['pechuga_pollo', 175], ['pan_barra', 0.5], ['tomate_triturado', 80], ['aceite_oliva', 8], ['pimenton', 2]],
    [
      ['Adoba la pechuga con pimentón, sal y aceite y cocínala a la plancha 4 minutos por cada lado.', 'plancha', 480],
      ['Tuesta el pan en la plancha 2 minutos y úntalo con el tomate triturado para acompañar.', 'plancha', 120],
    ],
  ],
  [
    'pla_com_salmon_plancha_aguacate', 'Lomo de salmón a la plancha con aguacate y tostas', 'comida', '🐟', 12, 'plancha', 535, 34, 'none', true,
    [['salmon_fresco', 155], ['aguacate', 0.5], ['pan_barra', 0.5], ['limon', 0.5], ['aceite_oliva', 5]],
    [
      ['Cocina el salmón en la plancha caliente 4 minutos por el lado de la piel y 3 por el otro.', 'plancha', 420],
      ['Tuesta el pan en la plancha y sirve con aguacate laminado y limón.', 'plancha', 120],
    ],
  ],
  [
    'pla_com_bocadillo_lomo_queso', 'Pepito caliente de cinta de lomo y queso a la plancha', 'comida', '🥖', 12, 'plancha', 560, 41, 'none', false,
    [['lomo_cerdo', 155], ['pan_barra', 0.6], ['queso_lonchas', 40], ['aceite_oliva', 5]],
    [
      ['Haz la cinta de lomo a la plancha 3 minutos por lado hasta dorar y pon el queso encima para fundir.', 'plancha', 360],
      ['Tuesta el pan abierto en la plancha 1 minuto y monta el bocadillo caliente.', 'plancha', 60],
    ],
  ],
  [
    'pla_com_dorada_plancha', 'Filetes de dorada a la plancha con calabacín', 'comida', '🐟', 13, 'plancha', 460, 36, 'whole', true,
    [['dorada_filete', 160], ['calabacin', 160], ['pan_barra', 0.4], ['aceite_oliva', 8], ['limon', 0.5]],
    [
      ['Corta el calabacín en rodajas y hazlo en la plancha 3 minutos por lado.', 'plancha', 360],
      ['Cocina la dorada 3 minutos por el lado de la piel y 2 por el otro; sirve con limón y pan.', 'plancha', 300],
    ],
  ],
  [
    'pla_com_pavo_champi_plancha', 'Filetes de pavo a la plancha con champiñones y pan', 'comida', '🍄', 12, 'plancha', 455, 42, 'whole', true,
    [['pechuga_pavo', 165], ['champinones', 120], ['pan_barra', 0.5], ['aceite_oliva', 8]],
    [
      ['Asa los champiñones laminados en la plancha 4 minutos con unas gotas de aceite y sal.', 'plancha', 240],
      ['Cocina los filetes de pavo en la plancha 3 minutos por lado y sirve con el pan tostado.', 'plancha', 360],
    ],
  ],
  [
    'pla_com_quesadilla_doble_atun', 'Quesadilla doble a la plancha de atún y queso fundido', 'comida', '🌮', 8, 'plancha', 510, 34, 'sauce', false,
    [['tortillas_trigo', 2], ['atun_lata', 110], ['queso_rallado', 50], ['tomate_frito', 50]],
    [
      ['Mezcla el atún con tomate frito y repártelo entre las tortillas junto al queso.', 'sin_fuego'],
      ['Tuéstalas en la plancha 3 minutos por cada lado presionando suavemente.', 'plancha', 360],
    ],
  ],
  [
    'pla_com_bacalao_plancha', 'Lomo de bacalao a la plancha con pimientos asados', 'comida', '🐠', 14, 'plancha', 440, 36, 'whole', true,
    [['bacalao_lomo', 160], ['pimiento_rojo', 130], ['pan_barra', 0.4], ['aceite_oliva', 8]],
    [
      ['Asa las tiras de pimiento rojo en la plancha 6 minutos con sal y aceite.', 'plancha', 360],
      ['Cocina el bacalao en la plancha 3 minutos por cada lado y sirve con pan.', 'plancha', 360],
    ],
  ],

  // CENAS PLANCHA (8)
  [
    'pla_cen_merluza_limon', 'Merluza a la plancha con limón y tosta', 'cena', '🐟', 10, 'plancha', 365, 35, 'none', true,
    [['merluza_fresca', 165], ['pan_tostado', 35], ['aceite_oliva', 8], ['limon', 0.5]],
    [
      ['Cocina la merluza en la plancha bien caliente 3 minutos por cada lado.', 'plancha', 360],
      ['Rocía con zumo de limón y acompaña con las tostas.', 'sin_fuego'],
    ],
  ],
  [
    'pla_cen_wrap_pavo_plancha', 'Wrap tostado a la plancha de pavo, queso y tomate', 'cena', '🌯', 8, 'plancha', 415, 27, 'sauce', false,
    [['tortillas_trigo', 2], ['pavo_lonchas', 70], ['queso_lonchas', 35], ['tomate_triturado', 40]],
    [
      ['Rellena las tortillas con tomate triturado, pavo y queso y ciérralas en rollo.', 'sin_fuego'],
      ['Tuéstalas en la plancha 2 minutos por cada lado hasta marcar las rayas y fundir el queso.', 'plancha', 240],
    ],
  ],
  [
    'pla_cen_sandwich_serrano', 'Sándwich caliente de jamón serrano y mozzarella', 'cena', '🥪', 7, 'plancha', 405, 25, 'sauce', false,
    [['pan_integral', 65], ['jamon_serrano', 45], ['queso_rallado', 40], ['tomate_triturado', 35]],
    [
      ['Unta el pan con tomate triturado, coloca jamón serrano y mozzarella y cierra.', 'sin_fuego'],
      ['Tuéstalo en la plancha o sandwichera 4 minutos hasta quedar dorado y fundido.', 'plancha', 240],
    ],
  ],
  [
    'pla_cen_pechuga_plancha_cherry', 'Pechuga a la plancha con queso fresco dorado', 'cena', '🍗', 10, 'plancha', 395, 43, 'none', true,
    [['pechuga_pollo', 160], ['queso_fresco', 75], ['aceite_oliva', 6], ['pimenton', 2]],
    [
      ['Cocina la pechuga fileteada en la plancha 3 minutos por lado con pimentón.', 'plancha', 360],
      ['Marca el queso fresco en rodajas 1 minuto por cada lado en la plancha y sirve junto.', 'plancha', 120],
    ],
  ],
  [
    'pla_cen_calabacin_queso_plancha', 'Torre de calabacín a la plancha con pavo y queso', 'cena', '🥒', 10, 'plancha', 345, 27, 'whole', false,
    [['calabacin', 180], ['pavo_lonchas', 75], ['queso_lonchas', 40], ['aceite_oliva', 6]],
    [
      ['Corta el calabacín en rodajas y hazlo en la plancha 3 minutos por lado.', 'plancha', 360],
      ['Alterna capas de calabacín, pavo y queso en la plancha 1 minuto para que se funda.', 'plancha', 60],
    ],
  ],
  [
    'pla_cen_tosta_hummus_pavo', 'Tosta caliente de hummus clásico y pechuga de pavo', 'cena', '🥙', 6, 'plancha', 395, 24, 'none', false,
    [['pan_barra', 0.5], ['hummus', 65], ['pavo_lonchas', 70], ['pimenton', 1]],
    [
      ['Tuesta el pan en la tostadora o plancha 2 minutos.', 'plancha', 120],
      ['Unta generosamente el hummus, coloca el pavo encima y espolvorea pimentón dulce.', 'sin_fuego'],
    ],
  ],
  [
    'pla_cen_tosta_atun_queso', 'Tosta fundida a la plancha de atún y queso tierno', 'cena', '🐟', 7, 'plancha', 400, 30, 'sauce', false,
    [['pan_barra', 0.5], ['atun_lata', 85], ['queso_lonchas', 35], ['tomate_frito', 40]],
    [
      ['Tuesta el pan en la plancha 2 minutos, pon tomate frito, atún y queso encima.', 'plancha', 120],
      ['Tapa 2 minutos en la plancha suave para que el queso se funda.', 'plancha', 120],
    ],
  ],
  [
    'pla_cen_berenjena_plancha', 'Berenjena a la plancha con jamón y queso fresco', 'cena', '🍆', 11, 'plancha', 330, 22, 'whole', false,
    [['berenjena', 190], ['jamon_york', 70], ['queso_fresco', 70], ['aceite_oliva', 8]],
    [
      ['Corta la berenjena en rodajas de 1 cm y hazlas en la plancha 4 minutos por lado.', 'plancha', 480],
      ['Sirve caliente coronado con jamón york y queso fresco.', 'sin_fuego'],
    ],
  ],
];

// =========================================================================
// 7. EXCLUSIVAS BATIDORA / ROBOT — 18 RECETAS 100% SOLO BATIDORA
// =========================================================================
const BATIDORA_ROWS: CompactRecipe[] = [
  // DESAYUNOS BATIDORA (6)
  [
    'bat_des_smoothie_platano_avena', 'Batido saciante de plátano, avena y leche', 'desayuno', '🥤', 4, 'batidora', 375, 14, 'none', false,
    [['platano', 1], ['copos_avena', 45], ['leche', 250], ['canela', 2]],
    [
      ['Introduce la leche, el plátano troceado, los copos de avena y la canela en el vaso de la batidora.', 'sin_fuego'],
      ['Bate a potencia alta 45 segundos hasta obtener una textura cremosa sin grumos.', 'batidora', 45],
    ],
  ],
  [
    'bat_des_bowl_frutos_rojos', 'Smoothie bowl espeso de frutos rojos y yogur griego', 'desayuno', '🫐', 5, 'batidora', 360, 14, 'none', false,
    [['frutos_rojos', 110], ['yogur_griego', 130], ['platano', 0.5], ['nueces', 15], ['miel', 8]],
    [
      ['Tritura en la batidora los frutos rojos, el plátano y el yogur griego hasta lograr una crema fría espesa.', 'batidora', 50],
      ['Sirve en bol con nueces picadas y miel.', 'sin_fuego'],
    ],
  ],
  [
    'bat_des_batido_cacao_cacahuete', 'Batido energético de cacao puro, cacahuete y avena', 'desayuno', '🍫', 4, 'batidora', 415, 16, 'none', false,
    [['bebida_avena', 250], ['copos_avena', 40], ['cacao_puro', 10], ['crema_cacahuete', 20], ['platano', 0.5]],
    [
      ['Pon todos los ingredientes en la batidora y tritura 1 minuto hasta conseguir un batido sedoso.', 'batidora', 60],
      ['Sirve bien frío.', 'sin_fuego'],
    ],
  ],
  [
    'bat_des_batido_kefir_manzana', 'Batido probiótico de kéfir, manzana y almendras', 'desayuno', '🍏', 4, 'batidora', 345, 13, 'none', false,
    [['kefir', 220], ['manzana', 1], ['almendras', 15], ['canela', 2], ['miel', 8]],
    [
      ['Trocea la manzana sin corazón y bátela con el kéfir, almendras, canela y miel.', 'batidora', 50],
      ['Sirve en vaso alto recién batido.', 'sin_fuego'],
    ],
  ],
  [
    'bat_des_crema_queso_frutos', 'Mousse rápida de queso batido y frutos rojos', 'desayuno', '🍓', 4, 'batidora', 330, 21, 'none', true,
    [['queso_batido', 200], ['frutos_rojos', 90], ['copos_avena', 30], ['miel', 10]],
    [
      ['Tritura el queso batido con los frutos rojos y la miel en la batidora 40 segundos.', 'batidora', 40],
      ['Sirve con los copos de avena por encima.', 'sin_fuego'],
    ],
  ],
  [
    'bat_des_batido_verde_suave', 'Batido suave de espinacas, plátano y bebida de avena', 'desayuno', '🥬', 4, 'batidora', 340, 11, 'puree', false,
    [['espinacas', 40], ['platano', 1], ['bebida_avena', 240], ['crema_cacahuete', 15]],
    [
      ['Tritura a máxima potencia en la batidora las espinacas con el plátano, bebida de avena y crema de cacahuete hasta quedar 100% fino.', 'batidora', 60],
      ['Sirve bien frío sin ningún tropezón.', 'sin_fuego'],
    ],
  ],

  // COMIDAS BATIDORA (6)
  [
    'bat_com_salmorejo_jamon', 'Salmorejo cordobés cremoso con jamón y picatostes', 'comida', '🍅', 8, 'batidora', 510, 22, 'puree', true,
    [['tomate_pera', 320], ['pan_barra', 0.45], ['aceite_oliva', 20], ['jamon_serrano', 45], ['picatostes', 20], ['sal', 2]],
    [
      ['Lava los tomates y trocéalos en la batidora junto con la miga de pan, sal y un pellizco de ajo si te gusta.', 'sin_fuego'],
      ['Tritura a máxima potencia 2 minutos añadiendo el aceite de oliva poco a poco hasta emulsionar cremoso.', 'batidora', 120],
      ['Sirve frío con el jamón serrano picado y picatostes; aguanta 4 días en nevera.', 'sin_fuego'],
    ],
  ],
  [
    'bat_com_gazpacho_atun', 'Gazpacho andaluz con atún y tostas crujientes', 'comida', '🍅', 8, 'batidora', 465, 29, 'puree', true,
    [['tomate_pera', 280], ['pepino', 0.5], ['pimiento_verde', 40], ['aceite_oliva', 15], ['atun_lata', 100], ['pan_tostado', 45]],
    [
      ['Trocea el tomate, pepino pelado y pimiento verde y ponlos en la batidora con aceite, sal y un chorrito de agua fría.', 'sin_fuego'],
      ['Tritura 2 minutos a máxima potencia hasta quedar totalmente liso.', 'batidora', 120],
      ['Sirve bien frío acompañado de atún escurrido y tostas crujientes.', 'sin_fuego'],
    ],
  ],
  [
    'bat_com_ajoblanco_manzana', 'Ajoblanco malagueño de almendra con manzana y pavo', 'comida', '🥣', 8, 'batidora', 495, 25, 'puree', true,
    [['almendras', 45], ['pan_barra', 0.4], ['aceite_oliva', 15], ['manzana', 0.5], ['pavo_lonchas', 70]],
    [
      ['Tritura en la batidora las almendras, el pan, 200 ml de agua muy fría, aceite y sal hasta lograr una crema blanca aterciopelada.', 'batidora', 120],
      ['Sirve frío con daditos de manzana y lonchas de pavo.', 'sin_fuego'],
    ],
  ],
  [
    'bat_com_hummus_casero_plato', 'Hummus casero batido de garbanzos con atún y pan', 'comida', '🥙', 7, 'batidora', 515, 31, 'puree', true,
    [['garbanzos_bote', 210], ['aceite_oliva', 15], ['limon', 0.5], ['pimenton', 2], ['atun_lata', 85], ['pan_barra', 0.45]],
    [
      ['Enjuaga los garbanzos y tritúralos en la batidora con aceite, zumo de limón, sal y 3 cucharadas de agua hasta quedar cremosísimo.', 'batidora', 90],
      ['Sirve extendido en plato hondo con pimentón, atún por encima y pan para dipear.', 'sin_fuego'],
    ],
  ],
  [
    'bat_com_crema_aguacate_pepino', 'Crema fría de aguacate y yogur con salmón ahumado', 'comida', '🥑', 7, 'batidora', 490, 22, 'puree', false,
    [['aguacate', 1], ['pepino', 0.5], ['yogur_griego', 100], ['salmon_ahumado', 60], ['pan_tostado', 35], ['limon', 0.5]],
    [
      ['Tritura el aguacate, pepino pelado, yogur griego, zumo de limón, sal y un chorrito de agua fría en la batidora.', 'batidora', 75],
      ['Sirve en bol con tiras de salmón ahumado y tostas integrales.', 'sin_fuego'],
    ],
  ],
  [
    'bat_com_pate_atun_queso', 'Crema proteica untable de atún, tomate y queso con pan', 'comida', '🥖', 6, 'batidora', 485, 34, 'sauce', true,
    [['atun_lata', 120], ['queso_crema', 65], ['tomate_frito', 45], ['pan_barra', 0.6], ['aceitunas', 30]],
    [
      ['Tritura el atún escurrido con el queso crema y el tomate frito en la batidora hasta formar un paté sedoso.', 'batidora', 50],
      ['Sirve con pan rústico y aceitunas; se conserva 3 días en tupper.', 'sin_fuego'],
    ],
  ],

  // CENAS BATIDORA (6)
  [
    'bat_cen_crema_pepino_yogur', 'Crema fría griega de pepino y yogur con pavo', 'cena', '🥒', 6, 'batidora', 350, 26, 'puree', true,
    [['pepino', 1], ['yogur_griego', 150], ['aceite_oliva', 8], ['pavo_lonchas', 85], ['pan_tostado', 25]],
    [
      ['Tritura el pepino pelado con el yogur griego, aceite, sal y un chorrito de agua fría en la batidora.', 'batidora', 60],
      ['Sirve muy fría con el pavo picado y tostas.', 'sin_fuego'],
    ],
  ],
  [
    'bat_cen_salmorejo_ligero', 'Salmorejo ligero de tomate y queso fresco batido', 'cena', '🍅', 6, 'batidora', 360, 21, 'puree', true,
    [['tomate_pera', 280], ['queso_batido', 110], ['aceite_oliva', 10], ['jamon_york', 60], ['picatostes', 20]],
    [
      ['Tritura los tomates con el queso batido, aceite y sal en la batidora 90 segundos hasta obtener una crema suave.', 'batidora', 90],
      ['Corona con taquitos de jamón york y picatostes.', 'sin_fuego'],
    ],
  ],
  [
    'bat_cen_guacamole_wrap', 'Wraps de guacamole batido y pavo', 'cena', '🥑', 7, 'batidora', 435, 24, 'puree', false,
    [['aguacate', 0.75], ['tomate_ensalada', 70], ['limon', 0.5], ['tortillas_trigo', 2], ['pavo_lonchas', 80]],
    [
      ['Tritura en la batidora el aguacate con tomate, limón y sal hasta obtener una crema verde fina.', 'batidora', 45],
      ['Unta sobre las tortillas de trigo, añade el pavo y enrolla.', 'sin_fuego'],
    ],
  ],
  [
    'bat_cen_pate_lentejas', 'Crema untable de lentejas al curry con tostas y queso', 'cena', '🫘', 6, 'batidora', 410, 21, 'puree', true,
    [['lentejas_bote', 170], ['queso_crema', 45], ['curry', 2], ['aceite_oliva', 8], ['pan_tostado', 45]],
    [
      ['Tritura las lentejas enjuagadas con el queso crema, curry, aceite y sal hasta lograr una crema homogénea.', 'batidora', 60],
      ['Sirve con tostas crujientes.', 'sin_fuego'],
    ],
  ],
  [
    'bat_cen_crema_alubias', 'Crema fría sedosa de alubias blancas y atún', 'cena', '🥣', 6, 'batidora', 415, 31, 'puree', true,
    [['alubias_bote', 180], ['aceite_oliva', 10], ['limon', 0.5], ['atun_lata', 85], ['sal', 1]],
    [
      ['Tritura las alubias enjuagadas con 100 ml de agua fría, aceite, limón y sal en la batidora.', 'batidora', 75],
      ['Sirve con el atún escurrido por encima.', 'sin_fuego'],
    ],
  ],
  [
    'bat_cen_mousse_salmon', 'Crema batida de salmón ahumado y queso con tostas', 'cena', '🐟', 5, 'batidora', 375, 23, 'none', true,
    [['salmon_ahumado', 70], ['queso_batido', 110], ['queso_crema', 35], ['pan_tostado', 45], ['limon', 0.25]],
    [
      ['Tritura el salmón ahumado con el queso batido, queso crema y unas gotas de limón en la batidora.', 'batidora', 45],
      ['Unta generosamente sobre las tostas integrales.', 'sin_fuego'],
    ],
  ],
];

// =========================================================================
// 8. EXCLUSIVAS SIN FUEGO (CERO ELECTRODOMÉSTICOS) — 14 RECETAS EXTRA
// =========================================================================
const SIN_FUEGO_ROWS: CompactRecipe[] = [
  // DESAYUNOS SIN FUEGO (4 extra)
  [
    'sf_des_overnight_oats', 'Avena reposada en frío (overnight) con yogur y cacao', 'desayuno', '🥣', 4, 'sin_fuego', 385, 16, 'none', true,
    [['copos_avena', 50], ['yogur_griego', 125], ['leche', 100], ['cacao_puro', 8], ['platano', 0.5]],
    [
      ['Mezcla en un tarro la avena, el yogur griego, la leche y el cacao puro.', 'sin_fuego'],
      ['Deja reposar en la nevera (puedes preparar 3 tarros de golpe) y corona con plátano al comer.', 'sin_fuego'],
    ],
  ],
  [
    'sf_des_kefir_frutos', 'Bol frío de kéfir con frutos rojos y almendras', 'desayuno', '🫐', 3, 'sin_fuego', 345, 14, 'none', false,
    [['kefir', 200], ['frutos_rojos', 80], ['almendras', 20], ['miel', 10]],
    [
      ['Sirve el kéfir bien frío en un bol.', 'sin_fuego'],
      ['Añade los frutos rojos descongelados, las almendras y un hilo de miel.', 'sin_fuego'],
    ],
  ],
  [
    'sf_des_tortitas_cacahuete', 'Tortitas de arroz con crema de cacahuete y plátano', 'desayuno', '🍌', 3, 'sin_fuego', 350, 10, 'none', false,
    [['tortitas_arroz', 4], ['crema_cacahuete', 25], ['platano', 1], ['canela', 1]],
    [
      ['Unta las tortitas de arroz con la crema de cacahuete.', 'sin_fuego'],
      ['Coloca rodajas de plátano encima y espolvorea canela.', 'sin_fuego'],
    ],
  ],
  [
    'sf_des_bocadillo_frio', 'Bocadillo fresco de jamón serrano y tomate natural', 'desayuno', '🥖', 4, 'sin_fuego', 365, 20, 'sauce', false,
    [['pan_barra', 0.5], ['jamon_serrano', 45], ['tomate_triturado', 50], ['aceite_oliva', 8]],
    [
      ['Abre el pan rústico, riega con aceite de oliva y extiende el tomate triturado.', 'sin_fuego'],
      ['Coloca las lonchas de jamón serrano y cierra.', 'sin_fuego'],
    ],
  ],

  // COMIDAS SIN FUEGO (6)
  [
    'sf_com_ensalada_garbanzos_atun', 'Empedrat fresco de garbanzos, atún y aceitunas', 'comida', '🥗', 6, 'sin_fuego', 495, 34, 'none', true,
    [['garbanzos_bote', 210], ['atun_lata', 100], ['maiz_dulce', 50], ['aceitunas', 30], ['aceite_oliva', 12], ['limon', 0.5]],
    [
      ['Enjuaga y escurre muy bien los garbanzos en un bol o tupper grande.', 'sin_fuego'],
      ['Añade el atún desmenuzado, el maíz dulce y las aceitunas.', 'sin_fuego'],
      ['Aliña con aceite de oliva virgen extra, zumo de limón y sal; aguanta 3 días perfecto en nevera.', 'sin_fuego'],
    ],
  ],
  [
    'sf_com_ensalada_alubias_salmon', 'Ensalada nórdica de alubias, salmón ahumado y aguacate', 'comida', '🐟', 6, 'sin_fuego', 515, 30, 'none', true,
    [['alubias_bote', 200], ['salmon_ahumado', 75], ['aguacate', 0.5], ['aceite_oliva', 10], ['limon', 0.5]],
    [
      ['Enjuaga las alubias blancas y colócalas en un plato hondo.', 'sin_fuego'],
      ['Añade el salmón ahumado en tiras y el aguacate en dados y aliña con aceite y limón.', 'sin_fuego'],
    ],
  ],
  [
    'sf_com_lentejas_queso_fresco', 'Ensalada mediterránea de lentejas, queso fresco y pavo', 'comida', '🥗', 6, 'sin_fuego', 475, 34, 'none', true,
    [['lentejas_bote', 210], ['queso_fresco', 85], ['pavo_lonchas', 70], ['aceitunas', 25], ['aceite_oliva', 10]],
    [
      ['Escurre las lentejas cocidas y mézclalas con el queso fresco y el pavo en dados.', 'sin_fuego'],
      ['Añade aceitunas, aceite de oliva y una pizca de sal; ideal para tupper frío.', 'sin_fuego'],
    ],
  ],
  [
    'sf_com_wrap_hummus_atun', 'Wraps fríos de hummus, atún y brotes tiernos', 'comida', '🌯', 5, 'sin_fuego', 485, 31, 'whole', false,
    [['tortillas_trigo', 2], ['hummus', 70], ['atun_lata', 100], ['brotes_tiernos', 40]],
    [
      ['Unta las tortillas de trigo con hummus clásico.', 'sin_fuego'],
      ['Reparte el atún escurrido y los brotes tiernos, enrolla bien apretado y parte por la mitad.', 'sin_fuego'],
    ],
  ],
  [
    'sf_com_bowl_tomate_queso_jamon', 'Ensalada completa de tomate, queso fresco, jamón y pan', 'comida', '🍅', 6, 'sin_fuego', 460, 26, 'whole', false,
    [['tomate_ensalada', 220], ['queso_fresco', 110], ['jamon_serrano', 50], ['pan_barra', 0.5], ['aceite_oliva', 12]],
    [
      ['Trocea el tomate en gajos y reparte encima el queso fresco en dados y el jamón serrano.', 'sin_fuego'],
      ['Aliña con buen aceite de oliva y sal y acompaña con pan rústico.', 'sin_fuego'],
    ],
  ],
  [
    'sf_com_wraps_salmon_queso', 'Rollitos fríos de salmón ahumado, queso crema y aguacate', 'comida', '🍣', 6, 'sin_fuego', 495, 24, 'none', false,
    [['tortillas_trigo', 2], ['salmon_ahumado', 75], ['queso_crema', 55], ['aguacate', 0.5]],
    [
      ['Unta las tortillas con queso crema, cubre con salmón ahumado y tiras de aguacate.', 'sin_fuego'],
      ['Enrolla firmemente y corta en bocados tipo sushi.', 'sin_fuego'],
    ],
  ],

  // CENAS SIN FUEGO (4 extra)
  [
    'sf_cen_tartar_salmon_aguacate', 'Tartar fácil de salmón ahumado y aguacate con tostas', 'cena', '🥑', 6, 'sin_fuego', 405, 22, 'none', false,
    [['salmon_ahumado', 80], ['aguacate', 0.75], ['pan_tostado', 35], ['limon', 0.5], ['salsa_soja', 10]],
    [
      ['Pica el salmón ahumado y el aguacate en dados pequeños y mézclalos suavemente con limón y soja.', 'sin_fuego'],
      ['Sirve sobre tostas integrales crujientes.', 'sin_fuego'],
    ],
  ],
  [
    'sf_cen_tostas_hummus_atun', 'Tostas crujientes de hummus, atún y pimentón', 'cena', '🥙', 4, 'sin_fuego', 395, 29, 'none', false,
    [['pan_tostado', 45], ['hummus', 70], ['atun_lata', 90], ['pimenton', 1]],
    [
      ['Unta generosamente las tostas con hummus y reparte el atún escurrido encima.', 'sin_fuego'],
      ['Espolvorea pimentón dulce y sirve.', 'sin_fuego'],
    ],
  ],
  [
    'sf_cen_ensalada_cogollos_atun', 'Cogollos frescos con atún, maíz y aceitunas', 'cena', '🥗', 5, 'sin_fuego', 350, 27, 'whole', false,
    [['lechuga_romana', 140], ['atun_lata', 100], ['maiz_dulce', 50], ['aceitunas', 30], ['aceite_oliva', 10]],
    [
      ['Lava y corta los cogollos en cuartos y dispón el atún, maíz y aceitunas encima.', 'sin_fuego'],
      ['Aliña con aceite de oliva virgen extra y sal.', 'sin_fuego'],
    ],
  ],
  [
    'sf_cen_queso_batido_nueces', 'Cena ligera de queso fresco, jamón york y nueces', 'cena', '🧀', 4, 'sin_fuego', 370, 28, 'none', false,
    [['queso_fresco', 120], ['jamon_york', 80], ['nueces', 20], ['pan_tostado', 30]],
    [
      ['Corta el queso fresco en dados, acompaña con el jamón york enrollado, nueces y tostas.', 'sin_fuego'],
      ['Aliña con un hilo mínimo de aceite si te apetece.', 'sin_fuego'],
    ],
  ],
];

export const EXTENDED_CATALOG_RECIPES: Recipe[] = [
  ...hydrate(AIRFRYER_ROWS),
  ...hydrate(HORNO_ROWS),
  ...hydrate(MICROONDAS_ROWS),
  ...hydrate(OLLA_ROWS),
  ...hydrate(INDUCCION_ROWS),
  ...hydrate(PLANCHA_ROWS),
  ...hydrate(BATIDORA_ROWS),
  ...hydrate(SIN_FUEGO_ROWS),
];
