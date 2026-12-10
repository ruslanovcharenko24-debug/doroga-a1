// Official Irish traffic signs (Traffic Signs Manual, Department of Transport).
// Images live in public/img/signs/<file>.svg; sources and licences: public/img/signs/CREDITS.md.

export interface SignInfo {
  id: string;
  /** Official sign code(s), e.g. "RUS 044" or "RUS 028 + P 051". */
  code: string;
  /** Official English name from the Traffic Signs Manual. */
  official: string;
  /** SVG files (without extension). The first is the sign, the rest are supplementary plates. */
  files: string[];
  title: string;
  meaning: string;
  group: "Скорость" | "Запрет" | "Обязательно" | "Предупреждение" | "Информация";
}

export const SIGN_CATALOG: SignInfo[] = [
  { id: "speed-30", code: "RUS 044", official: "30 km/h speed limit", files: ["RUS-044"], group: "Скорость", title: "Ограничение 30", meaning: "Максимум 30 км/ч на этом участке. Часто жилые улицы и центры городов, где совет уже снизил предел." },
  { id: "speed-50", code: "RUS 043", official: "50 km/h speed limit", files: ["RUS-043"], group: "Скорость", title: "Ограничение 50", meaning: "Максимум 50 км/ч. Типичный предел населённого пункта (built-up area), если нет знака 30." },
  { id: "speed-60", code: "RUS 042", official: "60 km/h speed limit", files: ["RUS-042"], group: "Скорость", title: "Ограничение 60", meaning: "Максимум 60 км/ч. Совпадает с пределом по умолчанию на сельской местной дороге с февраля 2025." },
  { id: "speed-80", code: "RUS 041", official: "80 km/h speed limit", files: ["RUS-041"], group: "Скорость", title: "Ограничение 80", meaning: "Максимум 80 км/ч. Предел по умолчанию на региональной дороге (regional road) вне города." },
  { id: "speed-100", code: "RUS 040", official: "100 km/h speed limit", files: ["RUS-040"], group: "Скорость", title: "Ограничение 100", meaning: "Максимум 100 км/ч. Предел по умолчанию на национальных дорогах (national primary и secondary), пока снижение secondary до 80 не вступило в силу." },
  { id: "speed-120", code: "RUS 039", official: "120 km/h speed limit", files: ["RUS-039"], group: "Скорость", title: "Ограничение 120", meaning: "Максимум 120 км/ч. Предел по умолчанию на автомагистрали (motorway)." },
  { id: "rural-speed", code: "RUS 042A + P 080", official: "Rural speed limit (60 km/h) with SLOW plate", files: ["RUS-042A", "P-080"], group: "Скорость", title: "Сельский предел", meaning: "Белый круг с чёрными диагональными полосами и табличка «Go Mall / SLOW». Ставят на узких местных дорогах; с 7 февраля 2025 года знак означает максимум 60 км/ч (раньше 80), а ехать нужно по условиям дороги." },
  { id: "stop", code: "RUS 027", official: "Stop", files: ["RUS-027"], group: "Запрет", title: "Stop", meaning: "Полная остановка у линии или знака, даже если дорога кажется пустой. Дальше — только когда безопасно." },
  { id: "yield", code: "RUS 026", official: "Yield", files: ["RUS-026"], group: "Запрет", title: "Yield / Géill Slí", meaning: "Уступите дорогу. Остановиться нужно, только если иначе не пропустить тех, у кого приоритет." },
  { id: "no-entry", code: "RUS 050", official: "No entry", files: ["RUS-050"], group: "Запрет", title: "Въезд запрещён", meaning: "Красный круг с белой горизонтальной полосой (RUS 050): въезд в эту сторону запрещён. Часто стоит на выезде с улицы с односторонним движением." },
  { id: "no-left", code: "RUS 013", official: "No left turn", files: ["RUS-013"], group: "Запрет", title: "Налево нельзя", meaning: "Поворот налево запрещён." },
  { id: "no-right", code: "RUS 012", official: "No right turn", files: ["RUS-012"], group: "Запрет", title: "Направо нельзя", meaning: "Поворот направо запрещён." },
  { id: "no-uturn", code: "RUS 017", official: "No U-turn", files: ["RUS-017"], group: "Запрет", title: "Разворот запрещён", meaning: "Красный круг с перечёркнутой стрелкой разворота (RUS 017): разворачиваться здесь нельзя." },
  { id: "no-overtaking", code: "RUS 014", official: "No overtaking", files: ["RUS-014"], group: "Запрет", title: "Обгон запрещён", meaning: "Обгонять другие транспортные средства на этом участке нельзя." },
  { id: "no-parking", code: "RUS 019", official: "No parking", files: ["RUS-019-L-R"], group: "Запрет", title: "Стоянка запрещена", meaning: "Красный круг с буквой P и красной диагональю: стоянка запрещена. Стрелки показывают, что запрет действует в обе стороны от знака. Табличка под знаком может ограничивать запрет определёнными часами." },
  { id: "clearway", code: "RUS 010 + P 051", official: "Clearway with times plate", files: ["RUS-010", "P-051"], group: "Запрет", title: "Clearway", meaning: "Красный круг с красным крестом и табличка с часами. В указанные часы нельзя останавливаться и стоять, кроме как в очереди транспорта." },
  { id: "no-pedestrians", code: "RUS 038", official: "No pedestrians", files: ["RUS-038"], group: "Запрет", title: "Пешеходам нельзя", meaning: "Пешеходам входить на эту дорогу нельзя. Типично перед автомагистралью." },
  { id: "no-cycles", code: "RUS 055", official: "No pedal cycles", files: ["RUS-055"], group: "Запрет", title: "Велосипедам нельзя", meaning: "Велосипедам сюда нельзя. На motorway нельзя и велосипедам, и ученикам, и мопедам." },
  { id: "keep-left", code: "RUS 001", official: "Keep left", files: ["RUS-001"], group: "Обязательно", title: "Держитесь левее", meaning: "Синий круг: объезжайте препятствие или островок слева." },
  { id: "keep-right", code: "RUS 002", official: "Keep right", files: ["RUS-002"], group: "Обязательно", title: "Держитесь правее", meaning: "Объезжайте препятствие справа." },
  { id: "ahead-only", code: "RUS 004", official: "Go straight ahead", files: ["RUS-004"], group: "Обязательно", title: "Только прямо", meaning: "Нужно ехать прямо, без поворота." },
  { id: "turn-left", code: "RUS 006", official: "Turn left", files: ["RUS-006"], group: "Обязательно", title: "Только налево", meaning: "Обязательное направление — налево." },
  { id: "turn-right", code: "RUS 005", official: "Turn right", files: ["RUS-005"], group: "Обязательно", title: "Только направо", meaning: "Обязательное направление — направо." },
  { id: "roundabout", code: "RUS 049", official: "Mini-roundabout", files: ["RUS-049"], group: "Обязательно", title: "Мини-кольцо (знак на кольце)", meaning: "Синий круг с тремя изогнутыми стрелками по часовой стрелке (RUS 049) стоит на самом мини-кольце. Двигайтесь по часовой стрелке и уступайте транспорту справа. Не путайте с жёлтым предупреждающим ромбом W 044 «впереди мини-кольцо»." },
  { id: "w-roundabout", code: "W 043", official: "Roundabout ahead", files: ["W-043"], group: "Предупреждение", title: "Кольцо впереди", meaning: "Жёлтый ромб с тремя чёрными изогнутыми стрелками по кругу (W 043) предупреждает о кольце впереди. Снизьте скорость и выберите полосу заранее." },
  { id: "w-mini-roundabout", code: "W 044", official: "Mini-roundabout ahead", files: ["W-044"], group: "Предупреждение", title: "Мини-кольцо впереди", meaning: "Жёлтый ромб W 044 предупреждает, что впереди мини-кольцо. Сам знак на мини-кольце — синий круг RUS 049." },
  { id: "w-bend-l", code: "W 051", official: "Sharp bend to the left", files: ["W-051-L"], group: "Предупреждение", title: "Резкий поворот налево", meaning: "Впереди резкий поворот налево (W 051). Снижайте скорость до поворота, а не в наклоне." },
  { id: "w-bend-r", code: "W 051", official: "Sharp bend to the right", files: ["W-051-R"], group: "Предупреждение", title: "Резкий поворот вправо", meaning: "Впереди резкий поворот направо (W 051)." },
  { id: "w-double", code: "W 053", official: "Series of sharp bends, first to the left", files: ["W-053-L"], group: "Предупреждение", title: "Серия резких поворотов", meaning: "Впереди серия резких поворотов, первый — налево (W 053). Дорога будет извилистой." },
  { id: "w-crossroads", code: "W 001", official: "Crossroads with a minor road", files: ["W-001"], group: "Предупреждение", title: "Перекрёсток", meaning: "Перекрёсток с второстепенной дорогой (W 001). Будьте готовы к машинам, которые могут выехать с боковой дороги." },
  { id: "w-side-l", code: "W 002", official: "Side road junction on the left", files: ["W-002-L"], group: "Предупреждение", title: "Примыкание слева", meaning: "Слева примыкает дорога. Оттуда могут выехать, не оценив узкий силуэт мотоцикла." },
  { id: "w-side-r", code: "W 002", official: "Side road junction on the right", files: ["W-002-R"], group: "Предупреждение", title: "Примыкание справа", meaning: "Справа примыкает дорога." },
  { id: "w-slippery", code: "W 134", official: "Slippery surface", files: ["W-134"], group: "Предупреждение", title: "Скользко", meaning: "Покрытие может быть скользким: дождь, грязь, дизельная плёнка. Для мотоцикла это повод сбросить газ заранее." },
  { id: "w-children", code: "W 141", official: "Children (school or playground)", files: ["W-141"], group: "Предупреждение", title: "Дети (школа или площадка)", meaning: "W 141: рядом школа или детская площадка, дети могут выйти на дорогу. Будьте готовы остановиться." },
  { id: "w-pedestrians", code: "W 140", official: "Pedestrians", files: ["W-140"], group: "Предупреждение", title: "Пешеходы", meaning: "Пешеходы могут оказаться на проезжей части." },
  { id: "w-lights", code: "W 042", official: "Traffic signals ahead", files: ["W-042"], group: "Предупреждение", title: "Светофор", meaning: "Впереди светофор, часто после быстрого участка." },
  { id: "w-works", code: "WK 001", official: "Roadworks", files: ["WK-001"], group: "Предупреждение", title: "Дорожные работы", meaning: "Оранжевый временный знак WK 001: впереди дорожные работы. Ожидайте рабочих, сужение, рыхлое покрытие и временный предел скорости." },
  { id: "w-two-way", code: "W 080", official: "Two-way traffic", files: ["W-080"], group: "Предупреждение", title: "Двустороннее движение", meaning: "W 080: впереди двустороннее движение, например после односторонней улицы или разделённой дороги. Ожидайте встречные машины." },
  { id: "w-animals", code: "W 151", official: "Cattle", files: ["W-151"], group: "Предупреждение", title: "Скот на дороге", meaning: "W 151 (Cattle): на дороге может быть скот. В сельской Ирландии это обычное предупреждение. Не сигнальте резко и не обгоняйте вслепую." },
  { id: "w-steep", code: "W 105", official: "Steep descent", files: ["W-105"], group: "Предупреждение", title: "Крутой спуск", meaning: "Крутой уклон. На мотоцикле держите передачу ниже и не перегревайте один тормоз." },
  { id: "w-uneven", code: "W 133", official: "Uneven surface", files: ["W-133"], group: "Предупреждение", title: "Неровная дорога", meaning: "Неровное покрытие: ямы, выбоины, просадки. Снизьте скорость заранее и проезжайте участок прямо." },
  { id: "w-wind", code: "W 166", official: "Strong crosswinds", files: ["W-166"], group: "Предупреждение", title: "Сильный боковой ветер", meaning: "W 166: порыв может сдвинуть мотоцикл, особенно на мосту и при выходе из-за фуры." },
  { id: "w-cycles", code: "W 143", official: "Cyclists", files: ["W-143"], group: "Предупреждение", title: "Велосипедисты", meaning: "Впереди велосипедисты. Оставляйте им место, не подрезайте." },
  { id: "w-narrow", code: "W 071", official: "Road narrows on both sides", files: ["W-071"], group: "Предупреждение", title: "Сужение с обеих сторон", meaning: "W 071: дорога впереди сужается с двух сторон. Снизьте скорость и будьте готовы пропустить встречный транспорт, если места не хватает." },
  { id: "w-hump", code: "W 130", official: "Hump(s) or ramp(s) ahead", files: ["W-130"], group: "Предупреждение", title: "Неровность на дороге", meaning: "W 130: искусственная неровность («лежачий полицейский») или бугор. На мотоцикле проходите её медленно и прямо, не в наклоне." },
  { id: "w-quay", code: "W 160", official: "Unprotected body of water", files: ["W-160"], group: "Предупреждение", title: "Незащищённая вода", meaning: "W 160: дорога выходит к воде или незащищённому краю (набережная, пристань). Особенно опасно ночью и в дождь." },
  { id: "w-merge", code: "W 030", official: "Merging traffic on the left", files: ["W-030"], group: "Предупреждение", title: "Слияние слева", meaning: "W 030: слева к вашей дороге присоединяется поток. Ищите разрыв заранее, не рассчитывайте, что вас пропустят." },
  { id: "motorway", code: "F 330", official: "Start of motorway", files: ["F-330"], group: "Информация", title: "Автомагистраль", meaning: "Начало автомагистрали (F 330, синий знак, номера M). Предел по умолчанию 120 км/ч. Ученикам, пешеходам, велосипедистам, мопедам до 50 см³ и транспорту, который не может ехать 50 км/ч, въезд запрещён." },
  { id: "end-motorway", code: "F 333", official: "End of motorway", files: ["F-333"], group: "Информация", title: "Конец автомагистрали", meaning: "F 333: правила motorway больше не действуют. Смотрите новый предел: он часто ниже 120." },
  { id: "parking", code: "F 200", official: "Parking (off-street)", files: ["F-200"], group: "Информация", title: "Парковка", meaning: "Синий квадрат с белой буквой P (F 200): место, где стоянка разрешена. Читайте табличку с часами и платой." },
  { id: "hospital", code: "F 210", official: "Hospital", files: ["F-210"], group: "Информация", title: "Больница", meaning: "Синий знак с белой буквой H (F 210): рядом больница. Будьте внимательны к машинам скорой помощи." },
  { id: "bus-lane", code: "RUS 028 + P 051", official: "With-flow nearside bus lane with times plate", files: ["RUS-028", "P-051"], group: "Информация", title: "Полоса автобуса", meaning: "Синий знак RUS 028 с табличкой часов: в указанные часы полоса для автобусов, а на части полос — также для такси и велосипедов. Мотоциклам нельзя. Вне указанных часов полосой может пользоваться любой транспорт." },
];

export function signInfo(id?: string | null): SignInfo | undefined {
  if (!id) return undefined;
  return SIGN_CATALOG.find((s) => s.id === id);
}
