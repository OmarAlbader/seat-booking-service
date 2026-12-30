export type Language = 'en' | 'ar';

const en = {
  title: 'Seat booking',
  yourName: 'Your name',
  useName: 'Save',
  enterName: 'Enter your name to see the seats.',
  loading: 'Loading…',
  offline: 'Connection lost. Trying again…',
  section: (s: string) => `Section ${s}`,
  row: (n: number) => `Row ${n}`,
  free: 'Free',
  held: 'Held',
  booked: 'Booked',
  mine: 'Mine',
  selected: 'Selected',
  chooseSeats: 'Choose up to 6 free seats, then press Hold.',
  selectedSeats: (ids: string) => `Selected: ${ids}`,
  hold: 'Hold',
  confirm: 'Confirm',
  cancel: 'Cancel',
  yourHold: 'Your hold',
  offerTitle: 'Seats are available for you!',
  offerText: 'Your turn on the waitlist has come. Confirm before the time runs out.',
  timeLeft: 'Time left',
  holdEnded: 'Your hold has expired and the seats were released.',
  bookedNow: (ids: string) => `Booked: ${ids}`,
  yourBookings: 'Your bookings',
  noBookings: 'No bookings yet.',
  seatsWanted: 'Seats',
  joinWaitlist: 'Join waitlist',
  leaveWaitlist: 'Leave waitlist',
  waiting: (position: number, count: number) => `Your position: ${position} (seats wanted: ${count})`,
  dismiss: 'Close',
  errors: {
    INVALID_REQUEST: 'The request is not valid. Check your name (up to 50 characters) and choose 1 to 6 seats.',
    SEAT_UNAVAILABLE: (ids: string) => `These seats were just taken: ${ids}. Nothing was held. Choose other seats.`,
    ACTIVE_HOLD_EXISTS: 'You already have an active hold. Confirm or cancel it first.',
    IDEMPOTENCY_KEY_REUSED: 'This request was already sent with different seats. Please try again.',
    RATE_LIMITED: (seconds: number) =>
      seconds > 0 ? `Too many attempts. You can try again in ${seconds} s.` : 'You can try again now.',
    HOLD_NOT_FOUND: 'This hold was not found.',
    HOLD_EXPIRED: 'This hold has expired, so it can no longer be confirmed.',
    HOLD_NOT_ACTIVE: 'This hold was already confirmed, cancelled or has expired.',
    ALREADY_ON_WAITLIST: 'You are already on the waitlist for this section.',
    ENTRY_NOT_FOUND: 'This waitlist entry was not found.',
    ENTRY_NOT_ACTIVE: 'You already have an offer for this waitlist entry.',
    EVENT_NOT_FOUND: 'This event was not found.',
    SERVICE_UNAVAILABLE: 'Seats cannot be held right now. Please try again soon.',
    NETWORK: 'The server cannot be reached. Check your connection and try again.',
    INTERNAL_ERROR: 'Something went wrong. Please try again.',
  },
};

export type Texts = typeof en;

const ar: Texts = {
  title: 'حجز المقاعد',
  yourName: 'اسمك',
  useName: 'حفظ',
  enterName: 'أدخل اسمك لعرض المقاعد.',
  loading: 'جارٍ التحميل…',
  offline: 'انقطع الاتصال. تجري إعادة المحاولة…',
  section: (s) => `القسم ${s}`,
  row: (n) => `الصف ${n}`,
  free: 'متاح',
  held: 'محجوز مؤقتًا',
  booked: 'محجوز',
  mine: 'لي',
  selected: 'محدد',
  chooseSeats: 'اختر حتى 6 مقاعد متاحة، ثم اضغط «حجز مؤقت».',
  selectedSeats: (ids) => `المقاعد المحددة: ${ids}`,
  hold: 'حجز مؤقت',
  confirm: 'تأكيد',
  cancel: 'إلغاء',
  yourHold: 'حجزك المؤقت',
  offerTitle: 'توفرت مقاعد لك!',
  offerText: 'حان دورك في قائمة الانتظار. أكّد الحجز قبل انتهاء الوقت.',
  timeLeft: 'الوقت المتبقي',
  holdEnded: 'انتهت مدة حجزك المؤقت وأصبحت المقاعد متاحة لغيرك.',
  bookedNow: (ids) => `تم الحجز: ${ids}`,
  yourBookings: 'حجوزاتك',
  noBookings: 'لا توجد حجوزات بعد.',
  seatsWanted: 'عدد المقاعد',
  joinWaitlist: 'انضم إلى قائمة الانتظار',
  leaveWaitlist: 'مغادرة قائمة الانتظار',
  waiting: (position, count) => `ترتيبك: ${position} (عدد المقاعد المطلوبة: ${count})`,
  dismiss: 'إغلاق',
  errors: {
    INVALID_REQUEST: 'الطلب غير صالح. تحقق من اسمك (50 حرفًا كحد أقصى) واختر من مقعد واحد إلى 6 مقاعد.',
    SEAT_UNAVAILABLE: (ids) => `حُجزت هذه المقاعد للتو: ${ids}. لم يُحجز أي مقعد. اختر مقاعد أخرى.`,
    ACTIVE_HOLD_EXISTS: 'لديك حجز مؤقت بالفعل. أكّده أو ألغه أولًا.',
    IDEMPOTENCY_KEY_REUSED: 'أُرسل هذا الطلب من قبل بمقاعد مختلفة. حاول مرة أخرى.',
    RATE_LIMITED: (seconds) =>
      seconds > 0 ? `محاولات كثيرة. يمكنك المحاولة بعد ${seconds} ثانية.` : 'يمكنك المحاولة الآن.',
    HOLD_NOT_FOUND: 'لم يُعثر على هذا الحجز المؤقت.',
    HOLD_EXPIRED: 'انتهت مدة هذا الحجز المؤقت، ولا يمكن تأكيده.',
    HOLD_NOT_ACTIVE: 'سبق تأكيد هذا الحجز المؤقت أو إلغاؤه أو انتهت مدته.',
    ALREADY_ON_WAITLIST: 'أنت بالفعل في قائمة الانتظار لهذا القسم.',
    ENTRY_NOT_FOUND: 'لم يُعثر على طلب الانتظار هذا.',
    ENTRY_NOT_ACTIVE: 'لديك عرض بالفعل لطلب الانتظار هذا.',
    EVENT_NOT_FOUND: 'لم يُعثر على هذه الفعالية.',
    SERVICE_UNAVAILABLE: 'لا يمكن حجز المقاعد الآن. حاول مرة أخرى بعد قليل.',
    NETWORK: 'تعذر الوصول إلى الخادم. تحقق من اتصالك وحاول مرة أخرى.',
    INTERNAL_ERROR: 'حدث خطأ ما. حاول مرة أخرى.',
  },
};

export const texts: Record<Language, Texts> = { en, ar };

/** For example "Sun 20 June, 21:00" and "Asia/Amman 20:00": the viewer's time, then the event's. */
export function formatStart(startsAt: string, eventTimezone: string, language: Language) {
  const locale = language === 'ar' ? 'ar-JO-u-nu-latn' : 'en-GB';
  const partsIn = (timeZone?: string) => {
    const parts = new Intl.DateTimeFormat(locale, {
      timeZone, weekday: 'short', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(startsAt));
    const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
    return { date: `${get('weekday')} ${get('day')} ${get('month')}`, time: `${get('hour')}:${get('minute')}` };
  };
  const viewer = partsIn();
  const event = partsIn(eventTimezone);
  // Far away from the venue it can be another day there, so name the day too.
  const comma = language === 'ar' ? '، ' : ', ';
  const eventDate = event.date === viewer.date ? '' : event.date + comma;
  return { viewer: viewer.date + comma + viewer.time, event: `${eventDate}${event.time}` };
}

export function formatCountdown(ms: number): string {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
