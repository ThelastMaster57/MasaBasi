import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, Sayfa, ortak, renk, serif, useGrup } from '../../ortak';

export default function SkorEkrani() {
  const {
    oyunAdi,
    setOyunAdi,
    tur,
    turDegistir,
    oyuncular,
    takimlar,
    skorlar,
    puanVer,
    takimEkle,
    takimSil,
    skorSifirla,
  } = useGrup();

  const [yeniTakim, setYeniTakim] = useState('');
  const [emin, setEmin] = useState(false);

  const satirlar = [
    ...oyuncular.map((o) => ({ id: o.id, ad: o.ad, alt: o.rol, renk: o.renk, takim: false })),
    ...takimlar.map((t) => ({ id: t.id, ad: t.ad, alt: 'Takım / misafir', renk: t.renk, takim: true })),
  ];

  const puanOku = (id) => skorlar[id] || 0;
  const puanlar = satirlar.map((s) => puanOku(s.id));
  const enYuksek = puanlar.length ? Math.max(...puanlar) : 0;
  const hepsiAyni = puanlar.every((p) => p === puanlar[0]);
  const liderMi = (id) => satirlar.length > 1 && !hepsiAyni && puanOku(id) === enYuksek;

  const takimiEkle = () => {
    const t = yeniTakim.trim();
    if (!t) return;
    takimEkle(t);
    setYeniTakim('');
  };

  const sifirla = () => {
    skorSifirla();
    setEmin(false);
  };

  return (
    <Sayfa baslik="Skor" alt="Ne oynuyorsanız adını yaz, puanları buradan tut.">
      <View style={ortak.kart}>
        <Text style={ortak.etiket}>OYUN</Text>
        <TextInput
          value={oyunAdi}
          onChangeText={setOyunAdi}
          placeholder="Örn. Catan, Tombala, Uno"
          placeholderTextColor="#78716C"
          maxLength={40}
          style={[ortak.girdi, st.oyunGirdi]}
        />

        <View style={st.turSatir}>
          <View>
            <Text style={ortak.etiket}>TUR</Text>
            <Text style={st.turSayi}>{tur}</Text>
          </View>
          <View style={st.turButonlar}>
            <Btn etiket="-" tur="cerceve" onPress={() => turDegistir(-1)} stil={{ minWidth: 56 }} />
            <Btn etiket="+" tur="kagit" onPress={() => turDegistir(1)} stil={{ minWidth: 56 }} />
          </View>
        </View>
      </View>

      {satirlar.length === 0 ? (
        <View style={ortak.kart}>
          <Text style={st.bos}>
            Henüz kimse yok. Grup sekmesinden profil ekle ya da aşağıdan bir takım yaz.
          </Text>
        </View>
      ) : (
        satirlar.map((s) => {
          const p = puanOku(s.id);
          const lider = liderMi(s.id);
          return (
            <View key={s.id} style={[ortak.kart, st.oyuncuKart]}>
              <View style={[st.serit, { backgroundColor: s.renk }]} />
              <View style={st.icerik}>
                <View style={st.ust}>
                  <View style={st.isimKutu}>
                    <View style={st.isimSatir}>
                      <Text style={st.ad} numberOfLines={1}>
                        {s.ad}
                      </Text>
                      {lider ? (
                        <View style={st.lider}>
                          <Text style={st.liderYazi}>Lider</Text>
                        </View>
                      ) : null}
                    </View>
                    {s.alt ? (
                      <Text style={st.alt} numberOfLines={1}>
                        {s.alt}
                      </Text>
                    ) : null}
                  </View>
                  <Text style={st.puan}>{p}</Text>
                </View>

                <View style={st.butonlar}>
                  <Btn etiket="-1" tur="cerceve" onPress={() => puanVer(s.id, -1)} stil={{ flex: 1 }} />
                  <Btn etiket="+1" tur="adacayi" onPress={() => puanVer(s.id, 1)} stil={{ flex: 1 }} />
                  <Btn etiket="+5" tur="dolu" onPress={() => puanVer(s.id, 5)} stil={{ flex: 1 }} />
                  {s.takim ? (
                    <Btn etiket="x" tur="cerceve" onPress={() => takimSil(s.id)} stil={{ width: 46, paddingHorizontal: 0 }} />
                  ) : null}
                </View>
              </View>
            </View>
          );
        })
      )}

      <View style={ortak.kart}>
        <Text style={ortak.etiket}>TAKIM YA DA MİSAFİR EKLE</Text>
        <View style={st.ekleSatir}>
          <TextInput
            value={yeniTakim}
            onChangeText={setYeniTakim}
            placeholder="Ad yaz"
            placeholderTextColor="#78716C"
            maxLength={20}
            onSubmitEditing={takimiEkle}
            style={[ortak.girdi, { flex: 1 }]}
          />
          <Btn etiket="Ekle" onPress={takimiEkle} devre={!yeniTakim.trim()} stil={{ marginLeft: 10 }} />
        </View>
      </View>

      {satirlar.length > 0 ? (
        emin ? (
          <View style={ortak.kart}>
            <Text style={st.soru}>Tüm puanlar sıfırlanacak, tur da 1'e dönecek. Emin misin?</Text>
            <View style={st.butonlar}>
              <Btn etiket="Evet, sıfırla" onPress={sifirla} stil={{ flex: 1 }} />
              <Btn etiket="Vazgeç" tur="cerceve" onPress={() => setEmin(false)} stil={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Btn etiket="Skoru sıfırla" tur="cerceve" onPress={() => setEmin(true)} />
        )
      ) : null}
    </Sayfa>
  );
}

const st = StyleSheet.create({
  oyunGirdi: { fontFamily: serif, fontSize: 20, fontWeight: '700' },
  turSatir: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  turSayi: { color: renk.kagit, fontFamily: serif, fontSize: 40, fontWeight: '700', lineHeight: 44 },
  turButonlar: { flexDirection: 'row', gap: 10 },
  bos: { color: renk.soluk, fontSize: 15, lineHeight: 22 },
  oyuncuKart: { flexDirection: 'row', padding: 0, overflow: 'hidden' },
  serit: { width: 8 },
  icerik: { flex: 1, padding: 14, minWidth: 0 },
  ust: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  isimKutu: { flex: 1, minWidth: 0, marginRight: 10 },
  isimSatir: { flexDirection: 'row', alignItems: 'center' },
  ad: { color: renk.yazi, fontSize: 18, fontWeight: '700', flexShrink: 1 },
  alt: { color: renk.soluk, fontSize: 13, marginTop: 2 },
  lider: {
    backgroundColor: renk.adacayi,
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
    marginLeft: 8,
  },
  liderYazi: { color: renk.kagit, fontSize: 12, fontWeight: '700', letterSpacing: 0.5 },
  puan: { color: renk.kagit, fontFamily: serif, fontSize: 40, fontWeight: '700', minWidth: 56, textAlign: 'right' },
  butonlar: { flexDirection: 'row', gap: 8 },
  ekleSatir: { flexDirection: 'row', alignItems: 'center' },
  soru: { color: renk.yazi, fontSize: 15, lineHeight: 21, marginBottom: 12 },
});
