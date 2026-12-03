/* Menú de MUESTRA para la vista previa.
   Para poner el menú real: cambie nombres, descripciones y precios aquí (es = español, en = inglés).
   - price: número en dólares (11.5 se muestra como $11.50) o un texto ("Según peso").
   - Una categoría sin platillos muestra un aviso en lugar de quedar vacía. */
export const MENU = [
  {
    id: 'asados',
    name: { es: 'Asados', en: 'Wood-fire grill' },
    intro: { es: 'Cortes y piezas que se asan despacio sobre brasa de leña.', en: 'Cuts grilled slowly over wood embers.' },
    photo: { src: 'photo-f116391875', w: 960, h: 636, sizes: [500, 960], alt: { es: 'Plato de carne asada con arroz, ensalada, guacamole y tortilla', en: 'Plate of grilled beef with rice, salad, guacamole and a tortilla' } },
    items: [
      { name: { es: 'Carne asada a la leña', en: 'Wood-fired grilled beef' }, desc: { es: 'Res marinada, con casamiento, chimol, aguacate y tortillas.', en: 'Marinated beef with rice and beans, chimol salsa, avocado and tortillas.' }, price: 11.5 },
      { name: { es: 'Pollo asado a la leña', en: 'Wood-fired chicken' }, desc: { es: 'Medio pollo, con papas o yuca, ensalada y tortillas.', en: 'Half a chicken with potatoes or cassava, salad and tortillas.' }, price: 8.75 },
      { name: { es: 'Costillas de cerdo', en: 'Pork ribs' }, desc: { es: 'Asadas a la leña, con plátano, casamiento y chimol.', en: 'Wood-grilled, with plantain, rice and beans and chimol salsa.' }, price: 12.5 },
      { name: { es: 'Puyazo a la leña', en: 'Wood-fired puyazo' }, desc: { es: 'Corte jugoso de res, con frijoles, chimol y tortillas.', en: 'A juicy beef cut with beans, chimol salsa and tortillas.' }, price: 15 },
      { name: { es: 'Chorizos de la casa', en: 'House chorizo' }, desc: { es: 'Tres chorizos asados, con chimol y tortillas.', en: 'Three grilled sausages with chimol salsa and tortillas.' }, price: 6.5 },
    ],
  },
  {
    id: 'familiares',
    name: { es: 'Platos familiares', en: 'Family platters' },
    intro: { es: 'Para compartir al centro de la mesa.', en: 'To share in the middle of the table.' },
    photo: { src: 'photo-f11042566', w: 1280, h: 962, sizes: [500, 960, 1280], alt: { es: 'Parrilla con chorizos y cortes de carne sobre brasas', en: 'Grill with sausages and cuts of meat over embers' } },
    items: [
      { name: { es: 'Parrillada para compartir', en: 'Mixed grill to share' }, desc: { es: 'Carne, pollo, costillas y chorizo, con casamiento, chimol, plátano y tortillas. Para 2 o 3 personas.', en: 'Beef, chicken, ribs and chorizo with rice and beans, chimol, plantain and tortillas. Serves 2 or 3.' }, price: 22 },
      { name: { es: 'Pollo entero a la leña', en: 'Whole wood-fired chicken' }, desc: { es: 'Con tres acompañamientos a su elección y tortillas.', en: 'With three sides of your choice and tortillas.' }, price: 16 },
      { name: { es: 'Mixto para dos', en: 'Grill for two' }, desc: { es: 'Carne asada y medio pollo, con casamiento, chimol y plátano.', en: 'Grilled beef and half a chicken with rice and beans, chimol and plantain.' }, price: 18.5 },
    ],
  },
  {
    id: 'acompanamientos',
    name: { es: 'Acompañamientos', en: 'Sides' },
    intro: { es: 'Lo de siempre, hecho en casa.', en: 'The classics, made in house.' },
    photo: { src: 'photo-f35764728', w: 1280, h: 962, sizes: [500, 960, 1280], alt: { es: 'Plato de arroz con frijoles y ensalada fresca', en: 'Plate of rice and beans with fresh salad' } },
    items: [
      { name: { es: 'Casamiento', en: 'Casamiento' }, desc: { es: 'Arroz y frijoles fritos juntos.', en: 'Rice and beans fried together.' }, price: 2.5 },
      { name: { es: 'Chimol', en: 'Chimol salsa' }, desc: { es: 'Tomate, cebolla, chile verde y limón.', en: 'Tomato, onion, green pepper and lime.' }, price: 1.5 },
      { name: { es: 'Tortillas a mano', en: 'Handmade tortillas' }, desc: { es: 'Tres tortillas de maíz recién hechas.', en: 'Three fresh corn tortillas.' }, price: 1 },
      { name: { es: 'Plátano asado o frito', en: 'Grilled or fried plantain' }, desc: { es: 'Maduro, con crema si gusta.', en: 'Ripe, with cream if you like.' }, price: 2 },
      { name: { es: 'Yuca frita o salcochada', en: 'Fried or boiled cassava' }, desc: { es: 'Con curtido y salsa de tomate.', en: 'With curtido slaw and tomato sauce.' }, price: 2.5 },
      { name: { es: 'Frijoles molidos', en: 'Refried beans' }, desc: { es: 'Con crema y queso duro.', en: 'With cream and hard cheese.' }, price: 2.75 },
    ],
  },
  {
    id: 'bebidas',
    name: { es: 'Bebidas', en: 'Drinks' },
    intro: { es: 'Frescas para el calor del camino.', en: 'Cold drinks for a warm day on the road.' },
    photo: { src: 'photo-f76529447', w: 1280, h: 1280, sizes: [500, 960, 1280], alt: { es: 'Vaso de horchata con hielo', en: 'Glass of horchata over ice' } },
    items: [
      { name: { es: 'Horchata de morro', en: 'Horchata' }, desc: { es: 'Vaso grande. También en jarra para la mesa.', en: 'Large glass. Also by the pitcher for the table.' }, price: 2 },
      { name: { es: 'Jarra de horchata', en: 'Pitcher of horchata' }, desc: { es: 'Para cuatro vasos.', en: 'Pours four glasses.' }, price: 6 },
      { name: { es: 'Ensalada de frutas', en: 'Fruit "ensalada" drink' }, desc: { es: 'Fruta picada en jugo, como se toma en El Salvador.', en: 'Diced fruit in juice, the Salvadoran way.' }, price: 2.25 },
      { name: { es: 'Café de olla', en: 'Pot-brewed coffee' }, desc: { es: 'Café salvadoreño, servido caliente.', en: 'Salvadoran coffee, served hot.' }, price: 1.5 },
      { name: { es: 'Cerveza nacional', en: 'Local beer' }, desc: { es: 'Bien fría.', en: 'Ice cold.' }, price: 2.5 },
      { name: { es: 'Gaseosa', en: 'Soda' }, desc: { es: 'Varios sabores.', en: 'Several flavours.' }, price: 1.5 },
    ],
  },
  {
    id: 'postres',
    name: { es: 'Postres', en: 'Desserts' },
    intro: { es: 'Caseros, para cerrar con algo dulce.', en: 'Homemade, for something sweet at the end.' },
    photo: { src: 'photo-f157016367', w: 1280, h: 960, sizes: [500, 960, 1280], alt: { es: 'Flan casero bañado en caramelo, con crema batida', en: 'Homemade flan with caramel and whipped cream' } },
    items: [
      { name: { es: 'Flan casero', en: 'Homemade flan' }, desc: { es: 'Con caramelo.', en: 'With caramel.' }, price: 3 },
      { name: { es: 'Quesadilla salvadoreña', en: 'Salvadoran quesadilla' }, desc: { es: 'Pan dulce de queso, ideal con café.', en: 'Sweet cheese cake, best with coffee.' }, price: 2.5 },
      { name: { es: 'Plátanos en mole', en: 'Plantains in mole' }, desc: { es: 'Plátano maduro en salsa de chocolate y especias.', en: 'Ripe plantain in a chocolate and spice sauce.' }, price: 3.5 },
      { name: { es: 'Nuégados en miel', en: 'Nuégados in syrup' }, desc: { es: 'De yuca, con miel de panela.', en: 'Cassava fritters in raw cane sugar syrup.' }, price: 3 },
    ],
  },
];

/* Peor caso para probar la interfaz (break-ui): abra la página con ?demo=peor-caso */
export const WORST = [
  {
    id: 'asados', name: { es: 'Asados', en: 'Wood-fire grill' }, intro: { es: 'Prueba de nombres largos y precios largos.', en: 'Long names and long prices test.' },
    photo: MENU[0].photo,
    items: [
      { name: { es: 'Parrillada especial de la casa con carne asada, pollo, costillas, chorizo argentino y longaniza de Cojutepeque', en: 'House special mixed grill with grilled beef, chicken, ribs, Argentine chorizo and Cojutepeque sausage' }, desc: { es: 'Descripción muy larga para ver cómo se acomoda el texto cuando el dueño escribe todos los ingredientes, guarniciones, salsas y recomendaciones en una sola línea sin pausa.', en: 'A very long description to see how the text wraps when every ingredient, side, sauce and tip is written in one line.' }, price: 1234.5 },
      { name: { es: 'Supercalifragilísticoespialidosoasadoalaleñaconchimol', en: 'Supercalifragilisticexpialidociouswoodfiregrill' }, desc: { es: '', en: '' }, price: 'Precio según peso, consulte con su mesero' },
      { name: { es: 'Té', en: 'Tea' }, price: 0.5 },
      { name: { es: 'Plato sin precio todavía', en: 'Dish without a price yet' }, desc: { es: 'Sin precio definido.', en: 'No price set.' } },
    ],
  },
  { id: 'familiares', name: { es: 'Platos familiares para grupos grandes, cumpleaños y reuniones de trabajo', en: 'Family platters for big groups, birthdays and work gatherings' }, intro: { es: '', en: '' }, items: [] },
  { id: 'acompanamientos', name: { es: 'Acompañamientos', en: 'Sides' }, items: [] },
  { id: 'bebidas', name: { es: 'Bebidas', en: 'Drinks' }, items: [{ name: { es: '🍺 Cerveza 🇸🇻', en: '🍺 Beer 🇸🇻' }, price: 2.5 }] },
  { id: 'postres', name: { es: 'Postres', en: 'Desserts' }, items: [] },
];
