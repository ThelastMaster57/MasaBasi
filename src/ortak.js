import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

/* ---------- Palet: sıcak, mat, masa üstü hissi ---------- */
export const renk = {
  zemin: '#1C1917',
  zemin2: '#231F1D',
  kart: '#292524',
  kagit: '#F5F2EB',
  yazi: '#F5F2EB',
  soluk: '#A8A29E',
  cizgi: '#3F3935',
  vurgu: '#C2410C',
  vurguAcik: '#E2733A',
  adacayi: '#3F6212',
  adacayiAcik: '#9DBB6A',
};

// Oyuncu renkleri (mat tonlar)
export const RENKLER = ['#C2410C', '#3F6212', '#A16207', '#0F766E', '#9F1239', '#7C5C3B'];

export const serif = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, "Times New Roman", serif',
});

export const NATIVE = Platform.OS !== 'web';

/* ---------- Veri deposu ---------- */
const ANAHTAR = 'masabasi:v1';

const VARSAYILAN = {
  grupAdi: '',
  oyuncular: [], // { id, ad, rol, renk }
  takimlar: [], // { id, ad, renk }  (skor sekmesinde eklenen misafir/takımlar)
  skorlar: {}, // { [id]: sayı }
  oyunAdi: '',
  tur: 1,
  iddialar: [
    { id: 'v1', metin: 'Herkese çay yap' },
    { id: 'v2', metin: 'Bir fıkra anlat' },
    { id: 'v3', metin: 'Bir tur pas geç' },
    { id: 'v4', metin: 'Sağındakine iltifat et' },
    { id: 'v5', metin: 'Telefonu 10 dakika uzak tut' },
  ],
};

const yeniId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

const GrupContext = createContext(null);

export function GrupProvider({ children }) {
  const [d, setD] = useState(VARSAYILAN);
  const [hazir, setHazir] = useState(false);

  // Açılışta localStorage'dan oku (sadece web)
  useEffect(() => {
    try {
      if (typeof localStorage !== 'undefined') {
        const ham = localStorage.getItem(ANAHTAR);
        if (ham) {
          const k = JSON.parse(ham);
          setD({
            ...VARSAYILAN,
            ...k,
            oyuncular: Array.isArray(k.oyuncular) ? k.oyuncular : [],
            takimlar: Array.isArray(k.takimlar) ? k.takimlar : [],
            iddialar: Array.isArray(k.iddialar) ? k.iddialar : VARSAYILAN.iddialar,
            skorlar: k.skorlar && typeof k.skorlar === 'object' ? k.skorlar : {},
          });
        }
      }
    } catch (e) {
      // bozuk veri varsa varsayılanla devam
    }
    setHazir(true);
  }, []);

  // Her değişimde kaydet
  useEffect(() => {
    if (!hazir) return;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(ANAHTAR, JSON.stringify(d));
      }
    } catch (e) {
      // depolama doluysa sessizce geç
    }
  }, [d, hazir]);

  const eylem = useMemo(
    () => ({
      setGrupAdi: (grupAdi) => setD((o) => ({ ...o, grupAdi })),

      profilEkle: ({ ad, rol, renk: r }) => {
        const id = yeniId();
        setD((o) => ({
          ...o,
          oyuncular: [...o.oyuncular, { id, ad, rol, renk: r }],
          skorlar: { ...o.skorlar, [id]: 0 },
        }));
      },
      profilGuncelle: (id, yama) =>
        setD((o) => ({
          ...o,
          oyuncular: o.oyuncular.map((p) => (p.id === id ? { ...p, ...yama } : p)),
        })),
      profilSil: (id) =>
        setD((o) => {
          const kalan = { ...o.skorlar };
          delete kalan[id];
          return { ...o, oyuncular: o.oyuncular.filter((p) => p.id !== id), skorlar: kalan };
        }),

      takimEkle: (ad) =>
        setD((o) => {
          const id = yeniId();
          const r = RENKLER[(o.oyuncular.length + o.takimlar.length) % RENKLER.length];
          return {
            ...o,
            takimlar: [...o.takimlar, { id, ad, renk: r }],
            skorlar: { ...o.skorlar, [id]: 0 },
          };
        }),
      takimSil: (id) =>
        setD((o) => {
          const kalan = { ...o.skorlar };
          delete kalan[id];
          return { ...o, takimlar: o.takimlar.filter((t) => t.id !== id), skorlar: kalan };
        }),

      puanVer: (id, fark) =>
        setD((o) => ({ ...o, skorlar: { ...o.skorlar, [id]: (o.skorlar[id] || 0) + fark } })),
      turDegistir: (fark) => setD((o) => ({ ...o, tur: Math.max(1, o.tur + fark) })),
      setOyunAdi: (oyunAdi) => setD((o) => ({ ...o, oyunAdi })),
      skorSifirla: () =>
        setD((o) => {
          const s = {};
          Object.keys(o.skorlar).forEach((k) => {
            s[k] = 0;
          });
          return { ...o, skorlar: s, tur: 1 };
        }),

      iddiaEkle: (metin) =>
        setD((o) => ({ ...o, iddialar: [...o.iddialar, { id: yeniId(), metin }] })),
      iddiaSil: (id) => setD((o) => ({ ...o, iddialar: o.iddialar.filter((i) => i.id !== id) })),
    }),
    []
  );

  const deger = useMemo(() => ({ ...d, ...eylem, hazir }), [d, eylem, hazir]);

  return <GrupContext.Provider value={deger}>{children}</GrupContext.Provider>;
}

export function useGrup() {
  const v = useContext(GrupContext);
  if (!v) throw new Error('useGrup, GrupProvider içinde kullanılmalı');
  return v;
}

/* ---------- Ortak arayüz parçaları ---------- */
const tonlar = {
  dolu: { kap: { backgroundColor: renk.vurgu, borderColor: '#9A3412' }, yazi: { color: renk.kagit } },
  adacayi: { kap: { backgroundColor: renk.adacayi, borderColor: '#365314' }, yazi: { color: renk.kagit } },
  kagit: { kap: { backgroundColor: renk.kagit, borderColor: '#D6D0C4' }, yazi: { color: renk.zemin } },
  cerceve: { kap: { backgroundColor: 'transparent', borderColor: '#57534E' }, yazi: { color: renk.yazi } },
};

export function Btn({ etiket, onPress, tur = 'dolu', kucuk = false, devre = false, stil }) {
  const ton = tonlar[tur] || tonlar.dolu;
  return (
    <Pressable
      onPress={onPress}
      disabled={devre}
      accessibilityRole="button"
      accessibilityLabel={etiket}
      hitSlop={6}
      style={({ pressed }) => [
        bs.btn,
        kucuk && bs.kucuk,
        ton.kap,
        pressed && bs.basili,
        devre && bs.devre,
        stil,
      ]}
    >
      <Text style={[bs.yazi, kucuk && bs.yaziKucuk, ton.yazi, Platform.OS === 'web' && { userSelect: 'none' }]}>
        {etiket}
      </Text>
    </Pressable>
  );
}

export function Sayfa({ baslik, alt, children, kaydirRef }) {
  return (
    <View style={{ flex: 1, backgroundColor: renk.zemin }}>
      <ScrollView
        ref={kaydirRef}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={ss.ic}
      >
        <View style={ss.kolon}>
          <Text style={ss.baslik}>{baslik}</Text>
          {alt ? <Text style={ss.alt}>{alt}</Text> : null}
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

export const ortak = StyleSheet.create({
  kart: {
    backgroundColor: renk.kart,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: renk.cizgi,
    padding: 14,
    marginBottom: 14,
  },
  etiket: {
    color: renk.soluk,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  girdi: {
    backgroundColor: renk.zemin,
    borderWidth: 1,
    borderColor: renk.cizgi,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: renk.yazi,
    fontSize: 16,
    minWidth: 0,
  },
});

const bs = StyleSheet.create({
  btn: {
    minHeight: 46,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderBottomWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  kucuk: { minHeight: 38, paddingHorizontal: 12 },
  basili: { transform: [{ scale: 0.95 }], opacity: 0.8 },
  devre: { opacity: 0.4 },
  yazi: { fontSize: 15, fontWeight: '700', letterSpacing: 0.3 },
  yaziKucuk: { fontSize: 14 },
});

const ss = StyleSheet.create({
  ic: {
    paddingTop: Platform.OS === 'web' ? 28 : 56,
    paddingHorizontal: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  kolon: { width: '100%', maxWidth: 560 },
  baslik: {
    color: renk.kagit,
    fontFamily: serif,
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 4,
  },
  alt: { color: renk.soluk, fontSize: 15, lineHeight: 21, marginBottom: 18 },
});
