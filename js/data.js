// بيانات المتجر الأولية. لاحقاً تنتقل لقاعدة البيانات، وباقي الموقع ما يتغير.
export const SHOP = {
  name: 'آسيا ستور',
  phones: ['07747400400', '07746400400'],
  whatsapp: '9647747400400',
  address: 'بغداد، السبع أبكار، مجاور ثانوية الانتصار',
  instagram: 'https://www.instagram.com/asia.store.iq',
  tiktok: 'https://www.tiktok.com/@asia.store24',
};

export const GOVS = ['بغداد', 'البصرة', 'نينوى', 'أربيل', 'السليمانية', 'دهوك', 'حلبجة', 'كركوك', 'الأنبار', 'صلاح الدين', 'ديالى', 'بابل', 'كربلاء', 'النجف', 'واسط', 'القادسية', 'المثنى', 'ذي قار', 'ميسان'];

export const GROUPS = {
  electronics: { name: 'الأجهزة الإلكترونية', note: 'هواتف وسماعات وساعات وإكسسوارات' },
  home: { name: 'الأجهزة المنزلية', note: 'للمطبخ والتنظيف والتدفئة' },
};

export const CATS = [
  { id: 'phones', name: 'الهواتف', group: 'electronics', icon: 'smartphone', img: 'phone1', words: 'هاتف موبايل تلفون جوال موبايلات تلفونات ايفون سامسونج اندرويد phone' },
  { id: 'audio', name: 'السماعات', group: 'electronics', icon: 'headphones', img: 'headphones', words: 'سماعه سماعات هيدفون ايربودز هيدسيت headphones buds' },
  { id: 'watches', name: 'الساعات والأساور', group: 'electronics', icon: 'watch', img: 'senbono', words: 'ساعه ساعات سوار رياضي سمارت watch band' },
  { id: 'speakers', name: 'مكبرات الصوت', group: 'electronics', icon: 'speaker', img: 'glow', words: 'سبيكر مكبر صوت بلوتوث speaker' },
  { id: 'tablets', name: 'الأجهزة اللوحية', group: 'electronics', icon: 'tablet', img: 'tablet', words: 'تابلت ايباد لوحي tablet', also: 'قلم' },
  { id: 'acc', name: 'الإكسسوارات', group: 'electronics', icon: 'cable', img: 'power', words: 'اكسسوار', also: 'شاحن شاحنه كيبل كفر باوربنك محوله charger cable case' },
  { id: 'kitchen', name: 'المطبخ', group: 'home', icon: 'cooking-pot', img: 'airfryer', words: 'مطبخ طبخ', also: 'قلايه قهوه غلايه كتلي' },
  { id: 'clean', name: 'التنظيف', group: 'home', icon: 'washing-machine', img: 'vacuum', words: 'تنظيف', also: 'مكنسه روبوت' },
  { id: 'heat', name: 'التدفئة', group: 'home', icon: 'plug', img: 'heater', words: 'تدفئه شتاء دفايه', also: 'صوبه مدفاه هيتر' },
];

const black = { name: 'أسود', hex: '#1b1a20' }, white = { name: 'أبيض', hex: '#f4f2ef' }, grey = { name: 'رمادي', hex: '#8f8a88' }, beige = { name: 'بيج', hex: '#cdbf98' };

// demo: true يعني الاسم والسعر مثال للعرض، مو من بضاعة المتجر.
// tag: مكان ملصق السعر على الصورة (نسبة من العرض والارتفاع).
export const PRODUCTS = [
  { id: 1, name: 'مكبر صوت Soundcore Glow', brand: 'Soundcore', cat: 'speakers', price: 79000, old: 175000, stock: 6, img: 'glow', tag: [60, 78], pick: true,
    pills: ['مكبر محمول', 'إضاءة ملونة'], desc: 'مكبر صوت محمول بإضاءة ملونة من فوق وتحت. تحطه بالصالة أو تاخذه وياك للطلعات.', colors: [black], words: 'ساوندكور انكر سبيكر' },
  { id: 2, name: 'سماعات UGREEN ClipBuds Pro', brand: 'UGREEN', cat: 'audio', price: 65000, stock: 9, img: 'clipb', tag: [36, 86], pick: true,
    pills: ['إلغاء الضوضاء', 'تصميم مفتوح', '32 ساعة تشغيل'], desc: 'سماعات تنشبك على الإذن وما تدخل داخلها، فتبقى تسمع اللي حولك وأنت تمشي أو تتمرن.', colors: [{ ...black, img: 'clipb' }, { ...white, img: 'clipw' }], words: 'يوجرين ايربودز كليب' },
  { id: 3, name: 'ساعة أطفال ذكية Green Lion Series 5', brand: 'Green Lion', cat: 'watches', price: 19000, old: 25000, stock: 11, img: 'kids', tag: [66, 80], pick: true,
    pills: ['للأطفال', 'كاميرا', 'اتصال'], desc: 'ساعة ذكية للأطفال بكاميرا وأزرار جانبية كبيرة، سهلة الاستخدام على الطفل.', colors: [{ name: 'بنفسجي', hex: '#5a3fa0' }], words: 'جرين ليون طفل هديه' },
  { id: 4, name: 'قلم HONOR CHOICE Pencil Lite', brand: 'HONOR', cat: 'tablets', price: 33000, old: 45000, stock: 7, img: 'pencil', tag: [64, 70],
    pills: ['للأجهزة اللوحية', 'شحن USB-C'], desc: 'قلم للكتابة والرسم على الجهاز اللوحي. راسلنا قبل الشراء حتى نتأكد إنه يشتغل على جهازك.', colors: [white], words: 'هونر قلم' },
  { id: 5, name: 'سوار SENBONO الرياضي', brand: 'SENBONO', cat: 'watches', price: 60000, stock: 5, img: 'senbono', tag: [22, 36], pick: true,
    pills: ['اتصال مستقر', 'مراقبة صحية', 'أوضاع رياضية'], desc: 'سوار لياقة بدون شاشة، بحزام مطاطي مفرغ يناسب التمرين والتعرق.', colors: [black], words: 'سينبونو' },
  { id: 6, name: 'سوار Sport HB04', brand: 'Phone Planet', cat: 'watches', price: 48000, stock: 8, img: 'hb04', tag: [22, 36],
    pills: ['قياس نبض القلب', 'أكسجين الدم'], desc: 'سوار قماشي خفيف بدون شاشة، يقيس النبض وأكسجين الدم للمتابعة اليومية. مو جهاز طبي.', colors: [black, grey], words: '' },
  { id: 7, name: 'سوار QWatch Pro', brand: 'Phone Planet', cat: 'watches', price: 45000, stock: 4, img: 'qwatch', tag: [22, 36], pick: true,
    pills: ['أوضاع رياضية', 'قماش منسوج', 'تتبع النوم'], desc: 'سوار بقماش منسوج مريح للّبس طول اليوم وبالليل، يتابع نومك وتمارينك.', colors: [black, grey], words: 'كيو' },
  { id: 8, name: 'سوار لياقة قماشي', brand: 'Phone Planet', cat: 'watches', price: 35000, stock: 10, img: 'polar', tag: [22, 38],
    pills: ['سوار قماشي', 'مراقبة صحية', 'أوضاع رياضية'], desc: 'سوار لياقة بهيكل معدني وقماش مضلع، بدون شاشة تشغلك.', colors: [beige, black], words: 'loop' },

  { id: 20, name: 'هاتف 6.7 إنش، 256GB', brand: 'هواتف', cat: 'phones', price: 425000, stock: 5, img: 'phone1', tag: [30, 72], pick: true, demo: true, pills: ['256GB', 'رام 12GB', 'ثلاث كاميرات'], desc: 'هاتف بشاشة كبيرة وثلاث كاميرات خلفية وذاكرة تكفي صورك وتطبيقاتك.', more: ['phonef'], colors: [{ name: 'بنفسجي', hex: '#4a3b5c' }], words: '' },
  { id: 21, name: 'هاتف 6.9 إنش، 512GB', brand: 'هواتف', cat: 'phones', price: 575000, old: 610000, stock: 3, img: 'phone2', tag: [30, 72], pick: true, demo: true, pills: ['512GB', 'رام 16GB', 'شحن سريع'], desc: 'أكبر شاشة وأعلى ذاكرة بين هواتف العرض، للألعاب والتصوير.', colors: [{ name: 'وردي', hex: '#d8b7c2' }], words: '' },
  { id: 22, name: 'هاتف 6.5 إنش، 128GB', brand: 'هواتف', cat: 'phones', price: 185000, stock: 12, img: 'phone3', tag: [30, 72], demo: true, pills: ['128GB', 'رام 8GB', 'شريحتين'], desc: 'هاتف عملي للاستخدام اليومي: اتصال وواتساب وتصوير ويوتيوب.', colors: [black], words: 'رخيص' },
  { id: 23, name: 'جهاز لوحي 11 إنش', brand: 'أجهزة لوحية', cat: 'tablets', price: 320000, stock: 4, img: 'tablet', tag: [30, 74], pick: true, demo: true, pills: ['11 إنش', '128GB', 'واي فاي'], desc: 'شاشة مريحة للدراسة والقراءة ومشاهدة المحاضرات.', colors: [{ name: 'فضي', hex: '#b9b0bf' }], words: 'دراسه' },
  { id: 24, name: 'سماعة رأس لاسلكية بيضاء', brand: 'سماعات', cat: 'audio', price: 55000, stock: 6, img: 'headphones', tag: [50, 82], pick: true, demo: true, pills: ['بلوتوث', 'وسادات ناعمة'], desc: 'سماعة رأس تغطي الإذن بالكامل، مريحة للجلسات الطويلة.', colors: [{ ...white, img: 'headphones' }, { ...black, img: 'headblack' }], words: 'هيدفون' },
  { id: 25, name: 'باوربنك 20,000mAh', brand: 'إكسسوارات', cat: 'acc', price: 28000, stock: 15, img: 'power', tag: [32, 76], demo: true, pills: ['20,000mAh', 'منفذين'], desc: 'يشحن هاتفك أكثر من مرة وقت انقطاع الكهرباء أو السفر.', colors: [{ name: 'بنفسجي', hex: '#6c478a' }], words: 'شاحن متنقل بطاريه' },
  { id: 26, name: 'شاحن سريع ويا كيبل', brand: 'إكسسوارات', cat: 'acc', price: 15000, stock: 24, img: 'charger', tag: [34, 80], demo: true, pills: ['منفذين USB-C', 'كيبل قماشي'], desc: 'راس شحن بمنفذين وكيبل USB-C قماشي يتحمل الاستخدام اليومي.', colors: [white], words: 'محوله راس' },
  { id: 27, name: 'كفر سيليكون', brand: 'إكسسوارات', cat: 'acc', price: 8000, stock: 30, img: 'case', tag: [32, 76], demo: true, pills: ['سيليكون ناعم', 'حواف مرتفعة'], desc: 'كفر ناعم يحمي الهاتف والكاميرا. اكتب نوع هاتفك بالملاحظات وقت الطلب.', colors: [{ name: 'وردي', hex: '#dd6a8b' }], words: 'كفرات حمايه' },
  { id: 40, name: 'قلاية هوائية 6 لتر', brand: 'أجهزة منزلية', cat: 'kitchen', price: 95000, old: 110000, stock: 5, img: 'airfryer', tag: [34, 82], pick: true, demo: true, pills: ['6 لتر', 'شاشة لمس'], desc: 'تقلي بزيت قليل، وسلتها تكفي عائلة من 4 إلى 5 أشخاص.', colors: [black], words: 'اير فراير قلايه بدون زيت' },
  { id: 41, name: 'غلاية ماء كهربائية', brand: 'أجهزة منزلية', cat: 'kitchen', price: 25000, stock: 9, img: 'kettle', tag: [34, 82], demo: true, pills: ['1.7 لتر', 'إطفاء تلقائي'], desc: 'تغلي الماي بسرعة وتنطفي وحدها.', colors: [white], words: 'كتلي جاي شاي' },
  { id: 42, name: 'ماكينة قهوة إسبريسو', brand: 'أجهزة منزلية', cat: 'kitchen', price: 135000, stock: 2, img: 'coffee', tag: [32, 84], pick: true, demo: true, pills: ['إسبريسو', 'خزان قابل للفك'], desc: 'قهوة مركزة بالبيت بضغطة زر.', colors: [{ name: 'توتي', hex: '#a14b78' }], words: 'كهوه نسكافيه' },
  { id: 43, name: 'مكنسة روبوت', brand: 'أجهزة منزلية', cat: 'clean', price: 245000, stock: 3, img: 'vacuum', tag: [32, 78], pick: true, demo: true, pills: ['كنس ومسح', 'ترجع للشاحن وحدها'], desc: 'تنظف الأرضية وحدها وترجع لقاعدة الشحن من تخلص.', colors: [white], words: 'مكناسه كهربائيه' },
  { id: 44, name: 'مدفأة كهربائية', brand: 'أجهزة منزلية', cat: 'heat', price: 45000, stock: 7, img: 'heater', tag: [32, 82], demo: true, pills: ['3 شمعات', 'تنطفي إذا وقعت'], desc: 'تدفي الغرفة بسرعة، وبيها حماية تطفيها إذا انقلبت.', colors: [white], words: 'صوبه هيتر شتا' },
];

export const BANNERS = [
  { id: 'b1', on: true, title: 'كل أجهزتـــــك', light: 'من مكان واحد', text: 'هواتف وسماعات وأجهزة منزلية، وتوصلك لأي محافظة.', cta: 'تصفّح كل الأجهزة', to: 'g-all', img: 'hero' },
  { id: 'b2', on: true, title: 'فرحة نهاية السنـــــة', light: 'تكتمل بهدية', text: 'اختار الهدية، واكتب عنوان اللي تحبه، وإحنا نوصلها.', cta: 'شوف الهدايا', to: 'g-picks', img: 'gift' },
  { id: 'b3', on: true, title: 'Soundcore Glow', light: 'صوت وإضاءة', text: 'مكبر محمول يضوّي ويا الأغنية. السعر قبل 175,000.', cta: 'شوف المنتج', to: 'p-1', img: 'glow', price: 79000 },
  { id: 'b4', on: true, title: 'جهازك عطــــلان؟', light: 'خليه علينا', text: 'اكتب نوع الجهاز والمشكلة، ونتصل بيك نحدد الموعد.', cta: 'احجز صيانة', to: 'service', img: 'repair' },
];

export const COUPONS = [
  { code: 'ASIA10', type: 'percent', value: 10, min: 50000, on: true },
  { code: 'HADIYA', type: 'fixed', value: 5000, min: 30000, on: true },
];

export const FAULTS = ['الشاشة مكسورة', 'البطارية تخلص بسرعة', 'ما يشحن', 'ما يشتغل', 'الصوت أو المايك', 'مشكلة ثانية'];
export const DEVICES = [['هاتف', 'smartphone'], ['جهاز لوحي', 'tablet'], ['ساعة أو سماعة', 'watch'], ['جهاز منزلي', 'plug']];
export const STATUS = { new: 'جديد', ok: 'مؤكد', way: 'بالطريق', done: 'تم التسليم', no: 'ملغي' };
export const SSTATUS = { new: 'طلب جديد', got: 'وصل للمحل', fix: 'قيد التصليح', ready: 'جاهز للاستلام', done: 'تم التسليم' };

const ago = h => Date.now() - h * 36e5;
export const seedOrders = () => [
  { no: 'A1046', at: ago(1.5), name: 'زبون تجريبي ١', phone: '07705550146', gov: 'بغداد', addr: 'الكرادة، قرب ساحة كهرمانة', note: '', lines: [{ id: 2, name: 'سماعات UGREEN ClipBuds Pro', color: 'أبيض', qty: 1, price: 65000 }], sub: 65000, off: 0, ship: 5000, total: 70000, st: 'new' },
  { no: 'A1045', at: ago(5), name: 'زبون تجريبي ٢', phone: '07805550145', gov: 'البصرة', addr: 'الجزائر', note: 'الاتصال بعد العصر', lines: [{ id: 1, name: 'مكبر صوت Soundcore Glow', color: 'أسود', qty: 1, price: 79000 }, { id: 26, name: 'شاحن سريع ويا كيبل', color: 'أبيض', qty: 2, price: 15000 }], sub: 109000, off: 10900, code: 'ASIA10', ship: 5000, total: 103100, st: 'ok' },
  { no: 'A1044', at: ago(27), name: 'زبون تجريبي ٣', phone: '07505550144', gov: 'أربيل', addr: 'عنكاوا', note: '', lines: [{ id: 3, name: 'ساعة أطفال ذكية Green Lion Series 5', color: 'بنفسجي', qty: 2, price: 19000 }], sub: 38000, off: 0, ship: 5000, total: 43000, st: 'way' },
  { no: 'A1043', at: ago(52), name: 'زبون تجريبي ٤', phone: '07715550143', gov: 'كربلاء', addr: 'حي الحسين', note: '', lines: [{ id: 5, name: 'سوار SENBONO الرياضي', color: 'أسود', qty: 1, price: 60000 }], sub: 60000, off: 0, ship: 5000, total: 65000, st: 'done' },
];
export const seedService = () => [
  { no: 'S208', at: ago(3), device: 'هاتف', model: 'نموذج تجريبي', fault: 'الشاشة مكسورة', name: 'زبون تجريبي ٥', phone: '07705550208', note: '', st: 'new' },
  { no: 'S207', at: ago(30), device: 'جهاز منزلي', model: 'قلاية هوائية', fault: 'ما يشتغل', name: 'زبون تجريبي ٦', phone: '07805550207', note: '', st: 'fix' },
];
