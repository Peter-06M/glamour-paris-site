const products = [
  {
    "id": "J01",
    "slug": "jackets",
    "category": "Куртки",
    "title": "Base Puffer Burgundy",
    "subtitle": "Бордовый",
    "price": "10 890 ₽",
    "source": "https://hommeplusless.com/allclo/tproduct/797625725-434232722983-base-puffer-burgundy",
    "sold": true,
    "intro": "Короткий пуховик с высокой застёжкой, объёмным капюшоном и двумя карманами на молнии.",
    "frames": [
      [
        "H00.webp",
        "Base Puffer Burgundy",
        "front"
      ],
      [
        "H01.webp",
        "Таблица размеров",
        "look"
      ]
    ]
  },
  {
    "id": "J02",
    "slug": "jackets",
    "category": "Куртки",
    "title": "Diamond Puffer Black",
    "subtitle": "Чёрный",
    "price": "14 890 ₽",
    "source": "https://hommeplusless.com/allclo/tproduct/797625725-635112761112-diamond-puffer-black",
    "sold": false,
    "intro": "Чёрный пуховик с объёмными рукавами. На матовой ткани рассыпаны светлые точки.",
    "frames": [
      [
        "H10.webp",
        "Diamond Puffer Black",
        "front"
      ],
      [
        "H11.webp",
        "Посадка на модели",
        "look"
      ]
    ]
  },
  {
    "id": "J03",
    "slug": "jackets",
    "category": "Куртки",
    "title": "Diamond Leo Puffer Brown",
    "subtitle": "Коричневый",
    "price": "14 890 ₽",
    "source": "https://hommeplusless.com/allclo/tproduct/797625725-269795496823-diamond-leo-puffer-brown",
    "sold": false,
    "intro": "Леопардовый принт в оттенках коричневого. Высокий воротник переходит в объёмный капюшон.",
    "frames": [
      [
        "H20.webp",
        "Diamond Leo Puffer Brown",
        "front"
      ],
      [
        "H21.webp",
        "Посадка на модели",
        "look"
      ]
    ]
  },
  {
    "id": "J04",
    "slug": "jackets",
    "category": "Куртки",
    "title": "Diamond Bomber",
    "subtitle": "Чёрный",
    "price": "12 890 ₽",
    "source": "https://hommeplusless.com/allclo/tproduct/797625725-453763164572-diamond-bomber",
    "sold": false,
    "intro": "Короткий бомбер с капюшоном. Широкая резинка собирает объём у пояса и на запястьях.",
    "frames": [
      [
        "H30.webp",
        "Diamond Bomber",
        "front"
      ],
      [
        "H31.webp",
        "Посадка на модели",
        "look"
      ]
    ]
  }
,
 {id:'P01', slug:'perfume',category:'Ароматы', title:'Цитрус и чай',subtitle:'Парфюмерная вода',price:'',
  intro:'Сначала — терпкая цедра бергамота. Затем проступает тёплый, чуть дымный чёрный чай.',
  extra:'Прозрачный цилиндрический флакон с чёрным колпачком. На коробке цвета слоновой кости повторяются название и номер аромата.',
  info:'Флакон и упаковка',frames:[
  ['P01.webp','Флакон с коробкой','pack'],['P01open.webp','Открытый распылитель','pack'],['P01.webp','Бумага и печать','print'],['P01open.webp','Деталь распылителя','spray'],['P01ad.webp','Бергамот и чай','pack']]}
,
 ...[
 ['P02','Ирис и дерево','Пудровый ирис и сухая древесина. В шлейфе остаётся тонкий запах кедровой стружки.'],
 ['P03','Груша и кедр','Зелёная груша с лёгкой кислинкой. Сладость постепенно уступает место прохладному кедру.'],
 ['P04','Амбра и дым','Тёплая амбра и древесные смолы. Через несколько минут появляется тонкая дымная нота.']
 ].map(([id,title,intro])=>({id,title,intro,slug:'perfume',category:'Ароматы',subtitle:'Парфюмерная вода',price:'',
 frames:[[id+'.webp',title,'pack'],[id+'.webp','Деталь упаковки','print']]}))
];
