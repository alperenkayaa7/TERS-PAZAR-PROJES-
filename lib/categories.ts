// lib/categories.ts

/**
 * Sahibinden "İkinci El & Sıfır Alışveriş" taksonomisine paralel
 * iki seviyeli kategori yapısı. Kayıtlı anahtarlar (key) slug'dır,
 * görünen adlar (label) Türkçedir.
 */

export const CATEGORIES = [
    {
      key: "computer",
      label: "Bilgisayar",
      requiresGender: false,
      subs: [
        { key: "laptop", label: "Dizüstü Bilgisayar" },
        { key: "desktop", label: "Masaüstü Bilgisayar" },
        { key: "components", label: "Donanım / Bileşen" },
        { key: "monitor", label: "Monitör" },
        { key: "peripherals", label: "Çevre Birimleri" },
        { key: "tablet_ebook", label: "Tablet & e-Kitap Okuyucu" },
        { key: "network_modem", label: "Ağ Ürünleri & Modem" },
        { key: "printer_scanner", label: "Yazıcı & Tarayıcı" },
      ],
    },
    {
      key: "phone_accessories",
      label: "Cep Telefonu & Aksesuar",
      requiresGender: false,
      subs: [
        { key: "smartphones", label: "Cep Telefonları" },
        { key: "cases_protection", label: "Kılıf & Koruma" },
        { key: "chargers_cables", label: "Şarj Aletleri & Kablolar" },
        { key: "powerbanks", label: "Powerbank" },
        { key: "headphones", label: "Kulaklık" },
        { key: "smart_watches", label: "Akıllı Saat & Bileklik" },
        { key: "mounts_holders", label: "Tutupçular & Standlar" },
        { key: "other_accessories", label: "Diğer Aksesuarlar" },
      ],
    },
    {
      key: "photo_camera",
      label: "Fotoğraf & Kamera",
      requiresGender: false,
      subs: [
        { key: "dslr_mirrorless", label: "Fotoğraf Makinesi" },
        { key: "lenses", label: "Lens" },
        { key: "video_cameras", label: "Video Kamera" },
        { key: "tripod_gimbal", label: "Tripod & Gimbal" },
        { key: "lighting", label: "Aydınlatma" },
        { key: "bags_filters", label: "Çanta & Filtre" },
      ],
    },
    {
      key: "home_decor",
      label: "Ev Dekorasyon",
      requiresGender: false,
      subs: [
        { key: "lighting", label: "Aydınlatma" },
        { key: "carpet_rug", label: "Halı & Kilim" },
        { key: "curtain", label: "Perde & Stor" },
        { key: "wall_decor", label: "Duvar Dekorasyon" },
        { key: "ornaments", label: "Aksesuar / Obje" },
        { key: "small_furniture", label: "Küçük Mobilya" },
      ],
    },
    {
      key: "home_electronics",
      label: "Ev Elektroniği",
      requiresGender: false,
      subs: [
        { key: "tv", label: "Televizyon" },
        { key: "sound_systems", label: "Ses Sistemleri" },
        { key: "media_players", label: "Medya Oynatıcı / TV Box" },
        { key: "satellite_receivers", label: "Uydu Alıcıları" },
        { key: "projector", label: "Projeksiyon" },
      ],
    },
    {
      key: "small_appliances",
      label: "Elektrikli Ev Aletleri",
      requiresGender: false,
      subs: [
        { key: "vacuum", label: "Süpürge" },
        { key: "kitchen_appliances", label: "Mutfak Aletleri" },
        { key: "coffee_tea", label: "Kahve & Çay Makineleri" },
        { key: "irons", label: "Ütü" },
        { key: "personal_care_devices", label: "Kişisel Bakım Cihazları" },
      ],
    },
    {
      key: "fashion",
      label: "Giyim & Aksesuar",
      requiresGender: true, // sadece giyim zorunlu
      subs: [
        { key: "shoes", label: "Ayakkabı" },
        { key: "topwear", label: "Üst Giyim" },
        { key: "bottomwear", label: "Alt Giyim" },
        { key: "bags", label: "Çanta" },
        { key: "accessories", label: "Aksesuar" },
      ],
    },
    {
      key: "watches",
      label: "Saat",
      requiresGender: false,
      subs: [
        { key: "wrist_watches", label: "Kol Saati" },
        { key: "smart_watches", label: "Akıllı Saat" },
        { key: "wall_table", label: "Duvar & Masa Saati" },
        { key: "watch_accessories", label: "Saat Aksesuarları" },
      ],
    },
    {
      key: "mother_baby",
      label: "Anne & Bebek",
      requiresGender: false,
      subs: [
        { key: "strollers", label: "Bebek Arabaları" },
        { key: "car_seat", label: "Oto Koltuğu" },
        { key: "feeding", label: "Beslenme Ürünleri" },
        { key: "nursery", label: "Bebek Odası / Mobilya" },
        { key: "clothing_baby", label: "Bebek Giyim" },
        { key: "toys_baby", label: "Bebek Oyuncakları" },
      ],
    },
    {
      key: "beauty_cosmetics",
      label: "Kişisel Bakım & Kozmetik",
      requiresGender: false,
      subs: [
        { key: "makeup", label: "Makyaj" },
        { key: "skincare", label: "Cilt Bakımı" },
        { key: "haircare", label: "Saç Bakımı" },
        { key: "fragrance", label: "Parfüm & Deodorant" },
        { key: "men_care", label: "Erkek Bakım" },
      ],
    },
    {
      key: "hobby_toys",
      label: "Hobi & Oyuncak",
      requiresGender: false,
      subs: [
        { key: "toys", label: "Oyuncak" },
        { key: "model_hobby", label: "Model / RC / Maket" },
        { key: "puzzles", label: "Puzzle & Zeka Oyunları" },
        { key: "lego_blocks", label: "Yapı Blokları" },
      ],
    },
    {
      key: "gaming",
      label: "Oyunculara Özel",
      requiresGender: false,
      subs: [
        { key: "consoles", label: "Konsollar" },
        { key: "console_games", label: "Konsol Oyunları" },
        { key: "pc_games", label: "PC Oyunları" },
        { key: "gaming_accessories", label: "Gaming Aksesuarları" },
        { key: "gaming_chairs", label: "Oyuncu Koltukları" },
      ],
    },
    {
      key: "books_magazines_movies",
      label: "Kitap, Dergi & Film",
      requiresGender: false,
      subs: [
        { key: "books", label: "Kitap" },
        { key: "magazines", label: "Dergi" },
        { key: "movies_dvd", label: "Film / DVD" },
        { key: "comics", label: "Çizgi Roman" },
      ],
    },
    {
      key: "music",
      label: "Müzik",
      requiresGender: false,
      subs: [
        { key: "instruments", label: "Müzik Aletleri" },
        { key: "records_vinyl", label: "Plak & Kayıt" },
        { key: "cds", label: "CD" },
        { key: "audio_equipment", label: "Ses Ekipmanları" },
      ],
    },
    {
      key: "sports",
      label: "Spor",
      requiresGender: false,
      subs: [
        { key: "fitness", label: "Fitness & Kardiyo" },
        { key: "bicycle", label: "Bisiklet" },
        { key: "outdoor", label: "Outdoor & Kamp" },
        { key: "team_sports", label: "Takım Sporları" },
        { key: "winter_sports", label: "Kış Sporları" },
      ],
    },
    {
      key: "jewelry_gold",
      label: "Takı, Mücevher & Altın",
      requiresGender: false,
      subs: [
        { key: "gold", label: "Altın" },
        { key: "silver", label: "Gümüş Takı" },
        { key: "bijouterie", label: "Bijuteri" },
        { key: "precious_stones", label: "Değerli Taşlar" },
      ],
    },
    {
      key: "collectibles",
      label: "Koleksiyon",
      requiresGender: false,
      subs: [
        { key: "coins", label: "Madeni Para" },
        { key: "stamps", label: "Pul" },
        { key: "figures", label: "Figür / Diorama" },
        { key: "postcards", label: "Kartpostal" },
      ],
    },
    {
      key: "antiques",
      label: "Antika",
      requiresGender: false,
      subs: [
        { key: "furniture", label: "Antika Mobilya" },
        { key: "objects", label: "Obje" },
        { key: "clocks", label: "Saatler" },
        { key: "carpets", label: "Halı & Kilim (Antika)" },
      ],
    },
    {
      key: "garden_diy",
      label: "Bahçe & Yapı Market",
      requiresGender: false,
      subs: [
        { key: "hand_tools", label: "El Aletleri" },
        { key: "power_tools", label: "Elektrikli Aletler" },
        { key: "paint", label: "Boya & Malzemeleri" },
        { key: "garden_furniture", label: "Bahçe Mobilyası" },
        { key: "irrigation", label: "Sulama & Bahçe" },
      ],
    },
    {
      key: "technical_electronics",
      label: "Teknik Elektronik",
      requiresGender: false,
      subs: [
        { key: "measurement", label: "Ölçüm Cihazları" },
        { key: "power_supply", label: "Güç Kaynağı" },
        { key: "modules_devboards", label: "Modül & Geliştirme Kartları" },
        { key: "passive_components", label: "Pasif Bileşenler" },
        { key: "soldering_tools", label: "Lehimleme & Araçlar" },
      ],
    },
    {
      key: "office_stationery",
      label: "Ofis & Kırtasiye",
      requiresGender: false,
      subs: [
        { key: "office_furniture", label: "Ofis Mobilyası" },
        { key: "printers", label: "Yazıcı & Sarf" },
        { key: "stationery", label: "Kırtasiye Ürünleri" },
        { key: "presentation", label: "Sunum & Panolar" },
      ],
    },
    {
      key: "food_beverage",
      label: "Yiyecek & İçecek",
      requiresGender: false,
      subs: [
        { key: "local_products", label: "Yöresel Ürünler" },
        { key: "coffee_tea", label: "Kahve & Çay" },
        { key: "gourmet", label: "Gurme" },
      ],
    },
    {
      key: "everything_else",
      label: "Diğer Her Şey",
      requiresGender: false,
      subs: [{ key: "misc", label: "Diğer Ürünler" }],
    },
  ] as const;
  
  // Türleri diziden türetelim
  export type MainCatKey = (typeof CATEGORIES)[number]["key"];
  export type SubCatKey = (typeof CATEGORIES)[number]["subs"][number]["key"];
  
  // Giyim için cinsiyet alanını açmak üzere kullanılacak sabit
  export const GENDERS = ["Erkek", "Kadın", "Unisex"] as const;
  
  // Yardımcı
  export function categoryRequiresGender(key: MainCatKey): boolean {
    return Boolean(CATEGORIES.find((c) => c.key === key)?.requiresGender);
  }
  