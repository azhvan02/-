import fs from 'node:fs';
import path from 'node:path';
import type { DatabaseSchema } from './types.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
export const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const DB_FILE = path.resolve(DATA_DIR, 'mahyar-art-db.json');

function ensureDirectories(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function createInitialData(): DatabaseSchema {
  const today = new Date().toISOString().slice(0, 10);
  return {
    siteSettings: {
      brandName: 'MAHYAR ART',
      artistName: 'مهیار',
      artistTitle: 'نقاش معاصر و آفرینشگر هنرهای تجسمی',
      heroEyebrow: 'گالری و آتلیه تخصصی هنرهای تجسمی مهیار',
      heroTitle: 'شعرِ نور و سایه بر بومِ سکوت',
      heroSubtitle:
        'مجموعه‌ای گزیده از آثار اصیل رنگ روغن، سیاه‌قلم، طراحی چهره، منظره و هنر مدرن؛ خلق‌شده با بافت‌های زنده، ورق طلا و نگاهی معاصر به اصالت هنر ایرانی.',
      heroImage: '/src/assets/images/hero_mahyar_gallery_1796946153303.jpg',
      artistPortrait: '/src/assets/images/artist_mahyar_portrait_1796946154576.jpg',
      artStyleTitle: 'سبک هنری و امضای بصری مهیار',
      artStyleDescription:
        'در آثار مهیار، مرز میان رئالیسم شاعرانه و انتزاع معاصر با ظرافت در هم تنیده می‌شود. بهره‌گیری از لایه‌های عمیق رنگ روغن با کاردک، کنتراست چشم‌نواز ذغال و گرافت و درخشش حساب‌شده ورق طلا، فضاهایی تأمل‌برانگیز و ماندگار برای کلکسیونرها و فضاهای معماری لوکس می‌آفریند.',
      aboutHeading: 'درباره هنرمند مهیار',
      aboutBio:
        'مهیار نقاش و طراح معاصر ایرانی است که بیش از یک دهه از زندگی حرفه‌ای خود را وقف کاوش در زبانِ نور، بافت و چهره انسان کرده است. او هنر خود را از طراحی کلاسیک سیاه‌قلم آغاز کرد و سپس با تلفیق تکنیک‌های کهن رنگ روغن و عناصر معماری مدرن، امضای شخصی خود را زیر نام MAHYAR ART شکل داد.',
      aboutJourney:
        'در طول ۱۲ سال فعالیت مستمر در آتلیه تخصصی تهران و همکاری با گالری‌های داخلی و بین‌المللی، آثار مهیار در ۱۸ نمایشگاه انفرادی و گروهی به تماشا گذاشته شده و امروز بیش از ۱۴۰ تابلوی اصیل او زینت‌بخش کلکسیون‌های خصوصی و فضاهای هنری است. باور او بر این است که نقاشی نباید صرفاً تصویرگر واقعیت باشد، بلکه باید سکوتی شاعرانه را در فضا جاری کند.',
      aboutQuote: 'هر بومِ سفید، گفت‌وگویی است میان آنچه با چشم دیده می‌شود و آنچه در سکوتِ رنگ پنهان مانده است.',
      experienceYears: '۱۲+ سال فعالیت حرفه‌ای',
      exhibitionsCount: '۱۸ نمایشگاه انفرادی و گروهی',
      collectorsCount: '۱۴۰+ اثر در کلکسیون‌های شخصی',
      phone: '021-22849100',
      mobile: '0912-345-6789',
      whatsapp: 'https://wa.me/989123456789',
      instagram: 'https://instagram.com/mahyar.art.gallery',
      email: 'studio@mahyarart.ir',
      address: 'تهران، الهیه، خیابان فرشته، گالری و آتلیه اختصاصی MAHYAR ART',
      visitingHours: 'شنبه تا پنج‌شنبه — ساعت ۱۱:۰۰ الی ۲۰:۰۰ (با هماهنگی قبلی)',
      footerTagline: 'Created with Art by Mahyar',
    },
    categories: [
      {
        id: 'oil',
        name: 'نقاشی رنگ روغن',
        slug: 'oil-painting',
        description: 'آثار اصیل رنگ روغن روی بوم کتان بلژیکی با تکنیک ایمپاستو و ورق طلا',
        order: 1,
      },
      {
        id: 'charcoal',
        name: 'نقاشی سیاه‌قلم',
        slug: 'charcoal',
        description: 'طراحی‌های عمیق با ذغال و گرافیت روی کاغذ کتان آرشیوی',
        order: 2,
      },
      {
        id: 'portrait',
        name: 'طراحی چهره',
        slug: 'portrait',
        description: 'پرتره‌های فاخر و بیانگر با تمرکز بر روح و نور چهره',
        order: 3,
      },
      {
        id: 'digital',
        name: 'نقاشی دیجیتال',
        slug: 'digital-art',
        description: 'آثار دیجیتال فاین‌آرت با چاپ موزه و ادیشن محدود امضاشده',
        order: 4,
      },
      {
        id: 'landscape',
        name: 'نقاشی منظره',
        slug: 'landscape',
        description: 'چشم‌اندازهای شاعرانه از کوهستان، مه و نور طلایی سپیده‌دم',
        order: 5,
      },
      {
        id: 'modern',
        name: 'نقاشی مدرن',
        slug: 'modern-art',
        description: 'تلفیق میکس‌مدیا، جسو، بافت برجسته و هندسه مینیمال معاصر',
        order: 6,
      },
    ],
    artworks: [
      {
        id: 'art-1',
        code: 'MA-1404-01',
        title: 'آستانه نور و طلا',
        categoryId: 'oil',
        price: 48000000,
        dimensions: '۱۲۰ × ۹۰ سانتی‌متر',
        medium: 'رنگ روغن و ورق طلای ۲۴ عیار روی بوم کتان',
        year: '۱۴۰۴',
        description: 'درگاهی نیمه‌گشوده میان سایه‌های عمیق ابسیدین و روشناییِ زرین؛ تجسم لحظه گذر از سکوت به حضور.',
        story:
          'این اثر حاصل چهار ماه لایه‌گذاری تدریجی با کاردک و قلم‌مو روی بوم کتان خام است. درخشش ورق طلا در بافت‌های روشن بوم، با تغییر نور طبیعی اتاق در طول روز جلوه‌ای تازه می‌یابد.',
        imageUrl: '/src/assets/images/art_oil_nocturne_1796946153679.jpg',
        isFeatured: true,
        isNew: true,
        available: true,
        views: 342,
        createdAt: '2026-11-12T10:00:00.000Z',
      },
      {
        id: 'art-2',
        code: 'MA-1404-02',
        title: 'سکوت در خاکستری',
        categoryId: 'charcoal',
        price: 22500000,
        dimensions: '۷۰ × ۵۰ سانتی‌متر',
        medium: 'سیاه‌قلم، ذغال طبیعی و کنته روی کاغذ کتان ۳۰۰ گرم',
        year: '۱۴۰۴',
        description: 'مطالعه‌ای دقیق و شاعرانه از نور جانبی بر خطوط چهره؛ تلفیق رئالیسم کلاسیک با سایه‌پردازی آزاد معاصر.',
        story:
          'در این طراحی سیاه‌قلم، تمرکز بر نشان دادن لطافت نگاه و گذر زمان از طریق هاشورهای ظریف و تضاد عمیق پس‌زمینه بوده است. اثر با پاسپارتوی موزه و قاب چوب گردوی تیره ارائه می‌شود.',
        imageUrl: '/src/assets/images/art_charcoal_study_1796946153612.jpg',
        isFeatured: true,
        isNew: false,
        available: true,
        views: 289,
        createdAt: '2026-10-20T14:30:00.000Z',
      },
      {
        id: 'art-3',
        code: 'MA-1404-03',
        title: 'سپیده‌دم بر فراز البرز',
        categoryId: 'landscape',
        price: 39000000,
        dimensions: '۸۰ × ۱۱۰ سانتی‌متر',
        medium: 'رنگ روغن روی بوم کشیده‌شده، قاب چوبی دست‌ساز',
        year: '۱۴۰۴',
        description: 'چشم‌اندازی مه‌آلود از دره‌های کوهستانی در لحظه نخست طلوع؛ تقابل شکوه صخره‌های تیره و ابرهای کرم طلایی.',
        story:
          'الهام‌گرفته از سفرهای زمستانی مهیار به ارتفاعات شمال تهران. ضربه‌قلم‌های رها در آسمان، حس حرکت باد و لطافت نور صبحگاهی را به بیننده منتقل می‌کند.',
        imageUrl: '/src/assets/images/art_landscape_horizon_1796946154353.jpg',
        isFeatured: true,
        isNew: true,
        available: true,
        views: 264,
        createdAt: '2026-11-28T09:15:00.000Z',
      },
      {
        id: 'art-4',
        code: 'MA-1404-04',
        title: 'هندسه زرین',
        categoryId: 'modern',
        price: 34000000,
        dimensions: '۱۰۰ × ۷۵ سانتی‌متر',
        medium: 'میکس‌مدیا، جسوی برجسته، اکریلیک و خط طلا روی کتان خام',
        year: '۱۴۰۴',
        description: 'تلاقی بافت مجسمه‌وار کرم‌رنگ با فرم‌های قاطع مشکی و یک خط افق ظریف از طلای مات.',
        story:
          'از مجموعه «تعادل معماری». این اثر برای فضاهای مدرن و مینیمال طراحی شده است؛ جایی که بافت ملموس جسو در کنار نظم هندسی و سادگی کتان خام آرامش بصری ایجاد می‌کند.',
        imageUrl: '/src/assets/images/art_modern_gold_1796946154419.jpg',
        isFeatured: true,
        isNew: true,
        available: true,
        views: 318,
        createdAt: '2026-12-01T11:20:00.000Z',
      },
      {
        id: 'art-5',
        code: 'MA-1403-08',
        title: 'پرتره بانوی اندیشه',
        categoryId: 'portrait',
        price: 26000000,
        dimensions: '۷۰ × ۵۰ سانتی‌متر',
        medium: 'گرافیت، ذغال فشرده و پاستل گچی روی کاغذ آرشیوی',
        year: '۱۴۰۳',
        description: 'طراحی چهره با تأکید بر نور نرم پنجره و بیان درونی؛ اثری ماندگار در سبک پرتره‌نگاری معاصر.',
        story:
          'در این پرتره، خطوط کناری به عمد محو شده‌اند تا تمام تمرکز بیننده بر عمق نگاه و نورپردازی ملایم گونه و پیشانی معطوف شود.',
        imageUrl: '/src/assets/images/art_charcoal_study_1796946153612.jpg',
        isFeatured: false,
        isNew: false,
        available: true,
        views: 195,
        createdAt: '2026-08-18T16:00:00.000Z',
      },
      {
        id: 'art-6',
        code: 'MA-1404-05',
        title: 'سمفونی خاک و طلا (ادیشن دیجیتال)',
        categoryId: 'digital',
        price: 14500000,
        dimensions: '۹۰ × ۶۰ سانتی‌متر',
        medium: 'نقاشی دیجیتال، چاپ گیکله روی کاغذ هانموله موزه (ادیشن محدود ۱ از ۱۰)',
        year: '۱۴۰۴',
        description: 'ترکیب‌بندی دیجیتال با الهام از بافت‌های خط و معماری نور؛ همراه با امضای دستی مهیار و گواهی اصالت.',
        story:
          'این اثر در استودیوی دیجیتال مهیار با قلم نوری و شبیه‌سازی بافت‌های رنگ و ورق طلا خلق شده و تنها در ۱۰ نسخه شماره‌گذاری‌شده چاپ می‌شود.',
        imageUrl: 'svg://golden-monolith',
        isFeatured: false,
        isNew: true,
        available: true,
        views: 173,
        createdAt: '2026-11-30T13:45:00.000Z',
      },
      {
        id: 'art-7',
        code: 'MA-1403-11',
        title: 'شبانه در آتلیه',
        categoryId: 'oil',
        price: 65000000,
        dimensions: '۱۴۰ × ۱۹۰ سانتی‌متر',
        medium: 'رنگ روغن، تکسچر معدنی و ورق طلا روی بوم بزرگ‌مقیاس',
        year: '۱۴۰۳',
        description: 'تابلوی شاخص نمایشگاه سالانه گالری؛ ترکیبی باشکوه از رنگ‌های خاکی، سیاهِ مخملی و انعکاس طلایی.',
        story:
          'بزرگ‌ترین اثر مجموعه اخیر مهیار که پیش‌تر در نمایشگاه اصلی گالری رونمایی شد و به صورت ویژه برای دیوارهای شاخص مسکونی و گالری‌ها آفریده شده است.',
        imageUrl: '/src/assets/images/hero_mahyar_gallery_1796946153303.jpg',
        isFeatured: true,
        isNew: false,
        available: false,
        views: 412,
        createdAt: '2026-07-05T12:00:00.000Z',
      },
      {
        id: 'art-8',
        code: 'MA-1404-06',
        title: 'توازن مدارها',
        categoryId: 'digital',
        price: 12800000,
        dimensions: '۷۰ × ۵۰ سانتی‌متر',
        medium: 'نقاشی دیجیتال مینیمال، چاپ آرشیوی با جوهر پیگمنت و قاب آلومینیوم مشکی',
        year: '۱۴۰۴',
        description: 'مطالعه دیجیتال درباره ریتم دوایر زرین و فضاهای منفی کرم و مشکی در هنر معاصر.',
        story:
          'اثری آرام و متمرکز که پیوند میان هندسه ایرانی و مینیمالیسم مدرن را با دقت خطی و بافت کاغذ دیجیتال بازآفرینی می‌کند.',
        imageUrl: 'svg://celestial-balance',
        isFeatured: false,
        isNew: true,
        available: true,
        views: 141,
        createdAt: '2026-12-03T15:10:00.000Z',
      },
    ],
    orders: [
      {
        id: 'ord-1001',
        type: 'purchase',
        artworkId: 'art-7',
        artworkTitle: 'شبانه در آتلیه',
        artworkPrice: 65000000,
        customerName: 'آرمان فرهادی',
        phone: '09121112233',
        email: 'arman.f@example.com',
        city: 'تهران',
        address: 'زعفرانیه، خیابان مقدس اردبیلی',
        notes: 'لطفاً همراه با گواهی اصالت و نصب تخصصی در محل هماهنگ شود.',
        status: 'completed',
        createdAt: '2026-12-01T14:20:00.000Z',
      },
      {
        id: 'ord-1002',
        type: 'commission',
        customerName: 'سارا محمدی',
        phone: '09129876543',
        email: 'sara.m@example.com',
        city: 'شیراز',
        address: 'فرهنگ‌شهر، کوچه ۱۲',
        commissionStyle: 'نقاشی رنگ روغن',
        commissionSize: '۱۲۰ × ۹۰ سانتی‌متر',
        commissionSubject: 'پرتره خانوادگی با تم رنگی کرم و طلایی هماهنگ با دکوراسیون کلاسیک',
        budgetRange: '۴۰ تا ۶۰ میلیون تومان',
        notes: 'عجله‌ای برای تحویل نیست، کیفیت اجرا اولویت دارد.',
        status: 'pending',
        createdAt: '2026-12-08T09:40:00.000Z',
      },
    ],
    messages: [
      {
        id: 'msg-1001',
        name: 'نیلوفر رضایی',
        contact: '09124455667',
        subject: 'هماهنگی بازدید حضوری از گالری',
        message: 'سلام جناب مهیار، برای بازدید حضوری از تابلوهای رنگ روغن جدیدتان در هفته آینده چه ساعتی امکان مراجعه هست؟',
        read: false,
        createdAt: '2026-12-09T11:30:00.000Z',
      },
    ],
    analytics: {
      totalVisits: 1284,
      dailyVisits: {
        [today]: 42,
      },
    },
    adminCredential: null,
  };
}

let writeQueue: Promise<void> = Promise.resolve();

export function loadDb(): DatabaseSchema {
  ensureDirectories();
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialData();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw) as DatabaseSchema;
}

export async function saveDb(data: DatabaseSchema): Promise<void> {
  ensureDirectories();
  writeQueue = writeQueue.then(async () => {
    const tmpFile = `${DB_FILE}.${process.pid}.tmp`;
    await fs.promises.writeFile(tmpFile, JSON.stringify(data, null, 2), 'utf8');
    await fs.promises.rename(tmpFile, DB_FILE);
  });
  return writeQueue;
}
