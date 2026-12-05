import React, { useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { formatMoney, splitFare } from './settlement';

const green = '#15523E';
const ink = '#162F26';
const blank = id => ({id, name: '', paid: ''});

function Button({label, onPress, primary = false, accessibilityLabel}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel || label} onPress={onPress}
      style={({pressed}) => [styles.button, primary && styles.primary, pressed && styles.pressed]}>
      <Text style={[styles.buttonText, primary && styles.white]}>{label}</Text>
    </Pressable>
  );
}

function FareShare() {
  const [travellers, setTravellers] = useState(() => [blank(1), blank(2)]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const nextId = useRef(3);
  const scroll = useRef(null);
  function edit(id, field, value) {
    setTravellers(previous => previous.map(person => person.id === id ? {...person, [field]: value} : person));
    setError('');
  }
  function calculate() {
    try {
      const split = splitFare(travellers);
      Keyboard.dismiss();
      setResult(split);
      setError('');
      scroll.current?.scrollTo({y: 0, animated: false});
    } catch (failure) {
      setError(failure.message);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scroll} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text style={styles.brand}>Fare Share</Text>
          <Text style={styles.intro}>Split a trip equally, including fares paid by different people.</Text>
          {result ? (
            <>
              <View style={styles.total}>
                <Text style={styles.totalLabel}>Total paid · {result.people.length} travellers</Text>
                <Text style={styles.amount}>{formatMoney(result.total)}</Text>
              </View>
              <Text accessibilityRole="header" style={styles.heading}>Who pays whom</Text>
              {result.transfers.length === 0 && <Text style={styles.copy}>Everyone has paid their share.</Text>}
              {result.transfers.map(t => (
                <View key={JSON.stringify([t.from, t.to])} style={styles.line}>
                  <Text style={styles.lineName}>{t.from} pays {t.to}</Text>
                  <Text style={styles.money}>{formatMoney(t.amount)}</Text>
                </View>
              ))}
              <Text accessibilityRole="header" style={styles.heading}>Each traveller’s share</Text>
              {result.people.map(p => (
                <View key={p.name} style={styles.line}>
                  <View style={styles.fill}><Text style={styles.lineName}>{p.name}</Text><Text style={styles.copy}>Paid {formatMoney(p.paid)}</Text></View>
                  <Text style={styles.money}>{formatMoney(p.share)}</Text>
                </View>
              ))}
              <Button label="Edit payments" primary onPress={() => setResult(null)} />
            </>
          ) : (
            <>
              <Text accessibilityRole="header" style={styles.heading}>Trip payments</Text>
              {travellers.map((p, i) => (
                <View key={p.id} style={styles.card}>
                  <View style={styles.row}>
                    <Text style={styles.label}>Traveller {i + 1}</Text>
                    {travellers.length > 2 && <Button label="Remove" accessibilityLabel={'Remove traveller ' + (i + 1)}
                      onPress={() => {setTravellers(prev => prev.filter(row => row.id !== p.id)); setError('');}} />}
                  </View>
                  <TextInput style={styles.input} placeholder="Name" placeholderTextColor="#68786F" maxLength={40}
                    accessibilityLabel={'Traveller ' + (i + 1) + ' name'} value={p.name} onChangeText={v => edit(p.id, 'name', v)} />
                  <Text style={styles.caption}>Amount paid (₹)</Text>
                  <TextInput style={styles.input} placeholder="0.00" placeholderTextColor="#68786F" keyboardType="decimal-pad"
                    accessibilityLabel={'Amount paid by traveller ' + (i + 1)} value={p.paid} onChangeText={v => edit(p.id, 'paid', v)} />
                </View>
              ))}
              <Button label="+ Add traveller" onPress={() => {const person = blank(nextId.current++); setTravellers(prev => [...prev, person]);}} />
              {error !== '' && <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
              <Button label="Calculate split" primary onPress={calculate} />
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  return <SafeAreaProvider><FareShare /></SafeAreaProvider>;
}

const styles = StyleSheet.create({
  screen: {flex: 1, backgroundColor: '#F7F8F2'},
  fill: {flex: 1},
  content: {width: '100%', maxWidth: 620, alignSelf: 'center', padding: 22, paddingBottom: 42, gap: 10},
  brand: {fontSize: 36, fontWeight: '800', color: ink, letterSpacing: -1.2},
  intro: {fontSize: 16, lineHeight: 23, color: '#466055'},
  heading: {fontSize: 21, fontWeight: '700', color: ink, marginTop: 12},
  row: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  card: {backgroundColor: '#FFFFFF', borderRadius: 16, borderWidth: 1, borderColor: '#CBD8CE', padding: 15, gap: 7},
  label: {fontWeight: '700', color: ink, fontSize: 17},
  caption: {fontSize: 14, color: '#486455', marginTop: 6},
  input: {borderColor: '#96AA9E', borderWidth: 1, borderRadius: 8, paddingHorizontal: 12, minHeight: 46, color: ink, fontSize: 17},
  button: {minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12},
  buttonText: {fontSize: 16, fontWeight: '700', color: green},
  primary: {backgroundColor: green, borderRadius: 12, minHeight: 50},
  pressed: {opacity: 0.72},
  white: {color: 'white'},
  error: {color: '#902F27', fontSize: 15},
  total: {backgroundColor: green, borderRadius: 16, padding: 20, marginTop: 10},
  totalLabel: {fontSize: 15, color: '#E1EFE3'},
  amount: {fontSize: 34, color: '#FFFFFF', fontWeight: '700', marginTop: 5},
  line: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderBottomWidth: 1, borderColor: '#CED9CF', paddingVertical: 10},
  lineName: {flexShrink: 1, fontSize: 16, color: ink, fontWeight: '600'},
  copy: {fontSize: 15, color: '#466055'},
  money: {fontSize: 16, fontVariant: ['tabular-nums'], color: green, fontWeight: '700'},
});
