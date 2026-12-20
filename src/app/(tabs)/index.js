import React, { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { Btn, RENKLER, Sayfa, ortak, renk, serif, useGrup } from '../../ortak';

const bas = (ad) => (ad ? ad.trim().charAt(0).toLocaleUpperCase('tr-TR') : '?');

export default function GrupEkrani() {
  const { grupAdi, setGrupAdi, oyuncular, profilEkle, profilGuncelle, profilSil } = useGrup();

  const [ad, setAd] = useState('');
  const [rol, setRol] = useState('');
  const [secRenk, setSecRenk] = useState(RENKLER[0]);
  const [duzenlenen, setDuzenlenen] = useState(null);
  const kaydirRef = useRef(null);

  const formuTemizle = (siradakiRenk) => {
    setAd('');
    setRol('');
    setDuzenlenen(null);
    setSecRenk(RENKLER[siradakiRenk % RENKLER.length]);
  };

  const kaydet = () => {
    const temizAd = ad.trim();
    if (!temizAd) return;
    const temizRol = rol.trim();
    if (duzenlenen) {
      profilGuncelle(duzenlenen, { ad: temizAd, rol: temizRol, renk: secRenk });
      formuTemizle(oyuncular.length);
    } else {
      profilEkle({ ad: temizAd, rol: temizRol, renk: secRenk });
      formuTemizle(oyuncular.length + 1);
    }
  };

  const duzenleBaslat = (p) => {
    setAd(p.ad);
    setRol(p.rol || '');
    setSecRenk(p.renk);
    setDuzenlenen(p.id);
    if (kaydirRef.current && kaydirRef.current.scrollTo) {
      kaydirRef.current.scrollTo({ y: 0, animated: true });
    }
  };

  const sil = (p) => {
    if (duzenlenen === p.id) formuTemizle(oyuncular.length);
    profilSil(p.id);
  };

  return (
    <Sayfa
      kaydirRef={kaydirRef}
      baslik="Masabaşı"
      alt="Masadakileri bir kez yaz. Skor sekmesi bu listeyi kendiliğinden kullanır."
    >
      <View style={ortak.kart}>
        <Text style={ortak.etiket}>GRUP ADI</Text>
        <TextInput
          value={grupAdi}
          onChangeText={setGrupAdi}
          placeholder="Örn. Cuma Gecesi Ekibi"
          placeholderTextColor="#78716C"
          maxLength={30}
          style={[ortak.girdi, st.grupGirdi]}
        />
        <Text style={st.ozet}>
          {oyuncular.length === 0 ? 'Masa henüz boş.' : `Masada ${oyuncular.length} kişi var.`}
        </Text>
      </View>

      <View style={ortak.kart}>
        <Text style={ortak.etiket}>{duzenlenen ? 'PROFİLİ DÜZENLE' : 'MASAYA OTUR'}</Text>

        <TextInput
          value={ad}
          onChangeText={setAd}
          placeholder="Adın"
          placeholderTextColor="#78716C"
          maxLength={20}
          onSubmitEditing={kaydet}
          style={ortak.girdi}
        />
        <TextInput
          value={rol}
          onChangeText={setRol}
          placeholder="Takma ad ya da rol (isteğe bağlı)"
          placeholderTextColor="#78716C"
          maxLength={18}
          onSubmitEditing={kaydet}
          style={[ortak.girdi, { marginTop: 10 }]}
        />

        <Text style={[ortak.etiket, { marginTop: 14 }]}>RENGİN</Text>
        <View style={st.renkSatir}>
          {RENKLER.map((r) => (
            <Pressable
              key={r}
              onPress={() => setSecRenk(r)}
              accessibilityRole="button"
              accessibilityLabel="Renk seç"
              style={({ pressed }) => [
                st.renkTopu,
                { backgroundColor: r },
                secRenk === r && st.renkSecili,
                pressed && { transform: [{ scale: 0.9 }] },
              ]}
            />
          ))}
        </View>

        <View style={st.formButonlar}>
          <Btn
            etiket={duzenlenen ? 'Güncelle' : 'Ekle'}
            onPress={kaydet}
            devre={!ad.trim()}
            stil={{ flex: 1 }}
          />
          {duzenlenen ? (
            <Btn
              etiket="Vazgeç"
              tur="cerceve"
              onPress={() => formuTemizle(oyuncular.length)}
              stil={{ marginLeft: 10 }}
            />
          ) : null}
        </View>
      </View>

      {oyuncular.length > 0 ? (
        <View style={ortak.kart}>
          <Text style={ortak.etiket}>MASADAKİLER</Text>
          {oyuncular.map((p, i) => (
            <View
              key={p.id}
              style={[
                st.satir,
                i > 0 && st.satirUst,
                duzenlenen === p.id && st.satirSecili,
              ]}
            >
              <View style={[st.avatar, { backgroundColor: p.renk }]}>
                <Text style={st.avatarYazi}>{bas(p.ad)}</Text>
              </View>
              <View style={st.orta}>
                <Text style={st.ad} numberOfLines={1}>
                  {p.ad}
                </Text>
                {p.rol ? (
                  <Text style={st.rol} numberOfLines={1}>
                    {p.rol}
                  </Text>
                ) : null}
              </View>
              <Btn kucuk tur="cerceve" etiket="Düzenle" onPress={() => duzenleBaslat(p)} />
              <Btn
                kucuk
                tur="cerceve"
                etiket="x"
                onPress={() => sil(p)}
                stil={{ marginLeft: 8, minWidth: 42 }}
              />
            </View>
          ))}
        </View>
      ) : null}
    </Sayfa>
  );
}

const st = StyleSheet.create({
  grupGirdi: { fontFamily: serif, fontSize: 20, fontWeight: '700' },
  ozet: { color: renk.soluk, fontSize: 14, marginTop: 10 },
  renkSatir: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  renkTopu: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 3,
    borderColor: 'transparent',
  },
  renkSecili: { borderColor: renk.kagit },
  formButonlar: { flexDirection: 'row', marginTop: 16 },
  satir: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  satirUst: { borderTopWidth: 1, borderTopColor: renk.cizgi },
  satirSecili: { opacity: 0.6 },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarYazi: { color: renk.kagit, fontFamily: serif, fontSize: 18, fontWeight: '700' },
  orta: { flex: 1, minWidth: 0, marginRight: 8 },
  ad: { color: renk.yazi, fontSize: 16, fontWeight: '700' },
  rol: { color: renk.soluk, fontSize: 13, marginTop: 2 },
});
