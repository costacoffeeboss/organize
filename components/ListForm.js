// =====================================================================
//  ListForm — name + emoji for a custom list. Used by the lists menu
//  (new list) and by a list's own Edit pop-up.
//
//  Props:
//    initial     — { name, emoji } when editing
//    submitLabel — button text
//    onSubmit    — ({ name, emoji })
// =====================================================================

import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useThemedStyles } from '../theme';

const EMOJIS = [
  '📝', '🛒', '🎁', '🎬', '📚', '🎵',
  '🍽️', '✈️', '🏠', '🔧', '💡', '💼',
  '💪', '💊', '👕', '🐾', '🌱', '⭐',
];

export default function ListForm({ initial, submitLabel, onSubmit }) {
  const { COLORS, styles } = useThemedStyles(makeStyles);
  const [name, setName] = useState(initial ? initial.name : '');
  const [emoji, setEmoji] = useState(initial ? initial.emoji : EMOJIS[0]);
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
        style={[styles.btn, !ready && { opacity: 0.4 }]}
        onPress={submit}
        disabled={!ready}
      >
        <Text style={styles.btnText}>{submitLabel}</Text>
      </TouchableOpacity>
    </View>
  );
}

const makeStyles = (COLORS) => StyleSheet.create({
  input: {
    backgroundColor: COLORS.panelDeep, borderWidth: 1, borderColor: COLORS.line,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
    color: COLORS.ink, fontSize: 16, marginBottom: 14,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 14 },
  cell: {
    width: '16.66%', height: 44, borderRadius: 12,
    borderWidth: 1.5, borderColor: 'transparent',
    alignItems: 'center', justifyContent: 'center',
  },
  cellOn: { backgroundColor: COLORS.crema, borderColor: COLORS.espresso },
  emoji: { fontSize: 22 },
  btn: {
    backgroundColor: COLORS.espresso, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
  },
  btnText: { color: COLORS.bg, fontSize: 16, fontWeight: '700' },
});
