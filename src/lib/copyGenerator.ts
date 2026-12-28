import { CONCEPTS, FORMAT_META } from '@/lib/mockData';
import type { AdGoal, AdResult, PlatformFormat } from '@/types';

const CONCEPT_LOOKUP = Object.fromEntries(CONCEPTS.map((c) => [c.id, c.label]));

export function conceptLabel(id: string): string {
  return CONCEPT_LOOKUP[id] ?? id;
}

const HEADLINES: Record<AdGoal, string[]> = {
  satis: [
    'Bugün Keşfeden %40 İndirim Kaçırmasın!',
    'Stoklar Hızla Tükeniyor — Şimdi Sipariş Ver',
    'Bu Fiyata Bir Daha Bulamayacaksınız',
  ],
  bilinirlik: [
    'Yeni Nesil {name} Deneyimi Burada',
    '{name} ile Tanışın: Sıradanlığı Bırakın',
    'Herkesin Konuştuğu Yeni {name}',
  ],
  indirim: [
    'Sadece 48 Saat: Seçili Ürünlerde %50 İndirim',
    'Sepette %30 İndirim — Fırsatı Kaçırma!',
    'Kampanya Biter Geçer: Bugün %35 Anında',
  ],
};

const DESCRIPTIONS: Record<AdGoal, string[]> = {
  satis: [
    '{audience} için tasarlanan {name}, bu akşam itibarıyla yeni fiyatıyla satışta. Beğenilen seçenekler hızla tükeniyor — sepete ekleyin, yarın kapınızda.',
    'Ayda binlerce kişi {name} ile tanışıyor. Hemen sipariş verin, ertesi gün kapınızda. İlk alışverişte kargo bizden!',
  ],
  bilinirlik: [
    '{name}, {audience} için yeniden tasarlandı. Doğal içerikleri, şık tasarımı ve akşamlarınızı güzelleştiren dokunuşuyla tanışın. Yeni nesil {name} deneyimi burada başlıyor.',
    'Markamızı ilk keşfedenler arasında olun. {name}, günlük rutininizi {audience} için daha keyifli hale getirmek üzere tasarlandı. Detaylar biyoda.',
  ],
  indirim: [
    'Sevgili {audience}, sezonun en büyük kampanyası başladı! {name} ürünlerinde sınırlı süreli %50 indirimi kaçırmanın bedeli çok yüksek. Şimdi sepete ekleyin, stok bitmeden avantajlı fiyattan alın.',
    'Bu hafta sonu {name} seçkin ürünlerinde geçerli büyük indirim fırsatı sizi bekliyor. Sepetinizi hazırlayın, indirim pazar gecesi sona eriyor.',
  ],
};

const HASHTAGS: Record<AdGoal, string[]> = {
  satis: [
    '#indirim',
    '#hemenAl',
    '#stoklarTükeniyor',
    '#indirimliFiyat',
    '#alışveriş',
    '#kampanya',
  ],
  bilinirlik: [
    '#yeniÜrün',
    '#keşfet',
    '#markaBilinirliği',
    '#yeniNesil',
    '#ilkKeşfedenOl',
    '#trend',
  ],
  indirim: [
    '#indirim',
    '#kampanya',
    '#fırsat',
    '#son48saat',
    '#avantajlıFiyat',
    '#sepet',
  ],
};

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function formatLabelOf(format: PlatformFormat): string {
  return FORMAT_META[format].label;
}

export function generateCopy(
  productName: string,
  audience: string,
  goal: AdGoal,
  format: PlatformFormat,
  concept: string
): Omit<AdResult, 'imageUrl'> {
  const safeName = productName.trim() || 'Ürününüz';
  const safeAudience = audience.trim() || 'tüm kullanıcılara';
  return {
    headline: pick(HEADLINES[goal]).replace('{name}', safeName),
    description: pick(DESCRIPTIONS[goal])
      .replace(/\{name\}/g, safeName)
      .replace(/\{audience\}/g, safeAudience),
    hashtags: [...HASHTAGS[goal]],
    productName: safeName,
    goal,
    conceptLabel: conceptLabel(concept),
    formatLabel: formatLabelOf(format),
  };
}

const CONCEPT_IMAGES: Record<string, string> = {
  minimal:
    'https://images.pexels.com/photos/8128059/pexels-photo-8128059.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  marble:
    'https://images.pexels.com/photos/33669377/pexels-photo-33669377.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  wood: 'https://images.pexels.com/photos/27589853/pexels-photo-27589853.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  neon: 'https://images.pexels.com/photos/35667399/pexels-photo-35667399.png?auto=compress&cs=tinysrgb&h=650&w=940',
  cafe: 'https://images.pexels.com/photos/17791449/pexels-photo-17791449.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};
