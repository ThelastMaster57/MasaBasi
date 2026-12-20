import React, { useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Btn, NATIVE, Sayfa, ortak, renk, serif, useGrup } from '../../ortak';

const DILIM_RENKLERI = ['#C2410C', '#3F6212', '#A16207', '#7C5C3B', '#0F766E'];
const EN_FAZLA = 16;

export default function CarkEkrani() {
  const { iddialar, iddiaEkle, iddiaSil } = useGrup();
  const { width } = useWindowDimensions();

  const W = Math.max(240, Math.min(320, width - 56));
  const R = W / 2;

  const [metin, setMetin] = useState('');
  const [doniyor, setDoniyor] = useState(false);
  const [kazanan, setKazanan] = useState(null);

  const donus = useRef(new Animated.Value(0)).current;
  const belir = useRef(new Animated.Value(0)).current;
  const aci = useRef(0);

  const n = iddialar.length;
  const adim = n ? 360 / n : 0;

  const ekle = () => {
    const t = metin.trim();
    if (!t || n >= EN_FAZLA || doniyor) return;
    iddiaEkle(t);
    setMetin('');
    setKazanan(null);
  };

  const sil = (id) => {
    if (doniyor) return;
    iddiaSil(id);
    setKazanan(null);
  };

  const cevir = () => {
    if (doniyor || n < 2) return;
    setDoniyor(true);
    setKazanan(null);
    belir.setValue(0);

    const secilen = Math.floor(Math.random() * n);
    // i. dilim, çark döndükçe i*adim + açı konumuna gelir. İşaretçi üstte (0 derece).
    const hedefAci = (360 - secilen * adim) % 360;
    const mevcut = ((aci.current % 360) + 360) % 360;
    const fark = (hedefAci - mevcut + 360) % 360;
    const hedef = aci.current + 360 * (5 + Math.floor(Math.random() * 3)) + fark;
    const secilenIddia = iddialar[secilen];

    Animated.timing(donus, {
      toValue: hedef,
      duration: 4600,
      easing: Easing.bezier(0.3, 0.05, 0.12, 1), // hızlanır, sonra uzun uzun yavaşlar
      useNativeDriver: NATIVE,
    }).start(() => {
      aci.current = hedef;
      setDoniyor(false);
      setKazanan(secilenIddia);
      Animated.spring(belir, {
        toValue: 1,
        friction: 6,
        tension: 80,
        useNativeDriver: NATIVE,
      }).start();
    });
  };

  const rotate = donus.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  const belirOlcek = belir.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });

  // Dilim ölçüleri
  const kalinlik = Math.min(46, Math.max(20, ((2 * Math.PI * (R * 0.6)) / Math.max(n, 1)) * 0.88));
  const boy = R - 14 - 34;

  return (
    <Sayfa baslik="İddia Çarkı" alt="Cezaları ve iddiaları yaz, çarkı çevir. Çıkan şey yapılır, itiraz yok.">
      <View style={ortak.kart}>
        <View style={[st.cark, { width: W, height: W }]}>
          <View style={[st.halka, { width: W, height: W, borderRadius: R }]} />
          <View
            style={[st.disk, { left: 8, top: 8, width: W - 16, height: W - 16, borderRadius: R - 8 }]}
          />

          <Animated.View style={{ position: 'absolute', width: W, height: W, transform: [{ rotate }] }}>
            {iddialar.map((it, i) => (
              <View
                key={it.id}
                style={{
                  position: 'absolute',
                  width: W,
                  height: W,
                  transform: [{ rotate: `${i * adim}deg` }],
                }}
              >
                <View
                  style={[
                    st.dilim,
                    {
                      left: (W - kalinlik) / 2,
                      top: 14,
                      width: kalinlik,
                      height: boy,
                      backgroundColor: DILIM_RENKLERI[i % DILIM_RENKLERI.length],
                    },
                  ]}
                >
                  <View
                    style={{
                      position: 'absolute',
                      width: boy,
                      height: kalinlik,
                      left: (kalinlik - boy) / 2,
                      top: (boy - kalinlik) / 2,
                      transform: [{ rotate: '-90deg' }],
                      justifyContent: 'center',
                      paddingHorizontal: 8,
                    }}
                  >
                    <Text
                      numberOfLines={1}
                      style={[st.dilimYazi, { fontSize: kalinlik < 26 ? 10 : 12 }]}
                    >
                      {it.metin}
                    </Text>
                  </View>
                </View>
              </View>
            ))}
          </Animated.View>

          <View style={[st.merkez, { left: R - 26, top: R - 26 }]}>
            <View style={st.merkezIc} />
          </View>

          <View style={[st.isaretci, { left: R - 14 }]} />
        </View>

        {n < 2 ? <Text style={st.uyari}>Çevirmek için en az 2 iddia lazım.</Text> : null}

        <Btn
          etiket={doniyor ? 'Dönüyor...' : 'Çevir'}
          onPress={cevir}
          devre={doniyor || n < 2}
          stil={{ marginTop: 18 }}
        />
      </View>

      {kazanan ? (
        <Animated.View style={[st.kazananKart, { opacity: belir, transform: [{ scale: belirOlcek }] }]}>
          <Text style={st.kazananEtiket}>ÇIKAN İDDİA</Text>
          <Text style={st.kazananYazi}>{kazanan.metin}</Text>
        </Animated.View>
      ) : null}

      <View style={ortak.kart}>
        <Text style={ortak.etiket}>
          İDDİALAR ({n}/{EN_FAZLA})
        </Text>

        <View style={st.ekleSatir}>
          <TextInput
            value={metin}
            onChangeText={setMetin}
            placeholder="Yeni iddia ya da ceza yaz"
            placeholderTextColor="#78716C"
            maxLength={60}
            editable={!doniyor}
            onSubmitEditing={ekle}
            style={[ortak.girdi, { flex: 1 }]}
          />
          <Btn
            etiket="Ekle"
            onPress={ekle}
            devre={!metin.trim() || n >= EN_FAZLA || doniyor}
            stil={{ marginLeft: 10 }}
          />
        </View>

        {n >= EN_FAZLA ? <Text style={st.uyari}>Çark dolu. Yenisi için birini sil.</Text> : null}

        {n === 0 ? (
          <Text style={[st.uyari, { marginTop: 14 }]}>Liste boş. İlk iddiayı sen yaz.</Text>
        ) : (
          <View style={{ marginTop: 8 }}>
            {iddialar.map((it, i) => (
              <View key={it.id} style={[st.satir, i > 0 && st.satirUst]}>
                <View style={[st.nokta, { backgroundColor: DILIM_RENKLERI[i % DILIM_RENKLERI.length] }]} />
                <Text style={st.satirYazi}>{it.metin}</Text>
                <Btn
                  kucuk
                  tur="cerceve"
                  etiket="Sil"
                  devre={doniyor}
                  onPress={() => sil(it.id)}
                />
              </View>
            ))}
          </View>
        )}
      </View>
    </Sayfa>
  );
}

const st = StyleSheet.create({
  cark: { alignSelf: 'center', marginTop: 14 },
  halka: { position: 'absolute', left: 0, top: 0, backgroundColor: '#44403C' },
  disk: { position: 'absolute', backgroundColor: renk.zemin },
  dilim: {
    position: 'absolute',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.3)',
  },
  dilimYazi: { color: renk.kagit, fontWeight: '700', textAlign: 'left' },
  merkez: {
    position: 'absolute',
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: renk.kagit,
    borderWidth: 4,
    borderColor: renk.zemin,
    alignItems: 'center',
    justifyContent: 'center',
  },
  merkezIc: { width: 14, height: 14, borderRadius: 7, backgroundColor: renk.vurgu },
  isaretci: {
    position: 'absolute',
    top: -8,
    width: 0,
    height: 0,
    borderLeftWidth: 14,
    borderRightWidth: 14,
    borderTopWidth: 28,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: renk.kagit,
  },
  uyari: { color: renk.soluk, fontSize: 14, marginTop: 10, textAlign: 'center' },

  kazananKart: {
    backgroundColor: renk.vurgu,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#9A3412',
    borderBottomWidth: 5,
    padding: 20,
    marginBottom: 14,
    alignItems: 'center',
  },
  kazananEtiket: { color: 'rgba(245,242,235,0.8)', fontSize: 12, fontWeight: '700', letterSpacing: 1.5 },
  kazananYazi: {
    color: renk.kagit,
    fontFamily: serif,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 34,
  },

  ekleSatir: { flexDirection: 'row', alignItems: 'center' },
  satir: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  satirUst: { borderTopWidth: 1, borderTopColor: renk.cizgi },
  nokta: { width: 10, height: 10, borderRadius: 5, marginRight: 12 },
  satirYazi: { flex: 1, minWidth: 0, color: renk.yazi, fontSize: 16, marginRight: 10 },
});
