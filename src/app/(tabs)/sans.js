import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Btn, NATIVE, Sayfa, ortak, renk, serif } from '../../ortak';

const ZARLAR = [4, 6, 8, 10, 12, 20];

export default function SansEkrani() {
  /* ---------- Zar ---------- */
  const [kenar, setKenar] = useState(6);
  const [goster, setGoster] = useState(null);
  const [atiyor, setAtiyor] = useState(false);
  const [gecmis, setGecmis] = useState([]);
  const zarDonus = useRef(new Animated.Value(0)).current;
  const zarZipla = useRef(new Animated.Value(0)).current;
  const zarSayac = useRef(0);
  const zarZaman = useRef(null);

  /* ---------- Yazı Tura ---------- */
  const [paraAtiyor, setParaAtiyor] = useState(false);
  const [paraSonuc, setParaSonuc] = useState(null);
  const [sayim, setSayim] = useState({ yazi: 0, tura: 0 });
  const paraAci = useRef(new Animated.Value(0)).current;
  const paraHavada = useRef(new Animated.Value(0)).current;
  const aciDeger = useRef(0);

  useEffect(() => {
    return () => clearInterval(zarZaman.current);
  }, []);

  const zarAt = () => {
    if (atiyor) return;
    setAtiyor(true);
    const sonuc = 1 + Math.floor(Math.random() * kenar);
    zarDonus.setValue(0);
    zarZipla.setValue(0);

    // Dönerken rakamlar hızlıca değişsin
    zarZaman.current = setInterval(() => {
      setGoster(1 + Math.floor(Math.random() * kenar));
    }, 70);

    Animated.parallel([
      Animated.timing(zarDonus, {
        toValue: 1,
        duration: 900,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: NATIVE,
      }),
      Animated.sequence([
        Animated.timing(zarZipla, {
          toValue: 1,
          duration: 250,
          easing: Easing.out(Easing.quad),
          useNativeDriver: NATIVE,
        }),
        Animated.timing(zarZipla, {
          toValue: 0,
          duration: 650,
          easing: Easing.bounce,
          useNativeDriver: NATIVE,
        }),
      ]),
    ]).start(() => {
      clearInterval(zarZaman.current);
      setGoster(sonuc);
      zarSayac.current += 1;
      setGecmis((g) => [{ id: zarSayac.current, tip: kenar, deger: sonuc }, ...g].slice(0, 5));
      setAtiyor(false);
    });
  };

  const paraAt = () => {
    if (paraAtiyor) return;
    setParaAtiyor(true);
    setParaSonuc(null);

    const sonuc = Math.random() < 0.5 ? 'yazi' : 'tura';
    const mevcut = (aciDeger.current / 180) % 2 === 0 ? 'yazi' : 'tura';
    const hedef =
      aciDeger.current + 360 * (4 + Math.floor(Math.random() * 3)) + (sonuc !== mevcut ? 180 : 0);

    Animated.parallel([
      Animated.timing(paraAci, {
        toValue: hedef,
        duration: 1400,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: NATIVE,
      }),
      Animated.sequence([
        Animated.timing(paraHavada, {
          toValue: 1,
          duration: 600,
          easing: Easing.out(Easing.quad),
          useNativeDriver: NATIVE,
        }),
        Animated.timing(paraHavada, {
          toValue: 0,
          duration: 800,
          easing: Easing.in(Easing.quad),
          useNativeDriver: NATIVE,
        }),
      ]),
    ]).start(() => {
      aciDeger.current = hedef;
      setParaSonuc(sonuc);
      setSayim((s) => ({ ...s, [sonuc]: s[sonuc] + 1 }));
      setParaAtiyor(false);
    });
  };

  const zarRotate = zarDonus.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '540deg'] });
  const zarY = zarZipla.interpolate({ inputRange: [0, 1], outputRange: [0, -34] });
  const zarOlcek = zarZipla.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });

  const paraRotate = paraAci.interpolate({ inputRange: [0, 360], outputRange: ['0deg', '360deg'] });
  const paraY = paraHavada.interpolate({ inputRange: [0, 1], outputRange: [0, -60] });
  const paraOlcek = paraHavada.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });

  const notu =
    goster !== null && !atiyor
      ? goster === kenar
        ? 'Tam isabet.'
        : goster === 1
        ? 'Bir geldi, eyvah.'
        : ''
      : '';

  return (
    <Sayfa baslik="Şans" alt="Zarı at, parayı havaya fırlat. Tartışma çıkarsa karar bunda.">
      {/* ZAR */}
      <View style={ortak.kart}>
        <Text style={ortak.etiket}>ZAR</Text>

        <View style={st.zarSecim}>
          {ZARLAR.map((z) => (
            <Btn
              key={z}
              kucuk
              etiket={`d${z}`}
              tur={kenar === z ? 'dolu' : 'cerceve'}
              devre={atiyor}
              onPress={() => {
                setKenar(z);
                setGoster(null);
              }}
              stil={{ minWidth: 56 }}
            />
          ))}
        </View>

        <View style={st.sahne}>
          <Animated.View
            style={[
              st.zar,
              { transform: [{ translateY: zarY }, { scale: zarOlcek }, { rotate: zarRotate }] },
            ]}
          >
            <Text style={st.zarSayi}>{goster === null ? '?' : goster}</Text>
          </Animated.View>
        </View>
        <Text style={st.zarEtiket}>d{kenar}{notu ? `  -  ${notu}` : ''}</Text>

        <Btn etiket={atiyor ? 'Atılıyor...' : `d${kenar} at`} onPress={zarAt} devre={atiyor} stil={{ marginTop: 14 }} />

        <Text style={[ortak.etiket, { marginTop: 20 }]}>SON 5 ATIŞ</Text>
        {gecmis.length === 0 ? (
          <Text style={st.bos}>Henüz atış yok.</Text>
        ) : (
          <View style={st.gecmis}>
            {gecmis.map((g) => (
              <View key={g.id} style={st.chip}>
                <Text style={st.chipEtiket}>d{g.tip}</Text>
                <Text style={st.chipDeger}>{g.deger}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* YAZI TURA */}
      <View style={ortak.kart}>
        <Text style={ortak.etiket}>YAZI TURA</Text>

        <View style={st.paraSahne}>
          <Animated.View
            style={[
              st.para,
              {
                transform: [
                  { perspective: 900 },
                  { translateY: paraY },
                  { scale: paraOlcek },
                  { rotateX: paraRotate },
                ],
              },
            ]}
          >
            <View style={[st.yuz, st.yuzYazi]}>
              <View style={st.halka} />
              <Text style={st.yuzYazisi}>YAZI</Text>
            </View>
            <View style={[st.yuz, st.yuzTura, { transform: [{ rotateX: '180deg' }] }]}>
              <View style={st.halka} />
              <Text style={st.yuzYazisi}>TURA</Text>
            </View>
          </Animated.View>
        </View>

        <Text style={st.paraSonuc}>
          {paraAtiyor ? 'Havada...' : paraSonuc === 'yazi' ? 'Yazı geldi.' : paraSonuc === 'tura' ? 'Tura geldi.' : ' '}
        </Text>

        <Btn
          etiket={paraAtiyor ? 'Havada...' : 'Parayı at'}
          tur="kagit"
          onPress={paraAt}
          devre={paraAtiyor}
          stil={{ marginTop: 10 }}
        />
        <Text style={st.sayim}>
          Yazı {sayim.yazi}  -  Tura {sayim.tura}
        </Text>
      </View>
    </Sayfa>
  );
}

const st = StyleSheet.create({
  zarSecim: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sahne: { height: 190, alignItems: 'center', justifyContent: 'center' },
  zar: {
    width: 132,
    height: 132,
    borderRadius: 24,
    backgroundColor: renk.kagit,
    borderWidth: 2,
    borderColor: '#D6D0C4',
    borderBottomWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zarSayi: { color: renk.zemin, fontFamily: serif, fontSize: 60, fontWeight: '700' },
  zarEtiket: { color: renk.soluk, fontSize: 14, textAlign: 'center', minHeight: 20 },
  bos: { color: renk.soluk, fontSize: 14 },
  gecmis: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: renk.zemin,
    borderWidth: 1,
    borderColor: renk.cizgi,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipEtiket: { color: renk.soluk, fontSize: 13, marginRight: 8 },
  chipDeger: { color: renk.kagit, fontSize: 18, fontWeight: '700' },

  paraSahne: { height: 230, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 20 },
  para: { width: 140, height: 140 },
  yuz: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
    backfaceVisibility: 'hidden',
  },
  yuzYazi: { backgroundColor: '#A16207', borderColor: '#78510A' },
  yuzTura: { backgroundColor: '#57534E', borderColor: '#3A3633' },
  halka: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    bottom: 10,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: 'rgba(245,242,235,0.35)',
  },
  yuzYazisi: { color: renk.kagit, fontFamily: serif, fontSize: 28, fontWeight: '700', letterSpacing: 3 },
  paraSonuc: {
    color: renk.kagit,
    fontFamily: serif,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    minHeight: 28,
  },
  sayim: { color: renk.soluk, fontSize: 14, textAlign: 'center', marginTop: 12 },
});
