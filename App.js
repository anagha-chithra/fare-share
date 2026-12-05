import React, { useRef, useState } from 'react';
import {
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import Ticket from 'lucide-react-native/icons/ticket';
import Route from 'lucide-react-native/icons/route';
import Plus from 'lucide-react-native/icons/plus';
import X from 'lucide-react-native/icons/x';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import ReceiptText from 'lucide-react-native/icons/receipt-text';
import Pencil from 'lucide-react-native/icons/pencil';
import Users from 'lucide-react-native/icons/users-round';
import Split from 'lucide-react-native/icons/split';
import Info from 'lucide-react-native/icons/info';
import Shuffle from 'lucide-react-native/icons/shuffle';
import Check from 'lucide-react-native/icons/check';
import { formatMoney, parsePaid, splitFare } from './settlement';
import { s, palette } from './styles';

const blank = (id) => ({ id, name: '', paid: '' });
const fontFiles = {
  Body: require('@expo-google-fonts/dm-sans/400Regular/DMSans_400Regular.ttf'),
  Strong: require('@expo-google-fonts/dm-sans/700Bold/DMSans_700Bold.ttf'),
  Display: require('@expo-google-fonts/dm-serif-text/400Regular/DMSerifText_400Regular.ttf'),
};

function Action({ label, icon: Icon, onPress, kind = 'link', accessibilityLabel }) {
  const primary = kind === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
      onPress={onPress}
      style={({ pressed }) => [s.action, s[kind], pressed && s.pressed]}
    >
      {Icon && !primary && <Icon size={17} color={palette.green} />}
      <Text style={[s.actionText, primary && s.lightText]}>{label}</Text>
      {primary && <Icon size={19} color="white" />}
    </Pressable>
  );
}

function Input({ label, value, placeholder, currency, onChangeText }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[s.inputBox, focused && s.focused]}>
      {currency && <Text style={s.currencyPrefix}>₹</Text>}
      <TextInput
        accessibilityLabel={label}
        value={value}
        placeholder={placeholder}
        placeholderTextColor={palette.placeholder}
        inputMode={currency ? 'decimal' : 'text'}
        maxLength={currency ? undefined : 40}
        style={s.input}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
}

function TravellerRow({ person, position, removable, edit, remove, compact }) {
  return (
    <View style={s.traveller}>
      <View style={[s.avatar, { backgroundColor: palette.avatars[position % palette.avatars.length] }]}>
        <Text style={s.avatarText}>
          {person.name.trim().slice(0, 1).toUpperCase() || String(position + 1).padStart(2, '0')}
        </Text>
      </View>
      <View style={s.nameField}>
        <Input
          label={'Traveller ' + (position + 1) + ' name'}
          placeholder={'Traveller ' + (position + 1)}
          value={person.name}
          onChangeText={(v) => edit(person.id, 'name', v)}
        />
      </View>
      <View style={[s.paidField, compact && s.paidCompact]}>
        <Input
          currency
          label={'Amount paid by traveller ' + (position + 1)}
          placeholder="0.00"
          value={person.paid}
          onChangeText={(v) => edit(person.id, 'paid', v)}
        />
      </View>
      {removable && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={'Remove traveller ' + (position + 1)}
          hitSlop={3}
          onPress={() => remove(person.id)}
          style={({ pressed }) => [s.remove, pressed && s.pressed]}
        >
          <X size={17} color={palette.muted} />
        </Pressable>
      )}
    </View>
  );
}

function Summary({ travellers, result, onAction, error }) {
  let total = result?.total;
  if (!result) {
    try {
      total = travellers.reduce((sum, p) => sum + parsePaid(p.paid), 0);
    } catch {
      total = null;
    }
  }
  const count = travellers.length;
  const lower = Math.floor(total / count);
  const upper = Math.ceil(total / count);
  const range = total !== null && lower !== upper;
  const share =
    total === null ? '—' : range ? formatMoney(lower) + ' – ' + formatMoney(upper) : formatMoney(lower);
  return (
    <View style={s.ticket}>
      <View style={s.ticketHeader}>
        <Ticket size={19} color={palette.green} />
        <Text style={s.ticketLabel}>Trip summary</Text>
      </View>
      <View style={s.ticketBody}>
        <Text style={s.muted}>Total paid</Text>
        <Text style={s.total} selectable>
          {total === null ? '—' : formatMoney(total)}
        </Text>
      </View>
      <View style={s.tear}>
        <View style={[s.notch, s.leftNotch]} />
        <View style={s.dashes} />
        <View style={[s.notch, s.rightNotch]} />
      </View>
      <View style={s.ticketBottom}>
        <View style={s.fact}>
          <Users size={17} color={palette.muted} />
          <Text style={s.factLabel}>Travellers</Text>
          <Text style={s.factValue}>{count}</Text>
        </View>
        <View style={s.fact}>
          <Split size={17} color={palette.muted} />
          <Text style={s.factLabel}>Per person</Text>
          <Text style={s.factValue}>{share}</Text>
        </View>
        {range && <Text style={s.note}>The extra paise go to travellers in entry order.</Text>}
        {error ? (
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={s.error}>
            {error}
          </Text>
        ) : null}
        <Action
          kind="primary"
          label={result ? 'Edit payments' : 'Calculate split'}
          icon={result ? Pencil : ArrowRight}
          onPress={onAction}
        />
      </View>
    </View>
  );
}

function Result({ result }) {
  return (
    <View style={s.panel}>
      <View style={s.panelHeading}>
        <Split size={22} color={palette.green} />
        <Text accessibilityRole="header" style={s.heading}>
          Who pays whom
        </Text>
      </View>
      {result.transfers.length === 0 && (
        <View style={s.settled}>
          <Check size={18} color={palette.green} />
          <Text style={s.copy}>Everyone has paid their share.</Text>
        </View>
      )}
      {result.transfers.map((t) => (
        <View key={JSON.stringify([t.from, t.to])} style={s.transfer}>
          <Text style={s.transferNames}>
            {t.from} pays {t.to}
          </Text>
          <Text style={s.transferAmount}>{formatMoney(t.amount)}</Text>
        </View>
      ))}
      <Text accessibilityRole="header" style={s.subheading}>
        Each traveller’s share
      </Text>
      {result.people.map((p, i) => (
        <View key={p.name} style={s.personResult}>
          <View style={[s.avatar, { backgroundColor: palette.avatars[i % palette.avatars.length] }]}>
            <Text style={s.avatarText}>{p.name.slice(0, 1).toUpperCase()}</Text>
          </View>
          <View style={s.flex}>
            <Text style={s.factValue}>{p.name}</Text>
            <Text style={s.note}>Paid {formatMoney(p.paid)}</Text>
          </View>
          <Text style={s.factValue}>{formatMoney(p.share)}</Text>
        </View>
      ))}
    </View>
  );
}

function FareShare() {
  const { width } = useWindowDimensions();
  const desktop = width >= 840;
  const compact = width < 560;
  const [travellers, setTravellers] = useState(() => [blank(1), blank(2)]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const nextId = useRef(3);
  const scroll = useRef(null);
  function edit(id, field, value) {
    setTravellers((rows) => rows.map((p) => (p.id === id ? { ...p, [field]: value } : p)));
    setError('');
  }
  function remove(id) {
    setTravellers((rows) => rows.filter((p) => p.id !== id));
    setError('');
  }
  function add() {
    const p = blank(nextId.current++);
    setTravellers((rows) => [...rows, p]);
    setError('');
  }
  function example() {
    setTravellers([
      { id: 1, name: 'Asha', paid: '120' },
      { id: 2, name: 'Dev', paid: '60' },
      { id: 3, name: 'Jo', paid: '' },
    ]);
    nextId.current = 4;
    setError('');
  }
  function submit() {
    try {
      const updated = result ? null : splitFare(travellers);
      Keyboard.dismiss();
      setResult(updated);
      setError('');
      scroll.current?.scrollTo({ y: 0, animated: false });
    } catch (e) {
      setError(e.message);
    }
  }
  const removable = travellers.length > 2;
  const isBlank = travellers.length === 2 && travellers.every((p) => !p.name && !p.paid);
  const artwork = (
    <View style={[s.art, compact && s.artCompact]}>
      <Image
        accessible={false}
        resizeMode="cover"
        source={require('./assets/ghats-road-trip.jpg')}
        style={s.imageFill}
      />
    </View>
  );
  return (
    <SafeAreaView style={s.screen}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={s.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView ref={scroll} keyboardShouldPersistTaps="handled">
          <View style={s.nav}>
            <View style={[s.navInner, compact && s.smallGutter]}>
              <View style={s.wordmark}>
                <View style={s.brandMark}>
                  <Route color="#F5CC72" size={23} strokeWidth={2.5} />
                </View>
                <Text style={s.brand}>Fare Share</Text>
              </View>
              <View style={s.currency}>
                <Text style={s.currencyText}>₹ INR</Text>
              </View>
            </View>
          </View>
          <View style={[s.main, compact && s.smallGutter]}>
            <View style={[s.hero, compact && s.heroCompact]}>
              {compact && artwork}
              <View style={compact ? s.heroIntroCompact : s.heroIntro}>
                <Text accessibilityRole="header" style={[s.title, compact && s.titleCompact]}>
                  {result ? 'Trip settlement' : 'Split a trip'}
                  <Text style={s.gold}>.</Text>
                </Text>
                <Text style={s.heroCopy}>
                  {result
                    ? `${result.people.length} travellers · ${result.transfers.length} ${result.transfers.length === 1 ? 'transfer' : 'transfers'} to settle up.`
                    : 'Add your travel crew and what each person paid. We’ll work out who owes whom.'}
                </Text>
              </View>
              {!compact && artwork}
            </View>
            <View style={[s.layout, desktop && s.columns]}>
              <View style={desktop && s.ledgerColumn}>
                {result ? (
                  <Result result={result} />
                ) : (
                  <View style={[s.panel, compact && s.panelCompact]}>
                    <View style={s.panelHeading}>
                      <ReceiptText size={22} color={palette.green} />
                      <Text accessibilityRole="header" style={s.heading}>
                        Trip payments
                      </Text>
                    </View>
                    <View style={s.table}>
                      <View style={s.tableHead}>
                        <View style={s.avatarSpace} />
                        <Text style={[s.columnLabel, s.nameField]}>Traveller</Text>
                        <Text style={[s.columnLabel, s.paidField, compact && s.paidCompact]}>
                          Paid (₹)
                        </Text>
                        {removable && <View style={s.removeSpace} />}
                      </View>
                      {travellers.map((p, i) => (
                        <TravellerRow
                          key={p.id}
                          person={p}
                          position={i}
                          removable={removable}
                          compact={compact}
                          edit={edit}
                          remove={remove}
                        />
                      ))}
                    </View>
                    <View style={s.formActions}>
                      <Action label="Add traveller" kind="outline" icon={Plus} onPress={add} />
                      {isBlank && <Action label="Try an example" icon={Shuffle} onPress={example} />}
                    </View>
                    <View style={s.hint}>
                      <Info size={16} color={palette.muted} />
                      <Text style={s.hintText}>Leave the amount blank for anyone who paid nothing.</Text>
                    </View>
                  </View>
                )}
              </View>
              <View style={desktop && s.summaryColumn}>
                <Summary travellers={travellers} result={result} error={error} onAction={submit} />
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export default function App() {
  const [loaded, error] = useFonts(fontFiles);
  if (!loaded && !error) return <View style={s.screen} />;
  return (
    <SafeAreaProvider>
      <FareShare />
    </SafeAreaProvider>
  );
}
