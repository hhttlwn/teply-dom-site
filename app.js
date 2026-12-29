(function(){
  let currentLang="ru";
  try{const savedLanguage=localStorage.getItem("jampo-language");currentLang=savedLanguage==="ky"||savedLanguage==="en"?savedLanguage:"ru";}catch(e){}
  const rates={
    economy:{min:17000,max:25000,label:"Эконом-комплектация",labelKy:"Үнөмдүү топтом",labelEn:"Budget package",detail:"Фасад ЛДСП, недорогая фурнитура, столешница 38 мм.",detailKy:"ЛДСП фасад, арзан фурнитура, 38 мм үстөл тактайы.",detailEn:"Laminated chipboard fronts, basic hardware, 38 mm worktop."},
    recommended:{min:22000,max:32000,label:"Рекомендованная комплектация",labelKy:"Сунушталган топтом",labelEn:"Recommended package",detail:"Акриловый фасад, средняя фурнитура, столешница 38 мм.",detailKy:"Акрил фасад, орточо фурнитура, 38 мм үстөл тактайы.",detailEn:"Acrylic fronts, mid-range hardware, 38 mm worktop."}
  };
  const packageInput=document.getElementById("kitchen-package");
  const lengthInput=document.getElementById("kitchen-length");
  const total=document.getElementById("estimate-total");
  const perMeter=document.getElementById("estimate-per-meter");
  const wardrobeRates={hinged:{min:75,max:105,label:"Распашной шкаф",labelKy:"Эшиктери ачылма шкаф",labelEn:"Hinged-door wardrobe"},sliding:{min:120,max:180,label:"Шкаф-купе",labelKy:"Жылма эшиктүү шкаф",labelEn:"Sliding-door wardrobe"}};
  const wardrobeType=document.getElementById("wardrobe-type");
  const wardrobeWidth=document.getElementById("wardrobe-width");
  const wardrobeHeight=document.getElementById("wardrobe-height");
  const usdFmt=new Intl.NumberFormat("ru-RU",{maximumFractionDigits:0});
  const somFmt=new Intl.NumberFormat("ru-RU",{maximumFractionDigits:0});
  const requestForm=document.getElementById("request-form");
  const requestType=requestForm.elements.type;
  const otherFurnitureField=document.getElementById("other-furniture-field");
  const otherFurnitureInput=requestForm.elements.otherFurniture;
  function updateOtherFurnitureField(){
    const showOther=requestType.value==="Другая мебель";
    otherFurnitureField.hidden=!showOther;
    otherFurnitureInput.required=showOther;
  }
  requestType.addEventListener("change",updateOtherFurnitureField);
  updateOtherFurnitureField();
  requestForm.addEventListener("submit",function(event){
    event.preventDefault();
    const formData=new FormData(requestForm);
    const type=formData.get("type");
    const otherFurniture=String(formData.get("otherFurniture")||"").trim();
    const name=String(formData.get("name")||"").trim();
    const sizes=String(formData.get("sizes")||"").trim();
    const details=String(formData.get("details")||"").trim();
    const typeKy=type==="Кухня"?"ашкана":type==="Шкаф"?"шкаф":"башка эмерек";
    const typeEn=type==="Кухня"?"kitchen":type==="Шкаф"?"wardrobe":"other furniture";
    const message=currentLang==="en"?[
      "Hello! I’d like to request custom furniture.",
      "Furniture type: "+(type==="Другая мебель"?(otherFurniture||"other furniture"):typeEn),
      "Name: "+(name||"not provided"),
      "Dimensions: "+(sizes||"to be discussed"),
      "Preferences: "+(details||"none")
    ].join("\n"):currentLang==="ky"?[
      "Саламатсызбы! Эмерекке буйрутма бергим келет.",
      "Эмеректин түрү: "+(type==="Другая мебель"?(otherFurniture||"башка эмерек"):typeKy),
      "Аты: "+(name||"көрсөтүлгөн жок"),
      "Өлчөмдөрү: "+(sizes||"тактап алуу керек"),
      "Каалоолору: "+(details||"жок")
    ].join("\n"):[
      "Здравствуйте! Хочу оставить заявку на мебель.",
      "Вид мебели: "+(type==="Другая мебель"?(otherFurniture||type):type),
      "Имя: "+(name||"не указано"),
      "Размеры: "+(sizes||"нужно обсудить"),
      "Пожелания: "+(details||"нет")
    ].join("\n");
    if(type==="Другая мебель"&&!otherFurniture){otherFurnitureInput.focus();return;}
    const phone=event.submitter?.dataset.phone || "996555424216";if(!["996555424216","996556117760"].includes(phone))return;
    window.open("https://wa.me/"+phone+"?text="+encodeURIComponent(message),"_blank","noopener,noreferrer");
  });

const kyTranslations={"Мебель на заказ · Бишкек":"Бишкекте буйрутма менен эмерек","Бесплатная доставка по городу":"Шаар ичинде жеткирүү акысыз","мебель на заказ":"буйрутма эмерек","Направления":"Эмерек түрлөрү","Кухни":"Ашканалар","Шкафы":"Шкафтар","Как работаем":"Кантип иштейбиз","Заявка":"Буйрутма","Контакты":"Байланыш","Связаться ↗":"Байланышуу ↗","Мебель":"Эмерек","для жизни.":"жашоо үчүн.","Создаём мебель под ваши размеры и пожелания. Спокойный дизайн, приятные материалы и внимание к деталям.":"Өлчөмүңүзгө жана каалооңузга ылайык эмерек жасайбыз. Жөнөкөй дизайн, сапаттуу материалдар жана майда-чүйдөсүнө көңүл бурабыз.","Рассчитать кухню":"Ашкананы эсептөө","Оставить заявку":"Буйрутма берүү","Наш подход ↗":"Биздин мамиле ↗","/ 01 МЕБЕЛЬ ДЛЯ ВАШЕГО ДОМА":"/ 01 ҮЙҮҢҮЗ ҮЧҮН ЭМЕРЕК","Мебель на заказ · Жампо Стиль":"Буйрутма эмерек · Jampo style","Ваш дом.":"Сиздин үйүңүз.","Ваши правила.":"Сиздин эрежелериңиз.","Jampo style (Жампо Стиль) — мебель на заказ в Бишкеке. Изготавливаем кухни, шкафы и другую мебель по вашим размерам, с бесплатной доставкой по городу.":"Jampo style — Бишкекте буйрутма менен эмерек жасайт. Ашканаларды, шкафтарды жана башка эмеректерди өлчөмүңүзгө ылайык жасап, шаар ичинде акысыз жеткиребиз.","Вещи с характером":"Өзгөчө мүнөзү бар эмерек","Мягкая мебель, столы и решения для спальни — по индивидуальному заказу.":"Жумшак эмерек, үстөлдөр жана уктоочу бөлмөгө чечимдер — жеке буйрутма боюнча.","Мягкая мебель":"Жумшак эмерек","По вашим размерам":"Өлчөмүңүзгө ылайык","Столы и предметы":"Үстөлдөр жана буюмдар","Под ваш интерьер":"Интерьериңизге ылайык","Для спальни":"Уктоочу бөлмөгө","На заказ":"Буйрутма боюнча","Фотографии показывают примеры стиля интерьера. Стоимость изделий рассчитывается индивидуально.":"Сүрөттөр интерьердин үлгүсүн көрсөтөт. Эмеректин баасы өзүнчө эсептелет.","Спокойная выразительность":"Жөнөкөй көркөмдүк","Красота":"Көрк","в":"","простоте.":"жөнөкөйлүктө.","Подбираем размеры, материалы и отделку вместе с вами. Обсуждаем задачу, согласуем детали и создаём мебель, которая будет удобна именно в вашем доме.":"Өлчөмдөрдү, материалдарды жана жасалгаларды сиз менен чогуу тандайбыз. Тапшырманы талкуулап, деталдарын макулдашып, үйүңүзгө ыңгайлуу эмерек жасайбыз.","Расскажите о своей идее ↗":"Оюңузду айтып бериңиз ↗","От первой мысли до дома":"Алгачкы идеядан үйүңүзгө чейин","Просто и по делу":"Жөнөкөй жана түшүнүктүү","Обсуждаем задачу и подбираем решение под ваш интерьер. Доставка по Бишкеку — бесплатно.":"Тапшырманы талкуулап, интерьериңизге ылайыктуу чечим сунуштайбыз. Бишкек боюнча жеткирүү акысыз.","Обсуждаем":"Талкуулайбыз","Обсуждаем идею, размеры и особенности пространства.":"Идеяны, өлчөмдөрдү жана бөлмөнүн өзгөчөлүктөрүн талкуулайбыз.","Подбираем":"Тандайбыз","Подбираем материалы, цвет, форму и стоимость заказа.":"Материалдарды, түстү, форманы жана буйрутманын баасын тандайбыз.","Создаём":"Жасайбыз","Создаём мебель по согласованным размерам и пожеланиям.":"Макулдашылган өлчөмдөр жана каалоолор боюнча эмерек жасайбыз.","Быстрый расчёт":"Тез эсептөө","Калькулятор кухни":"Ашкана калькулятору","Выбери комплектацию и укажи длину. Покажем примерный диапазон стоимости по цене за погонный метр.":"Топтомду тандап, узундугун көрсөтүңүз. Бааны бир погондук метрге эсептеп, болжолдуу диапазонун көрсөтөбүз.","Комплектация":"Топтом","Эконом — фасад ЛДСП + недорогая фурнитура":"Үнөмдүү — ЛДСП фасады + арзан фурнитура","Рекомендованный — акрил + средняя фурнитура":"Сунушталган — акрил фасад + орточо фурнитура","Фасад ЛДСП, недорогая фурнитура, столешница 38 мм.":"ЛДСП фасад, арзан фурнитура, 38 мм үстөл тактайы.","Длина кухни":"Ашкананын узундугу","пог. м":"погондук м","Укажи общую длину кухонного гарнитура в погонных метрах.":"Ашкана эмерегинин жалпы узундугун погондук метр менен көрсөтүңүз.","Цвета фасадов добавим позже. Дорогую фурнитуру и другие сочетания рассчитаем индивидуально.":"Фасаддардын түстөрүн кийин кошобуз. Кымбат фурнитураны жана башка топтомдорду өзүнчө эсептейбиз.","Так выглядит длина":"Узундугу ушундай көрүнөт","Упрощённая схема кухни. Планировка и детали уточняются при заказе.":"Ашкананын жөнөкөйлөтүлгөн схемасы. Планировка жана деталдар буйрутмада такталат.","Предварительная оценка":"Алдын ала баа","Уже включено":"Камтылган кызматтар","Изготовление · сборка · установка":"Жасоо · чогултуу · орнотуу","Бесплатная доставка по Бишкеку":"Бишкек боюнча акысыз жеткирүү","Базовая мойка · столешница 38 мм":"Негизги раковина · 38 мм үстөл тактайы","Расчёт примерный. Точную стоимость подтвердим после согласования размеров и комплектации.":"Эсеп болжолдуу. Өлчөмдөрдү жана топтомду макулдашкандан кийин так баасын айтабыз.","Подбор и оценка":"Тандоо жана баалоо","Классификатор шкафов":"Шкаф тандоо","Выбери тип шкафа и укажи ширину и высоту. Стоимость считается по площади фасада.":"Шкафтын түрүн тандап, туурасын жана бийиктигин көрсөтүңүз. Баасы фасаддын аянты боюнча эсептелет.","Тип шкафа":"Шкафтын түрү","Распашной":"Эшиктери ачылма","Шкаф-купе":"Жылма эшиктүү шкаф","Ширина":"Туурасы","Высота":"Бийиктиги","Размеры укажи в сантиметрах. Площадь фасада вычисляется как ширина × высота.":"Өлчөмдөрдү сантиметр менен көрсөтүңүз. Фасаддын аянты туурасы × бийиктиги боюнча эсептелет.","Примерная стоимость":"Болжолдуу баа","В сомах":"Сом менен","В долларах":"АКШ доллары менен","Расчёт ориентировочный. Сомовый эквивалент пересчитывается по курсу НБКР на 28.10.2026: 1 $ = 87,4492 сом. Точную цену подтвердит мастер.":"Эсеп болжолдуу. Сом менен баа 28.10.2026 күнкү Улуттук банктын курсу боюнча эсептелди: 1 $ = 87,4492 сом. Так бааны уста ырастайт.","Начнём с вашей идеи":"Идеяңызды ишке ашыралы","Расскажите,":"Айтып бериңиз,","что создать.":"эмне жасайлы.","Оставьте короткую заявку — мастер уточнит детали, материалы и стоимость в WhatsApp.":"Кыскача буйрутма калтырыңыз — уста WhatsApp аркылуу деталдарын, материалдарын жана баасын тактайт.","Jampo style · мебель на заказ в Бишкеке":"Jampo style · Бишкекте буйрутма эмерек","Какая мебель нужна?":"Кандай эмерек керек?","Кухня":"Ашкана","Шкаф":"Шкаф","Другая мебель":"Башка эмерек","Какую именно мебель хотите заказать?":"Кайсы эмеректи жасаткыңыз келет?","Ваше имя":"Атыңыз","Размеры":"Өлчөмдөр","Пожелания":"Каалоолоруңуз","Откроется WhatsApp с готовым сообщением. Проверьте его и нажмите «Отправить».":"WhatsApp даяр билдирүү менен ачылат. Текшерип, «Жөнөтүү» баскычын басыңыз.","Ваш дом, ваша история":"Үйүңүз — өз тарыхыңыз","Есть идея?":"Идеяңыз барбы?","Давайте обсудим.":"Талкуулайлы.","Позвоните или напишите — обсудим вашу идею, сроки и стоимость.":"Чалыңыз же жазыңыз — идеяңызды, мөөнөтүн жана баасын талкуулайбыз.","Позвонить ↗":"Чалуу ↗","Jampo style онлайн":"Jampo style онлайн","Больше наших работ — в Instagram":"Биздин иштер Instagram'да","Подписывайтесь на мастерскую и смотрите новые идеи мебели на заказ.":"Баракчабызга жазылып, буйрутма эмеректин жаңы идеяларын көрүңүз.","Открыть Instagram · @jampo_style ↗":"Instagram'ды ачуу · @jampo_style ↗","Наведите камеру":"Камера менен скандаңыз","Доставка по Бишкеку — бесплатно":"Бишкек боюнча жеткирүү акысыз","Бишкек · Кыргызстан":"Бишкек · Кыргызстан","Фото интерьеров:":"Интерьер сүрөттөрү:","и":"жана","Главное меню":"Башкы меню","Мебель на заказ от Jampo style":"Jampo style буйрутма эмереги","Узнать, как мы работаем":"Кантип иштей турганыбызды билүү","Уменьшить длину":"Узундукту азайтуу","Увеличить длину":"Узундукту көбөйтүү","Схема кухни с перспективой сверху":"Ашкананын үстүнөн көрүнгөн схемасы","Обсудить мягкую мебель":"Жумшак эмеректи талкуулоо","Обсудить столы и предметы":"Үстөлдөрдү жана буюмдарды талкуулоо","Обсудить мебель для спальни":"Уктоочу бөлмөнүн эмерегин талкуулоо","Как к вам обращаться?":"Атыңыз ким?","Например: комод, тумба, прихожая":"Мисалы: комод, тумба, кире беришке шкаф","Например: длина кухни 3 м":"Мисалы: ашкананын узундугу 3 м","Материал, цвет или другие детали":"Материал, түс же башка каалоолор"};
  const enTranslations={"Мебель на заказ · Бишкек":"Custom furniture · Bishkek","Бесплатная доставка по городу":"Free delivery in the city","мебель на заказ":"custom furniture","Направления":"Furniture","Кухни":"Kitchens","Шкафы":"Wardrobes","Как работаем":"How it works","Заявка":"Request","Контакты":"Contact","Связаться ↗":"Get in touch ↗","Мебель":"Furniture","для жизни.":"for living.","Создаём мебель под ваши размеры и пожелания. Спокойный дизайн, приятные материалы и внимание к деталям.":"We make furniture to fit your space and preferences, with thoughtful details and timeless design.","Рассчитать кухню":"Estimate a kitchen","Оставить заявку":"Make an inquiry","Наш подход ↗":"Our approach ↗","/ 01 МЕБЕЛЬ ДЛЯ ВАШЕГО ДОМА":"/ 01 FURNITURE FOR YOUR HOME","Мебель на заказ · Жампо Стиль":"Custom furniture · Jampo style","Ваш дом.":"Your home.","Ваши правила.":"Your way.","Jampo style (Жампо Стиль) — мебель на заказ в Бишкеке. Изготавливаем кухни, шкафы и другую мебель по вашим размерам, с бесплатной доставкой по городу.":"Jampo style makes custom kitchens, wardrobes and other furniture in Bishkek, with free city delivery.","Вещи с характером":"Furniture with character","Мягкая мебель, столы и решения для спальни — по индивидуальному заказу.":"Sofas, tables and bedroom furniture made to order.","Мягкая мебель":"Upholstered furniture","По вашим размерам":"Made to your size","Столы и предметы":"Tables and furniture","Под ваш интерьер":"For your interior","Для спальни":"For the bedroom","На заказ":"Made to order","Фотографии показывают примеры стиля интерьера. Стоимость изделий рассчитывается индивидуально.":"These photos show interior style examples. Each piece is priced individually.","Спокойная выразительность":"Quiet expression","Красота":"Beauty","в":"in","простоте.":"simplicity.","Подбираем размеры, материалы и отделку вместе с вами. Обсуждаем задачу, согласуем детали и создаём мебель, которая будет удобна именно в вашем доме.":"We choose the dimensions, materials and finish with you. We discuss your needs, agree on the details and make furniture that fits your home.","Расскажите о своей идее ↗":"Tell us your idea ↗","От первой мысли до дома":"From first idea to home","Просто и по делу":"Simple and straightforward","Обсуждаем задачу и подбираем решение под ваш интерьер. Доставка по Бишкеку — бесплатно.":"We discuss your project and find a solution for your interior. Delivery in Bishkek is free.","Обсуждаем":"We discuss","Обсуждаем идею, размеры и особенности пространства.":"We discuss your idea, measurements and space.","Подбираем":"We choose","Подбираем материалы, цвет, форму и стоимость заказа.":"We choose the materials, color, shape and price.","Создаём":"We make","Создаём мебель по согласованным размерам и пожеланиям.":"We make furniture to the agreed dimensions and preferences.","Быстрый расчёт":"Quick estimate","Калькулятор кухни":"Kitchen calculator","Выбери комплектацию и укажи длину. Покажем примерный диапазон стоимости по цене за погонный метр.":"Choose a package and enter the length to see an estimated price range per linear metre.","Комплектация":"Package","Эконом — фасад ЛДСП + недорогая фурнитура":"Budget — laminated chipboard fronts + basic hardware","Рекомендованный — акрил + средняя фурнитура":"Recommended — acrylic fronts + mid-range hardware","Фасад ЛДСП, недорогая фурнитура, столешница 38 мм.":"Laminated chipboard fronts, basic hardware, 38 mm worktop.","Длина кухни":"Kitchen length","пог. м":"linear m","Укажи общую длину кухонного гарнитура в погонных метрах.":"Enter the total kitchen length in linear metres.","Цвета фасадов добавим позже. Дорогую фурнитуру и другие сочетания рассчитаем индивидуально.":"More front colors will be added later. Premium hardware and other combinations are priced individually.","Так выглядит длина":"Length preview","Упрощённая схема кухни. Планировка и детали уточняются при заказе.":"A simplified kitchen diagram. The layout and details are confirmed when you order.","Предварительная оценка":"Estimated price","Уже включено":"Included","Изготовление · сборка · установка":"Manufacturing · assembly · installation","Бесплатная доставка по Бишкеку":"Free delivery in Bishkek","Базовая мойка · столешница 38 мм":"Basic sink · 38 mm worktop","Расчёт примерный. Точную стоимость подтвердим после согласования размеров и комплектации.":"This is an estimate. We’ll confirm the exact price after agreeing on the dimensions and package.","Подбор и оценка":"Choose and estimate","Классификатор шкафов":"Wardrobe estimator","Выбери тип шкафа и укажи ширину и высоту. Стоимость считается по площади фасада.":"Choose a wardrobe type and enter its width and height. The estimate is based on the front area.","Тип шкафа":"Wardrobe type","Распашной":"Hinged door","Шкаф-купе":"Sliding-door wardrobe","Ширина":"Width","Высота":"Height","Размеры укажи в сантиметрах. Площадь фасада вычисляется как ширина × высота.":"Enter dimensions in centimetres. Front area is calculated as width × height.","Примерная стоимость":"Estimated price","В сомах":"In som","В долларах":"In US dollars","Расчёт ориентировочный. Сомовый эквивалент пересчитывается по курсу НБКР на 28.10.2026: 1 $ = 87,4492 сом. Точную цену подтвердит мастер.":"This is an estimate. The som equivalent uses the National Bank of the Kyrgyz Republic rate on 28 Oct 2026: 1 USD = 87.4492 som. The maker will confirm the exact price.","Начнём с вашей идеи":"Let’s start with your idea","Расскажите,":"Tell us","что создать.":"what you’d like us to make.","Оставьте короткую заявку — мастер уточнит детали, материалы и стоимость в WhatsApp.":"Send a short inquiry. The maker will confirm the details, materials and price on WhatsApp.","Jampo style · мебель на заказ в Бишкеке":"Jampo style · custom furniture in Bishkek","Какая мебель нужна?":"What furniture do you need?","Кухня":"Kitchen","Шкаф":"Wardrobe","Другая мебель":"Other furniture","Какую именно мебель хотите заказать?":"What would you like us to make?","Ваше имя":"Your name","Размеры":"Dimensions","Пожелания":"Preferences","Откроется WhatsApp с готовым сообщением. Проверьте его и нажмите «Отправить».":"WhatsApp will open with a draft message. Review it and tap Send.","Ваш дом, ваша история":"Your home, your story","Есть идея?":"Have an idea?","Давайте обсудим.":"Let’s talk.","Позвоните или напишите — обсудим вашу идею, сроки и стоимость.":"Call or message us to discuss your idea, timeline and price.","Позвонить ↗":"Call ↗","Jampo style онлайн":"Jampo style online","Больше наших работ — в Instagram":"More of our work on Instagram","Подписывайтесь на мастерскую и смотрите новые идеи мебели на заказ.":"Follow our workshop for new custom furniture ideas.","Открыть Instagram · @jampo_style ↗":"Open Instagram · @jampo_style ↗","Наведите камеру":"Scan with your camera","Доставка по Бишкеку — бесплатно":"Free delivery in Bishkek","Бишкек · Кыргызстан":"Bishkek · Kyrgyzstan","Фото интерьеров:":"Interior photos:","и":"and","Главное меню":"Main menu","Мебель на заказ от Jampo style":"Custom furniture by Jampo style","Узнать, как мы работаем":"Learn how we work","Уменьшить длину":"Decrease length","Увеличить длину":"Increase length","Схема кухни с перспективой сверху":"Top perspective kitchen diagram","Обсудить мягкую мебель":"Ask about upholstered furniture","Обсудить столы и предметы":"Ask about tables and furniture","Обсудить мебель для спальни":"Ask about bedroom furniture","Как к вам обращаться?":"How should we address you?","Например: комод, тумба, прихожая":"For example: dresser, cabinet, entryway unit","Например: длина кухни 3 м":"For example: kitchen length 3 m","Материал, цвет или другие детали":"Material, color or other details"};
  Object.assign(kyTranslations,{"Галерея":"Галерея","Мебель,":"Сиз үчүн","созданная":"жасалган","для вас":"эмерек","Изготавливаем кухни, шкафы и другую мебель по вашим размерам.":"Өлчөмүңүзгө жараша ашкана эмерегин, шкаф жана башка эмеректерди жасайбыз.","Рассчитать стоимость":"Баасын эсептөө","01 / Конструктор":"01 / Конструктор","02 / Конструктор":"02 / Конструктор","Соберите свой шкаф":"Шкафыңызды түзүңүз","Создайте свою кухню":"Ашканаңызды түзүңүз","Идеи для дома":"Үйгө идеялар","Подсветка":"Жарыктандыруу","Открыть ящик":"Суурманы ачуу","Закрыть ящик":"Суурманы жабуу","Закрыть двери":"Эшиктерди жабуу","Открыть двери":"Эшиктерди ачуу","Повернуть влево":"Солго буруу","Повернуть вправо":"Оңго буруу","Поверните модель стрелками":"Моделди жебелер менен буруңуз","Увеличить":"Көбөйтүү","Уменьшить":"Азайтуу","Цвет фасада":"Фасаддын түсү","Дуб":"Эмен","Молочный":"Сүт түстүү","Олива":"Зайтун","Орех":"Жаңгак","Графит":"Графит","Цвета и наполнение показаны для примера. Уточните варианты у мастера.":"Түстөр жана ички түзүлүш мисал катары көрсөтүлгөн. Тандоону уста менен тактаңыз.","Эконом · ЛДСП":"Үнөмдүү · ЛДСП","Рекомендованная · Акрил":"Сунушталган · Акрил","см":"см","Визуализация кухни":"Ашкананын көрүнүшү","40–600 см":"40–600 см","50–350 см":"50–350 см","0.5–30 пог. м":"0.5–30 погондук м","Статичный пример":"Кыймылсыз үлгү","Оставить заявку":"Буйрутма берүү","Переключить язык":"Тилди тандоо"})
Object.assign(enTranslations,{"Галерея":"Gallery","Мебель,":"Furniture,","созданная":"created","для вас":"for you","Изготавливаем кухни, шкафы и другую мебель по вашим размерам.":"We build kitchens, wardrobes and other furniture to your measurements.","Рассчитать стоимость":"Get an estimate","01 / Конструктор":"01 / Design studio","02 / Конструктор":"02 / Design studio","Соберите свой шкаф":"Design your wardrobe","Создайте свою кухню":"Design your kitchen","Идеи для дома":"Ideas for your home","Подсветка":"Lighting","Открыть ящик":"Open drawer","Закрыть ящик":"Close drawer","Закрыть двери":"Close doors","Открыть двери":"Open doors","Повернуть влево":"Rotate left","Повернуть вправо":"Rotate right","Поверните модель стрелками":"Use arrow keys to turn the model","Увеличить":"Increase","Уменьшить":"Decrease","Цвет фасада":"Front colour","Дуб":"Oak","Молочный":"Ivory","Олива":"Olive","Орех":"Walnut","Графит":"Graphite","Цвета и наполнение показаны для примера. Уточните варианты у мастера.":"Colours and fittings are illustrative. Ask us about available options.","Эконом · ЛДСП":"Budget · Chipboard","Рекомендованная · Акрил":"Recommended · Acrylic","см":"cm","Визуализация кухни":"Kitchen concept","40–600 см":"40–600 cm","50–350 см":"50–350 cm","0.5–30 пог. м":"0.5–30 linear m","Статичный пример":"Static example","Оставить заявку":"Request a quote","Переключить язык":"Select language"})
Object.assign(kyTranslations,{"Стиль":"Стиль","Классика":"Классика","Хай-тек":"Хай-тек","Планировка":"Пландоо","Прямая":"Түз","Угловая":"Бурчтуу","П-образная":"П түрүндө","Свет LED":"LED жарыгы","Тёплый":"Жылуу","Нейтральный":"Нейтралдуу","Общая длина кухни":"Ашкананын жалпы узундугу","Наполнение":"Ички түзүлүшү","Комбинированное":"Аралаш","Полки и ящики":"Текчелер жана суурмалар","Штанги и полки":"Кийим илгичтер жана текчелер","Цена ориентировочная. После замера и согласования она может быть ниже. Доставка по Бишкеку бесплатная.":"Баасы болжолдуу. Өлчөп, макулдашкандан кийин төмөн болушу мүмкүн. Бишкек ичинде жеткирүү акысыз.","Состав заказа и стоимость техники, подсветки и монтажа уточните у мастера.":"Жабдуулар, жарыктандыруу жана орнотуу баасын уста менен тактаңыз.","Индивидуальный расчёт":"Жеке эсептөө","Каталог":"Каталог","Готовые решения":"Даяр чечимдер","Адаптируем выбранную модель под ваши размеры или спроектируем мебель с нуля.":"Тандалган үлгүнү өлчөмүңүзгө ылайыктайбыз же жаңы эмерек долбоорлойбуз.","Все":"Баары","Индивидуальный проект ↗":"Жеке долбоор ↗","Концепт":"Концепция","Пример":"Мисал","Уточнить стоимость":"Баасын тактоо","Настроить и рассчитать":"Тандап эсептөө","Обсудить в WhatsApp":"WhatsApp аркылуу талкуулоо","Настроить":"Жөндөө","Здравствуйте! Нужен индивидуальный расчёт.":"Саламатсызбы! Жеке эсептеп бериңизчи.","Встроенная техника":"Камтылган техника","Примерная схема. Длины сторон уточним при замере.":"Болжолдуу схема. Ар бир тарабын өлчөөдө тактайбыз."})
Object.assign(enTranslations,{"Стиль":"Style","Классика":"Classic","Хай-тек":"High-tech","Планировка":"Layout","Прямая":"Straight","Угловая":"L-shaped","П-образная":"U-shaped","Свет LED":"LED lighting","Тёплый":"Warm","Нейтральный":"Neutral","Общая длина кухни":"Total kitchen length","Наполнение":"Interior","Комбинированное":"Combination","Полки и ящики":"Shelves and drawers","Штанги и полки":"Rails and shelves","Цена ориентировочная. После замера и согласования она может быть ниже. Доставка по Бишкеку бесплатная.":"The estimate may be lower after measurement and agreement. Free delivery in Bishkek.","Состав заказа и стоимость техники, подсветки и монтажа уточните у мастера.":"Ask us about appliances, lighting, installation and what is included.","Индивидуальный расчёт":"Custom quote","Каталог":"Catalogue","Готовые решения":"Ready-made designs","Адаптируем выбранную модель под ваши размеры или спроектируем мебель с нуля.":"We adapt each design to your measurements or create a new one from scratch.","Все":"All","Индивидуальный проект ↗":"Bespoke design ↗","Концепт":"Concept","Пример":"Example","Уточнить стоимость":"Ask for a price","Настроить и рассчитать":"Configure and estimate","Обсудить в WhatsApp":"Discuss on WhatsApp","Настроить":"Configure","Здравствуйте! Нужен индивидуальный расчёт.":"Hello! Please provide a custom quote.","Встроенная техника":"Integrated appliances","Примерная схема. Длины сторон уточним при замере.":"Illustrative layout. We will measure each run on site."})
Object.assign(kyTranslations,{"Открыть":"Ачуу","Закрыть":"Жабуу","Открыть всё":"Баарын ачуу","Закрыть всё":"Баарын жабуу","Сдвинуть двери":"Эшиктерди жылдыруу","Дверь":"Эшик","Полотно":"Жылма эшик","Ящик":"Суурма","Духовка":"Меш","Верхняя дверца":"Үстүңкү эшик","Нижняя дверца":"Астыңкы эшик","Выберите деталь":"Бөлүктү тандаңыз","Нажмите на фасад, чтобы открыть. Потяните, чтобы повернуть.":"Ачуу үчүн фасадды басыңыз. Буруу үчүн сүйрөңүз.","Техника и подсветка показаны для примера и не входят в базовый расчёт.":"Техника жана жарыктандыруу үлгү катары көрсөтүлгөн, негизги эсепке кирбейт.","Кухня в 3D":"3D ашкана","Шкаф в 3D":"3D шкаф","Смотреть каталог":"Каталогду көрүү","Студия мебели · Бишкек":"Эмерек студиясы · Бишкек","Показать кухню":"Ашкананы көрсөтүү","Кухни и шкафы на заказ в Бишкеке. Бесплатная доставка по городу.":"Бишкекте буюртма менен ашкана эмеректерин жана шкафтарды жасайбыз. Шаар ичинде жеткирүү акысыз.","Детали":"Бөлүктөр","Схема условная. Для компактных угловых кухонь показан пример с увеличенными секциями.":"Схема шарттуу. Чакан бурчтуу ашканалардын бөлүктөрү үлгүдө чоңойтулган."})
Object.assign(enTranslations,{"Открыть":"Open","Закрыть":"Close","Открыть всё":"Open all","Закрыть всё":"Close all","Сдвинуть двери":"Slide doors","Дверь":"Door","Полотно":"Sliding door","Ящик":"Drawer","Духовка":"Oven","Верхняя дверца":"Upper door","Нижняя дверца":"Base door","Выберите деталь":"Choose a part","Нажмите на фасад, чтобы открыть. Потяните, чтобы повернуть.":"Tap a front to open it. Drag to rotate.","Техника и подсветка показаны для примера и не входят в базовый расчёт.":"Appliances and lighting are illustrative and excluded from the base estimate.","Кухня в 3D":"3D kitchen","Шкаф в 3D":"3D wardrobe","Смотреть каталог":"View designs","Студия мебели · Бишкек":"Furniture studio · Bishkek","Показать кухню":"Explore kitchen","Кухни и шкафы на заказ в Бишкеке. Бесплатная доставка по городу.":"Custom kitchens and wardrobes in Bishkek. Free delivery within the city.","Детали":"Parts","Схема условная. Для компактных угловых кухонь показан пример с увеличенными секциями.":"Illustrative layout. Small corner kitchens use enlarged sections in the preview."})
Object.assign(kyTranslations,{"3D-проект кухни":"Ашкананын 3D долбоору","Платная услуга · Стоимость по запросу":"Акы төлөнүүчү кызмат · Баасы суроо боюнча","Покажем будущую кухню до заказа. Подготовим детальную визуализацию по вашим размерам, планировке, материалам и цветам.":"Буйрутма берерден мурун ашканаңыз кандай болорун көрүңүз. Өлчөмдөрүңүзгө, пландооңузга, материалдарга жана түстөргө жараша деталдуу сүрөт даярдайбыз.","Состав проекта, количество ракурсов, сроки и цену согласуем с вами. Конструктор на сайте остаётся бесплатным.":"Долбоордун курамын, көрүнүштөрдүн санын, мөөнөтүн жана баасын сиз менен макулдашабыз. Сайттагы конструктор акысыз.","Запросить проект в WhatsApp ↗":"WhatsApp аркылуу долбоор сураңыз ↗","Здравствуйте! Хочу заказать платный 3D-проект кухни. Подскажите стоимость, сроки и какие замеры вам нужны.":"Саламатсызбы! Ашкананын акы төлөнүүчү 3D долбооруна буйрутма бергим келет. Баасын, мөөнөтүн жана керектүү өлчөмдөрдү айтып бересизби?"})
Object.assign(enTranslations,{"3D-проект кухни":"3D kitchen design","Платная услуга · Стоимость по запросу":"Paid service · Price on request","Покажем будущую кухню до заказа. Подготовим детальную визуализацию по вашим размерам, планировке, материалам и цветам.":"See your kitchen before ordering. We create a detailed visualisation using your measurements, layout, materials and colours.","Состав проекта, количество ракурсов, сроки и цену согласуем с вами. Конструктор на сайте остаётся бесплатным.":"We agree on the scope, number of views, timing and price with you. The online configurator is free to use.","Запросить проект в WhatsApp ↗":"Request a design on WhatsApp ↗","Здравствуйте! Хочу заказать платный 3D-проект кухни. Подскажите стоимость, сроки и какие замеры вам нужны.":"Hello! I’d like to order a paid 3D kitchen design. What is the price, timeline and which measurements do you need?"})
Object.assign(kyTranslations,{"Фасады":"Фасаддар","По комплектации":"Топтом боюнча","Матовый фасад":"Күңүрт фасад","Глянцевый акрил":"Жалтырак акрил","Рифлёный фасад":"Сайлуу фасад","Ручки и профиль":"Туткалар жана профиль","Стандартные":"Стандарттык","Чёрный металл":"Кара металл","Встроенный профиль":"Камтылган профиль","Столешница":"Үстөл тактайы","Базовая · 38 мм":"Стандарттык · 38 мм","Светлый мрамор":"Ачык мрамор","Тёмный камень":"Кара таш","Под дуб":"Эмен өңдүү","Отделка и фурнитура":"Жасалгалоо жана фурнитура","Варианты для визуализации. Нестандартные материалы и фурнитуру мастер рассчитает отдельно.":"Көрсөтмө үлгүлөр. Өзгөчө материалдар менен фурнитуранын баасын уста өзүнчө эсептейт.","Сохранить PDF":"PDF сактоо","Ссылка на проект":"Долбоордун шилтемеси","Скопировать":"Көчүрүү","Скопировано":"Көчүрүлдү","Закрыть":"Жабуу","Сохранить или распечатать":"Сактоо же басып чыгаруу","Выберите «Сохранить как PDF» в меню печати. На iPhone разверните лист двумя пальцами и выберите «Поделиться» → «Сохранить в Файлы».":"Басып чыгаруу менюсунан «PDF катары сактоо» тандаңыз. iPhone телефондо баракты эки манжа менен чоңойтуп, «Бөлүшүү» → «Файлдарга сактоо» тандаңыз.","Размеры":"Өлчөмдөрү","Подсветка включена":"Жарык күйгүзүлгөн","Подсветка выключена":"Жарык өчүрүлгөн","Визуализация":"Визуалдаштыруу","Сравните отделку":"Жасалгаларды салыштырыңыз","Передвигайте ползунок, чтобы сравнить два варианта одной кухни.":"Бир ашкананын эки түрүн салыштыруу үчүн жылдыргычты сүйрөңүз.","Дуб и латунь":"Эмен жана жез","Графит и камень":"Графит жана таш","Сравнить варианты":"Эки түрдү салыштыруу","Быстрые действия":"Тез аракеттер","Кухни на заказ в Бишкеке":"Бишкекте буюртма менен ашканалар","Шкафы-купе в Бишкеке":"Бишкектеги жылма эшиктүү шкафтар","Сравнить и выбрать":"Салыштырып тандоо","Пример без учёта выбранной отделки":"Тандалган жасалгасы көрсөтүлбөгөн үлгү","Проект мебели":"Эмерек долбоору","Размер и отделка":"Өлчөм жана жасалга","Класс фурнитуры":"Фурнитуранын классы","Средняя":"Орточо","Базовая":"Негизги","Техника и подсветка показаны для примера и не входят в базовый расчёт.":"Техника жана жарыктандыруу үлгү катары көрсөтүлгөн, негизги эсепке кирбейт."})
Object.assign(enTranslations,{"Фасады":"Fronts","По комплектации":"Standard finish","Матовый фасад":"Matte finish","Глянцевый акрил":"Gloss acrylic","Рифлёный фасад":"Fluted front","Ручки и профиль":"Handles and profile","Стандартные":"Standard","Чёрный металл":"Black metal","Встроенный профиль":"Recessed profile","Столешница":"Worktop","Базовая · 38 мм":"Standard · 38 mm","Светлый мрамор":"Light marble","Тёмный камень":"Dark stone","Под дуб":"Oak effect","Отделка и фурнитура":"Finishes and hardware","Варианты для визуализации. Нестандартные материалы и фурнитуру мастер рассчитает отдельно.":"Illustrative finishes. Custom materials and hardware require a separate quote.","Сохранить PDF":"Save PDF","Ссылка на проект":"Project link","Скопировать":"Copy","Скопировано":"Copied","Закрыть":"Close","Сохранить или распечатать":"Save or print","Выберите «Сохранить как PDF» в меню печати. На iPhone разверните лист двумя пальцами и выберите «Поделиться» → «Сохранить в Файлы».":"Choose Save as PDF in the print menu. On iPhone, spread two fingers on the preview, then tap Share → Save to Files.","Размеры":"Dimensions","Подсветка включена":"Lighting on","Подсветка выключена":"Lighting off","Визуализация":"Visualisation","Сравните отделку":"Compare finishes","Передвигайте ползунок, чтобы сравнить два варианта одной кухни.":"Drag the divider to compare two finishes on the same kitchen.","Дуб и латунь":"Oak and brass","Графит и камень":"Graphite and stone","Сравнить варианты":"Compare finishes","Быстрые действия":"Quick actions","Кухни на заказ в Бишкеке":"Custom kitchens in Bishkek","Шкафы-купе в Бишкеке":"Sliding wardrobes in Bishkek","Сравнить и выбрать":"Compare and choose","Пример без учёта выбранной отделки":"Static example without your finish selections","Проект мебели":"Furniture design","Размер и отделка":"Dimensions and finish","Класс фурнитуры":"Hardware grade","Средняя":"Mid-range","Базовая":"Basic","Техника и подсветка показаны для примера и не входят в базовый расчёт.":"Appliances and lighting are illustrative and excluded from the base estimate."})
const normalizeI18n=value=>String(value).replace(/\u00a0/g," ").replace(/\s+/g," ").trim();
Object.assign(kyTranslations,{"Разобрать":"Ажыратуу","Разборка кухни":"Ашкананы ажыратуу","Собрать":"Чогултуу","День":"Күндүз","Вечер":"Кеч","Увеличить":"Чоңойтуу","Уменьшить":"Кичирейтүү","Назад":"Артка","Далее":"Кийинки","Пример интерьера":"Интерьердин үлгүсү","Открыть изображение":"Сүрөттү ачуу","Масштаб":"Масштаб"})
Object.assign(enTranslations,{"Разобрать":"Explode","Разборка кухни":"Exploded view","Собрать":"Assemble","День":"Day","Вечер":"Evening","Увеличить":"Zoom in","Уменьшить":"Zoom out","Назад":"Previous","Далее":"Next","Пример интерьера":"Interior example","Открыть изображение":"View image","Масштаб":"Zoom"})
  const originalTextNodes=new WeakMap();
  const originalAttributes=new WeakMap();
  function translateStatic(lang){
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode())){
      const tag=node.parentElement?.tagName;
      if(node.parentElement.closest(".viewport"))continue;if(node.parentElement.closest('.part-list'))continue;if(tag==="SCRIPT"||tag==="STYLE")continue;
      if(!originalTextNodes.has(node))originalTextNodes.set(node,node.nodeValue);
      const original=originalTextNodes.get(node);
      if(lang==="ru"){node.nodeValue=original;continue;}
      const activeTranslations=lang==="ky"?kyTranslations:enTranslations;
      const leading=original.match(/^\s*/)?.[0]||"";
      const trailing=original.match(/\s*$/)?.[0]||"";
      const key=normalizeI18n(original);
      if(Object.prototype.hasOwnProperty.call(activeTranslations,key))node.nodeValue=leading+activeTranslations[key]+trailing;
    }
    document.querySelectorAll("[placeholder],[aria-label],[alt]").forEach(element=>{
      ["placeholder","aria-label","alt"].forEach(attribute=>{
        if(!element.hasAttribute(attribute))return;
        let saved=originalAttributes.get(element);
        if(!saved){saved={};originalAttributes.set(element,saved);}
        if(!(attribute in saved))saved[attribute]=element.getAttribute(attribute);
        const original=saved[attribute];
        const activeTranslations=lang==="ky"?kyTranslations:enTranslations;
        element.setAttribute(attribute,lang==="ru"?original:(activeTranslations[normalizeI18n(original)]??original));
      });
    });
    document.documentElement.lang=lang;
    document.querySelectorAll('.guides a').forEach(a=>{
      const section=a.getAttribute('href').split('/')[0]
      a.href=section+'/'+(lang==='ru'?'':lang+'/')
    })
    const toggle=document.getElementById("language-toggle");
toggle.value=lang;
    document.title=lang==="ru"?"Jampo style (Жампо Стиль) — мебель на заказ в Бишкеке":lang==="ky"?"Jampo style — Бишкекте буйрутма эмерек":"Jampo style — custom furniture in Bishkek";
    const description=document.querySelector('meta[name="description"]');
    if(description)description.content=lang==="ru"?"Jampo style — мебель на заказ в Бишкеке: кухни, шкафы и мебель по вашим размерам. Бесплатная доставка по городу. Рассчитайте кухню или шкаф на сайте.":lang==="ky"?"Jampo style — Бишкекте ашканаларды, шкафтарды жана башка эмеректерди буйрутма менен жасоо. Шаар ичинде жеткирүү акысыз.":"Jampo style makes custom kitchens, wardrobes and other furniture in Bishkek. Free city delivery.";
  }

const $=sel=>document.querySelector(sel)
const tr=s=>currentLang==='ru'?s:((currentLang==='en'?enTranslations:kyTranslations)[s]||s)
const fmt=new Intl.NumberFormat("ru-RU")
const numbers=[wardrobeWidth,wardrobeHeight,lengthInput]
function read(input){
 const raw=input.value.trim().replace(',','.')
 const n=Number(raw), valid=/^(?:\d+|\d*\.\d+)$/.test(raw)&&n>=+input.dataset.min&&n<=+input.dataset.max
 input.setAttribute('aria-invalid',String(!valid))
 $('#'+input.id+'-hint').hidden=valid
 return valid?n:null
}
function send(w,message){
 const box=w?$('.wardrobe'):$('.kitchen')
 if(message&&customFinish(box))message+=' · '+[...box.querySelectorAll('.finish select')].map(choice).join(' · ')
 box.querySelectorAll('.wa a').forEach((a,i)=>{
   if(!message){a.removeAttribute('href');a.setAttribute('aria-disabled','true');return}
   a.removeAttribute('aria-disabled')
   a.href='https://wa.me/'+(i?'996556117760':'996555424216')+'?text='+encodeURIComponent(message+' '+tr('Цвет фасада')+': '+box.querySelector('.color-name').textContent+'.')
 })
}

// Native modal handles focus containment. A zoomed picture pans via native scrolling.
const viewer=$('#viewer'),pan=viewer.querySelector('.pan'),picture=pan.querySelector('img')
const zoom=viewer.querySelector('.zoom')
let slides=[],cursor=0,trigger,swipe
const photos=['collection-sofa.jpeg','collection-chair.jpeg','collection-room.jpeg']
const sources=['Clay Banks','Rochelle Lee','Caroline Badran']
function magnify(show,fx=.5,fy=.5){
 pan.classList.toggle('large',show)
 zoom.setAttribute('aria-pressed',String(show))
 zoom.textContent=tr(show?'Уменьшить':'Увеличить')
 pan.scrollTo(pan.scrollWidth*fx-pan.clientWidth/2,pan.scrollHeight*fy-pan.clientHeight/2)
}
function slide(step){
 cursor=(cursor+step+slides.length)%slides.length
 const item=slides[cursor],index=photos.indexOf(item.image)
 picture.src=item.image==='kitchen-768.webp'?'kitchen-1536.webp':item.image
 picture.alt=item.name[['ru','ky','en'].indexOf(currentLang)]
 $('#image-title').textContent=picture.alt
 viewer.querySelector('output').textContent=(cursor+1)+' / '+slides.length
 viewer.querySelector('p').textContent=index<0?tr('Концепт')+' · Jampo Style':tr('Пример интерьера')+' · '+sources[index]+' / Unsplash'
 magnify(false)
 if(!minimal.matches)picture.animate([{opacity:.5,transform:'scale(1.025)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
}
function gallery(items,item,opener){
 trigger=opener;slides=items;cursor=items.indexOf(item)
 viewer.showModal();slide(0)
}
viewer.querySelector('.exit').onclick=()=>viewer.close()
viewer.onclose=()=>{trigger?.focus({preventScroll:true});picture.removeAttribute('src');swipe=null}
viewer.querySelector('.back').onclick=()=>slide(-1)
viewer.querySelector('.forward').onclick=()=>slide(1)
zoom.onclick=()=>magnify(!pan.classList.contains('large'))
viewer.onkeydown=e=>{
 const arrows=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']
 if(e.key==='+'||e.key==='=')magnify(true)
 if(e.key==='-')magnify(false)
 if(!arrows.includes(e.key))return
 e.preventDefault()
 const i=arrows.indexOf(e.key)
 if(pan.classList.contains('large'))pan.scrollBy([-70,70,0,0][i],[0,0,-70,70][i])
 else if(i<2)slide(i?1:-1)
}
pan.onpointerdown=e=>{
 if(e.isPrimary)swipe={x:e.clientX,y:e.clientY,large:pan.classList.contains('large'),mouse:e.pointerType==='mouse'}
 pan.setPointerCapture(e.pointerId)
}
pan.onpointermove=e=>{
 if(swipe?.large&&swipe.mouse&&e.buttons)pan.scrollBy(-e.movementX,-e.movementY)
}
pan.onpointercancel=()=>{swipe=null}
pan.onpointerup=e=>{
 if(!swipe||!e.isPrimary)return
 const dx=e.clientX-swipe.x,dy=e.clientY-swipe.y,rect=pan.getBoundingClientRect()
 if(Math.hypot(dx,dy)<7)magnify(!swipe.large,(swipe.x-rect.left)/rect.width,(swipe.y-rect.top)/rect.height)
 else if(!swipe.large&&Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy))slide(dx>0?-1:1)
 swipe=null
}
const cards=[...document.querySelectorAll('.collection .card')]
cards.forEach((card,i)=>{
 const button=document.createElement('button')
 button.className='inspect'
 button.setAttribute('aria-label','Открыть изображение')
 button.onclick=()=>{
   const items=cards.map((c,n)=>({image:photos[n],name:Array(3).fill(c.querySelector('h3').textContent)}))
   gallery(items,items[i],button)
 }
 card.append(button)
})

const studios=[...document.querySelectorAll('.stage')].map((el,i)=>{
 const unit=el.closest('.studio'), w=!i
 const open=el.querySelector('.open'),light=el.querySelector('.light')
 const colors=[...unit.querySelectorAll('.swatches button')]
 const data={tr,w,angle:w?-.2:.19,open:w,on:true,color:0,valid:true}
 const swatchGroups=[...unit.querySelectorAll('.finish select')].map(select=>{
  const tray=document.createElement('div')
  tray.className='samples '+select.className+'-tray'
  const buttons=[...select.options].map(option=>{
   const b=document.createElement('button')
   b.type='button';b.dataset.texture=option.value
   b.onclick=()=>{select.value=option.value;refresh()}
   tray.append(b);return b
  })
  select.parentElement.after(tray)
  return ()=>buttons.forEach((b,n)=>{
    b.title=select.options[n].textContent
    b.setAttribute('aria-label',b.title)
    b.setAttribute('aria-pressed',String(n===select.selectedIndex))
  })
 })
 const range=el.querySelector('.separate'),night=el.querySelector('.night'),unpack=el.querySelector('.unpack')
 function panel(){
  if(w)return
  el.classList.toggle('dusk',!!data.evening&&!el.classList.contains('static'))
  night.setAttribute('aria-pressed',String(!!data.evening))
  night.querySelector('span').textContent=tr(data.evening?'День':'Вечер')
  unpack.textContent=tr(data.spread?'Собрать':'Разобрать')
  unpack.setAttribute('aria-pressed',String(!!data.spread))
  range.value=Math.round((data.spread||0)*100)
  range.setAttribute('aria-valuetext',range.value+'%')
 }
 if(!w){
  const separate=n=>{data.spread=n;panel();data.render?.()}
  data.assemble=()=>separate(0)
  range.oninput=()=>separate(+range.value/100)
  unpack.onclick=()=>separate(data.spread?0:1)
  night.onclick=()=>{data.evening=!data.evening;refresh()}
 }
 const paint=()=>{
   panel()
   swatchGroups.forEach(update=>update())
   unit.querySelector('.color-name').textContent=colors[data.color].getAttribute('aria-label')
   colors.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===data.color)))
   light.setAttribute('aria-pressed',String(data.on))
   open.setAttribute('aria-pressed',String(data.open))
   data.sync?.()
   el.classList.toggle('invalid',!data.valid)
   el.querySelector('.horizontal').textContent=!data.valid?'—':w?data.width+' '+tr('см'):data.length+' '+tr('пог. м')
   if(w)el.querySelector('.vertical').textContent=data.valid?data.height+' '+tr('см'):'—'
   if(data.valid)data.render?.()
   if(el.classList.contains('static'))el.querySelector('.stage-head span').textContent=tr('Статичный пример')
 }
 function turn(delta){if(!data.valid)return;data.angle+=delta;data.render?.()}
 colors.forEach((b,i)=>b.onclick=()=>{data.color=i;refresh()})
 light.onclick=()=>{data.on=!data.on;refresh()}
 open.onclick=()=>data.all?.()
 el.querySelectorAll('.rotate').forEach(b=>b.onclick=()=>turn(+b.dataset.direction*.42))
 const view=el.querySelector('.viewport')
 view.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowRight'?.22:-.22)}}
 let x,start,moved
 view.onpointerdown=e=>{if(e.button!==0||!data.valid)return;x=e.clientX;start=data.angle;moved=false;view.setPointerCapture(e.pointerId)}
 view.onpointermove=e=>{if(x==null)return;let dx=e.clientX-x;if(Math.abs(dx)>4)moved=true;if(moved){data.angle=start+dx*.011;data.render?.()}}
 view.onpointerup=e=>{if(x!=null&&!moved&&data.valid&&!el.classList.contains('static'))data.hit?.(e.clientX,e.clientY);x=null}
 view.onpointercancel=view.onlostpointercapture=()=>{x=null}
 return {el,paint,data}
})
const design=$('#design'),layout=$('#layout'),led=$('#led'),filling=$('#filling')
const choice=el=>el.selectedOptions[0].textContent

// Keep the public link limited to enumerated design options and dimensions.
function fields(s){
 const unit=s.el.closest('.studio')
 return [...unit.querySelectorAll('.settings select,.counter input')].map(e=>[e.id||e.className,e])
}
function config(s){
 const query=new URLSearchParams({model:s.data.w?'wardrobe':'calculator',lang:currentLang,finish:String(s.data.color),light:s.data.on?'1':'0'})
 if(s.data.evening)query.set("evening","1")
 for(const [key,e] of fields(s))query.set(key,e.tagName==='SELECT'?e.value:String(+e.value.trim().replace(',','.')))
 return location.origin+location.pathname+'?'+query+'#'+query.get('model')
}
function restore(){
 const q=new URLSearchParams(location.search)
 const s=studios.find(s=>s.el.closest('.studio').id===q.get('model'))
 if(!s)return
 const clean=[]
 for(const [key,e] of fields(s)){
   if(!q.has(key))continue
   const v=q.get(key)
   if(e.tagName==='SELECT'){
     if(![...e.options].some(o=>o.value===v))return
   }else if(!/^\d{1,3}([.,]\d{1,3})?$/.test(v)||+v.replace(',','.')<+e.dataset.min||+v.replace(',','.')>+e.dataset.max)return
   clean.push([e,v])
 }
 for(const [e,v] of clean)e.value=v
 if(/^[0-4]$/.test(q.get('finish')))s.data.color=Number(q.get('finish'))
 s.data.on=q.get('light')!=='0'
 s.data.evening=!s.data.w&&q.get('evening')==='1'
 if(['en','ru','ky'].includes(q.get('lang')))currentLang=q.get('lang')
 if(clean.some(([e])=>e.closest('.finish')&&e.value!=='base'))s.el.closest('.studio').querySelector('.finish').open=true
}
function customFinish(unit){
 return [...unit.querySelectorAll('.finish select')].some(e=>e.value!=='base')
}
function specs(s){
 const unit=s.el.closest('.studio'),d=s.data
 const pairs=[[tr('Размеры'),d.w?d.width+' × '+d.height+' '+tr('см'):d.length+' '+tr('пог. м')]]
 const add=(name,e)=>pairs.push([tr(name),choice(e)])
 if(d.w){add('Тип шкафа',wardrobeType);add('Наполнение',filling)}
 else{
  add('Стиль',design);add('Планировка',layout);add('Комплектация',packageInput)
  pairs.push([tr('Класс фурнитуры'),tr(d.kind==='recommended'?'Средняя':'Базовая')])
  add('Столешница',unit.querySelector('.countertop'))
 }
 add('Фасады',unit.querySelector('.surface'))
 pairs.push([tr('Цвет фасада'),unit.querySelector('.color-name').textContent])
 add('Ручки и профиль',unit.querySelector('.handle'))
 pairs.push([tr('Подсветка'),d.on?(d.design==='tech'?choice(led):tr('Подсветка включена')):tr('Подсветка выключена')])
 return pairs
}
const pdf=$('#pdf')
function preview(s){
 if(!s.data.valid)return
 const unit=s.el.closest('.studio'),w=s.data.w
 const title=w?choice(wardrobeType):tr('Кухня')
 $('#sheet-title').textContent=title
 $('#pdf time').textContent=new Date().toLocaleDateString(currentLang==='en'?'en-GB':'ru-RU')
 const canvas=$('#pdf canvas'),img=$('#pdf img')
 const captured=!s.el.classList.contains('static')&&s.data.snapshot?.(canvas)
 canvas.hidden=!captured;img.hidden=!!captured
 if(!captured)img.src=s.el.querySelector('img').src
 $('#pdf figcaption').textContent=tr(captured?'Визуализация':'Пример без учёта выбранной отделки')
 const table=$('#pdf dl')
 table.replaceChildren()
 for(const [key,value] of specs(s)){
  const dt=document.createElement('dt'),dd=document.createElement('dd')
  dt.textContent=key;dd.textContent=value;table.append(dt,dd)
 }
 $('#pdf .amount').textContent=[...unit.querySelectorAll('.quote strong,.quote b')].map(e=>e.textContent).filter(Boolean).join('  /  ')
 $('#pdf .policy').textContent=unit.querySelector('.disclaimer').textContent
 $('#pdf .sheet-note').textContent=w?$('.wardrobe-note').textContent:tr('Техника и подсветка показаны для примера и не входят в базовый расчёт.')
 pdf.showModal();pdf.scrollTop=0
}
$('#pdf .dismiss').onclick=()=>pdf.close()
$('#pdf .print').onclick=()=>window.print()
for(const s of studios){
 const unit=s.el.closest('.studio')
 for(const input of unit.querySelectorAll('.finish select'))input.onchange=refresh
 unit.querySelector('.save').onclick=()=>preview(s)
 const shared=unit.querySelector('.shared'),url=shared.querySelector('input'),copy=shared.querySelector('button')
 unit.querySelector('.share').onclick=()=>{
   if(!s.data.valid)return
   shared.hidden=!shared.hidden
   if(!shared.hidden){url.value=config(s);url.select();copy.textContent=tr('Скопировать')}
 }
 copy.onclick=async()=>{url.select();try{await navigator.clipboard.writeText(url.value);copy.textContent=tr('Скопировано')}catch{url.focus();url.select()}}
}
restore()

for(const control of [design,layout,led,filling])control.onchange=()=>{
 if(control===design)studios[1].data.color=design.value==='tech'?4:0
 if(control===layout)studios[1].data.angle=layout.value==='straight'?.25:.39
 refresh()
}
function refresh(){
 $('#project-link').href='https://wa.me/996555424216?text='+encodeURIComponent(tr('Здравствуйте! Хочу заказать платный 3D-проект кухни. Подскажите стоимость, сроки и какие замеры вам нужны.'))
 const tech=design.value==='tech',custom=tech||layout.value!=='straight'||customFinish($('.kitchen'))
 $('#temperature').hidden=!tech
 $('.compact-note').hidden=layout.value==='straight'||Number(lengthInput.value.replace(',','.'))>=(layout.value==='u'?4.6:2.9)
 $('.calc-includes').hidden=custom
 $('.custom-note').hidden=!custom
 studios[0].data.filling=filling.value
 Object.assign(studios[1].data,{design:design.value,layout:layout.value,led:led.value})
 const concept=tr('Здравствуйте! Нужен индивидуальный расчёт.')

 if(!Object.hasOwn(rates,packageInput.value)||!Object.hasOwn(wardrobeRates,wardrobeType.value))return;
 const width=Math.round(read(wardrobeWidth)),height=Math.round(read(wardrobeHeight))
 const length=Math.round(read(lengthInput)*10)/10
 Object.assign(studios[0].data,{width,height,kind:wardrobeType.value,valid:!!(width&&height)})
 Object.assign(studios[1].data,{length,kind:packageInput.value,valid:!!length})
 studios.forEach(s=>{
  const unit=s.el.closest('.studio'),control=key=>unit.querySelector('.'+key)?.value||'base'
  const changes=[control('surface'),control('handle'),control('countertop')]
  Object.assign(s.data,{surface:changes[0],handle:changes[1],counter:changes[2]})
  unit.querySelectorAll('.export button').forEach(b=>b.disabled=!s.data.valid)
  unit.querySelector('.shared').hidden=true
  s.paint()
 })
 const currency=currentLang==='en'?' som':' сом'
 const num=n=>String(n).replace('.',currentLang==='en'?'.':',')
 const label=item=>currentLang==='en'?item.labelEn:currentLang==='ky'?item.labelKy:item.label
 if(width&&height){
   const item=wardrobeRates[wardrobeType.value],wardrobeLabel=label(item)
   const area=width*height/10000,areaLabel=num(+area.toFixed(2))
   const minUsd=area*item.min,maxUsd=area*item.max
   const minSom=Math.round(minUsd*87.4492/100)*100,maxSom=Math.round(maxUsd*87.4492/100)*100
   $('#wardrobe-area').textContent=areaLabel+' m² · '+item.min+'–'+item.max+' $/m²'
   $('#wardrobe-som').textContent=somFmt.format(minSom)+'–'+somFmt.format(maxSom)+currency
   $('#wardrobe-usd').textContent=usdFmt.format(minUsd)+'–'+usdFmt.format(maxUsd)+' $'
   const message=currentLang==="ky"?"Саламатсызбы! Шкафты эсептеп бериңизчи: "+wardrobeLabel.toLowerCase()+", туурасы "+width+" см, бийиктиги "+height+" см, фасаддын аянты "+areaLabel+" м². Болжолдуу баа: "+usdFmt.format(minUsd)+"–"+usdFmt.format(maxUsd)+" $ / "+somFmt.format(minSom)+"–"+somFmt.format(maxSom)+" сом.":currentLang==="en"?"Hello! Please estimate a wardrobe: "+wardrobeLabel.toLowerCase()+", width "+width+" cm, height "+height+" cm, front area "+areaLabel+" m². Estimated price: "+usdFmt.format(minUsd)+"–"+usdFmt.format(maxUsd)+" USD / "+somFmt.format(minSom)+"–"+somFmt.format(maxSom)+" som.":"Здравствуйте! Хочу рассчитать шкаф: "+wardrobeLabel.toLowerCase()+", ширина "+width+" см, высота "+height+" см, площадь фасада "+areaLabel+" м². Предварительная оценка: "+usdFmt.format(minUsd)+"–"+usdFmt.format(maxUsd)+" $ / "+somFmt.format(minSom)+"–"+somFmt.format(maxSom)+" сом.";
    
   if(filling.value==='standard'&&!customFinish($('.wardrobe')))send(true,message)
   else{
     $('#wardrobe-area').textContent=areaLabel+' m²'
     $('#wardrobe-usd').textContent=''
     $('#wardrobe-som').textContent=tr('Индивидуальный расчёт')
     send(true,[concept,wardrobeLabel,width+' × '+height+' '+tr('см'),choice(filling)].join(' · '))
   }
 }else{
   $('#wardrobe-area').textContent=$('#wardrobe-som').textContent=$('#wardrobe-usd').textContent='—'
   send(true,null)
 }
 const item=rates[packageInput.value],itemLabel=label(item)
 $('#package-detail').textContent=currentLang==='en'?item.detailEn:currentLang==='ky'?item.detailKy:item.detail
 if(length){
  const min=Math.round(item.min*length),max=Math.round(item.max*length),lengthLabel=num(length)
  total.textContent=fmt.format(min)+'–'+fmt.format(max)+currency
  perMeter.textContent=fmt.format(item.min)+'–'+fmt.format(item.max)+currency+' / '+tr('пог. м')
  const message=currentLang==="ky"?"Саламатсызбы! Ашканага эсеп чыгарып бериңизчи: "+itemLabel.toLowerCase()+", узундугу "+lengthLabel+" погондук метр. Сайттагы болжолдуу баа: "+fmt.format(min)+"–"+fmt.format(max)+" сом. Үстөл тактайы 38 мм.":currentLang==="en"?"Hello! Please estimate a kitchen: "+itemLabel.toLowerCase()+", length "+lengthLabel+" linear metres. Estimated website price: "+fmt.format(min)+"–"+fmt.format(max)+" som. 38 mm worktop.":"Здравствуйте! Рассчитайте, пожалуйста, кухню: "+itemLabel.toLowerCase()+", длина "+lengthLabel+" пог. м. Предварительная стоимость на сайте: "+fmt.format(min)+"–"+fmt.format(max)+" сом. Столешница 38 мм.";
    
  if(!custom)send(false,message)
  else{
   total.textContent=tr('Индивидуальный расчёт')
   perMeter.textContent=tr('Примерная схема. Длины сторон уточним при замере.')
   send(false,[concept,tr('Кухня'),choice(design),choice(layout),lengthLabel+' '+tr('пог. м'),itemLabel,tech?tr('Встроенная техника')+' · LED '+choice(led):''].filter(Boolean).join(' · '))
  }
 }else{total.textContent=perMeter.textContent='—';send(false,null)}
}
numbers.forEach(input=>{
 input.oninput=refresh
 input.closest('.counter').querySelectorAll('button').forEach(b=>b.onclick=()=>{
  const n=Number(input.value.replace(',','.')),min=+input.dataset.min,max=+input.dataset.max
  input.value=String(Math.max(min,Math.min(max,Math.round(((n||0)+b.dataset.step*input.dataset.stepSize)*10)/10)))
  refresh()
 })
})
wardrobeType.onchange=packageInput.onchange=refresh
const lamp=$('.photo-light')
lamp.onclick=()=>lamp.setAttribute('aria-pressed',!$('.photo').classList.toggle('dim'))
$('#language-toggle').onchange=e=>{
 currentLang=e.target.value
 try{localStorage.setItem('jampo-language',currentLang)}catch{}
 translateStatic(currentLang);refresh();catalog()
}
translateStatic(currentLang);refresh()
let filter='all'
function catalog(){
 const lang=['ru','ky','en'].indexOf(currentLang)
 const container=$('.models')
 container.replaceChildren()
 function add(tag,parent,text){
   const node=document.createElement(tag)
   if(text)node.textContent=text
   parent.append(node);return node
 }
 for(const m of window.jampoModels){
   if(filter!=='all'&&m.category!==filter)continue
   const card=add('article',container)
   const cover=add('div',card)
   const img=add('img',cover);img.loading='lazy';img.src=m.image;img.alt=m.name[lang]
   add('span',cover,tr(m.options?'Концепт':'Пример'))
   const enlarge=add('button',cover)
   enlarge.className='inspect'
   enlarge.setAttribute('aria-label',tr('Открыть изображение')+' · '+m.name[lang])
   enlarge.onclick=()=>gallery(window.jampoModels.filter(item=>filter==='all'||item.category===filter),m,enlarge)
   add('h3',card,m.name[lang]);add('p',card,m.spec[lang])
   const custom=!m.options||m.options.design==='tech'
   add('small',card,tr(custom?'Индивидуальный расчёт':'Уточнить стоимость'))
   if(m.options){
    const link=add('a',card,tr(custom?'Настроить':'Настроить и рассчитать')+' ↗')
    const wardrobe=m.category==='wardrobe'
    link.href=wardrobe?'#wardrobe':'#calculator'
    link.onclick=()=>{
     studios[wardrobe?0:1].el.closest('.studio').querySelectorAll('.finish select').forEach(e=>e.value='base')
     for(const [id,v] of Object.entries(m.options))document.getElementById(id).value=v
     Object.assign(studios[wardrobe?0:1].data,{reset:Date.now(),spread:0,evening:false,color:m.color,angle:wardrobe?-.28:.25,open:wardrobe&&m.options['wardrobe-type']==='hinged',on:true})
     refresh()
    }
   }
   const wa=add('a',card,tr('Обсудить в WhatsApp')+' ↗')
   wa.href='https://wa.me/996555424216?text='+encodeURIComponent([tr('Здравствуйте! Нужен индивидуальный расчёт.'),m.name[lang],m.spec[lang]].join(' '))
   wa.rel='noopener noreferrer';wa.target='_blank'
 }
}
document.querySelectorAll('[data-filter]').forEach(button=>button.onclick=()=>{
 filter=button.dataset.filter
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===button))
 catalog()
})
catalog()
const menu=$('.menu')
function toggle(show){menu.setAttribute('aria-expanded',show);$('#nav').classList.toggle('visible',show)}
menu.onclick=()=>toggle(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){toggle(false);menu.focus()}})
const minimal=matchMedia('(prefers-reduced-motion: reduce)')
const split=$('.split'),slider=split.querySelector('input')
slider.oninput=()=>split.style.setProperty('--split',slider.value+'%')
const quick=$('.quick'),shortcuts=$('#shortcuts'),quickButton=quick.querySelector('button')
function more(show){shortcuts.hidden=!show;quickButton.setAttribute('aria-expanded',show)}
quickButton.onclick=()=>more(shortcuts.hidden)
document.addEventListener('click',e=>{if(!quickButton.contains(e.target))more(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!shortcuts.hidden){more(false);quickButton.focus()}})
const navLinks=[...document.querySelectorAll('#nav a')]
const sections=navLinks.map(link=>$(link.hash))
function position(){
 quick.hidden=scrollY<innerHeight*.68
 let active=sections.filter(el=>el.getBoundingClientRect().top<=innerHeight*.4).sort((a,b)=>b.getBoundingClientRect().top-a.getBoundingClientRect().top)[0]
 navLinks.forEach(link=>{
  if(active&&active.getBoundingClientRect().bottom>60&&link.hash==='#'+active.id)link.setAttribute('aria-current','location')
  else link.removeAttribute('aria-current')
 })
}
let pending=false
window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(()=>{position();pending=false})}},{passive:true})
position()
const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){
  if(!minimal.matches){
   const photo=e.target.matches('img,.card-visual,.split,.models article>div')
   const frames=photo?[{clipPath:'inset(9% 0 0 round 14px)',opacity:.6},{clipPath:'inset(0% 0 0 round 14px)',opacity:1}]:[{opacity:.5,transform:'translateY(16px)'},{opacity:1,transform:'none'}]
   e.target.animate(frames,{duration:photo?760:490,easing:'cubic-bezier(.2,.75,.18,1)'})
  }
  reveal.unobserve(e.target)
 }
}))
document.querySelectorAll('.studio-title,.service img,.models article>div,.card-visual,.split,.compare h2,.step,.social-copy').forEach(el=>reveal.observe(el))

const frame=$('.frame')
let raf
function scrollMotion(){
 raf=0
 const progress=Math.min(1,Math.max(0,-frame.parentElement.getBoundingClientRect().top/frame.offsetHeight))
 frame.style.transform=minimal.matches?'':'scale('+(1+progress*.065)+')'
}
window.addEventListener('scroll',()=>{if(!raf&&!minimal.matches&&scrollY<innerHeight*2)raf=requestAnimationFrame(scrollMotion)},{passive:true})
minimal.onchange=scrollMotion
const lazy=new IntersectionObserver(entries=>entries.forEach(async entry=>{
 const el=entry.target,s=studios.find(s=>s.el===el)
 s.data.visible=entry.isIntersecting
 if(!entry.isIntersecting||el.classList.contains('static'))return
 if(s.loaded){s.data.render?.();return}
 s.loaded=true
 const fallback=()=>{el.classList.add('static');el.querySelector('.viewport').removeAttribute('tabindex');s.data.render=null;s.paint()}
 try{
   if(navigator.connection?.saveData||navigator.deviceMemory<=2||navigator.hardwareConcurrency<=2)return fallback()
   const {mount}=await import('./studio.js')
   mount(el,s.data,minimal,fallback)
 }catch{fallback()}
}),{rootMargin:'20px'})
studios.forEach(s=>lazy.observe(s.el))
})();

