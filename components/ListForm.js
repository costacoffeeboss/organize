// =====================================================================
//  ListForm — name + emoji for a custom list: a quick grid of common
//  ones, or any emoji at all through EmojiPicker. Used by the lists menu
//  (new list) and by a list's own Edit pop-up.
//
//  Props:
//    initial     — { name, emoji } when editing
//    submitLabel — button text
//    onSubmit    — ({ name, emoji })
// =====================================================================

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, Keyboard, StyleSheet } from 'react-native';
import { useThemedStyles } from '../theme';
import EmojiPicker from './EmojiPicker';

const EMOJIS = [
  '📝', '🛒', '🎁', '🎬', '📚', '🎵',
  '🍽️', '✈️', '🏠', '🔧', '💡', '💼',
  '💪', '💊', '👕', '🐾', '🌱', '⭐',
];

export default function ListForm({ initial, submitLabel, onSubmit }) {
  const { COLORS, styles } = useThemedStyles(makeStyles);
  const [name, setName] = useState(initial ? initial.name : '');
  const [emoji, setEmoji] = useState(initial ? initial.emoji : EMOJIS[0]);
  const [picking, setPicking] = useState(false);
  const custom = !EMOJIS.includes(emoji);
  const ready = !!name.trim();

  function submit() {
    if (ready) onSubmit({ name: name.trim(), emoji });
  }

  return (
    <View>
      <TextInput
        style={styles.input}
        placeholder="e.g. Things to Buy"
        placeholderTextColor={COLORS.muted2}
        value={name}
        onChangeText={setName}
        onSubmitEditing={submit}
        maxLength={40}
        autoFocus={!initial}
        returnKeyType="done"
      />
      <View style={styles.grid}>
        {EMOJIS.map((e) => (
          <TouchableOpacity
            key={e}
            style={[styles.cell, emoji === e && styles.cellOn]}
            onPress={() => setEmoji(e)}
            accessibilityState={{ selected: emoji === e }}
          >
            <Text style={styles.emoji}>{e}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity
        style={[styles.more, custom && styles.cellOn]}
        onPress={() => { Keyboard.dismiss(); setPicking(true); }}
      >
        <Text style={styles.moreText}>{custom ? `${emoji}  Your pick` : 'More emojis'}</Text>
        <Text style={styles.moreText}>{custom ? 'Change ›' : '›'}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, !ready && { opacity: 0.4 }]}
        onPress={submit}
        disabled={!ready}
      >
        <Text style={styles.btnText}>{submitLabel}</Text>
      </TouchableOpacity>

      <EmojiPicker
        visible={picking}
        onClose={() => setPicking(false)}
        selected={emoji}
        onPick={(e) => { setEmoji(e); setPicking(false); }}
      />
    </View>
  );
}

const makeStyles = (COLORS) => StyleSheet.create({
  input: {
    backgroundColor: COLORS.panelDeep, borderWidth: 1, borderColor: COLORS.line,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
    color: COLORS.ink, fontSize: 16, marginBottom: 14,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  cell: {
    width: '16.66%', height: 44, borderRadius: 12,
    borderWidth: 1.5, borderColor: 'transparent',
    alignItems: 'center', justifyContent: 'center',
  },
  cellOn: { backgroundColor: COLORS.crema, borderColor: COLORS.espresso },
  emoji: { fontSize: 22 },
  more: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.panelDeep, borderWidth: 1.5, borderColor: COLORS.line,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12, marginBottom: 14,
  },
  moreText: { color: COLORS.espresso, fontSize: 15, fontWeight: '600' },
  btn: {
    backgroundColor: COLORS.espresso, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
  },
  btnText: { color: COLORS.bg, fontSize: 16, fontWeight: '700' },
});
