// =====================================================================
//  EmojiPicker — a full page of every emoji, grouped and searchable.
//  Opens over whatever is showing; picking one closes it.
//
//  Props:
//    visible, onClose
//    selected — the emoji chosen now (highlighted)
//    onPick(emoji)
// =====================================================================

import React, { useState, useMemo } from 'react';
import {
  Modal, View, Text, TextInput, TouchableOpacity, SectionList, StyleSheet,
} from 'react-native';
import { useThemedStyles, SERIF } from '../theme';
import { EMOJI_GROUPS } from '../utils/emojis';
import FullPage from './FullPage';

const PER_ROW = 7;

// SectionList has no grid mode, so each group is cut into rows.
function toRows(emojis) {
  const rows = [];
  for (let i = 0; i < emojis.length; i += PER_ROW) rows.push(emojis.slice(i, i + PER_ROW));
  return rows;
}

// Every typed word must start some search word ("shop" → 🛒 🛍️);
// pasting or typing an emoji itself finds it too.
function search(query) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return EMOJI_GROUPS;
  return EMOJI_GROUPS
    .map((g) => ({
      ...g,
      emojis: g.emojis.filter((e) => (
        e.emoji === words[0] || words.every((w) => ` ${e.words}`.includes(` ${w}`))
      )),
    }))
    .filter((g) => g.emojis.length);
}

export default function EmojiPicker({ visible, onClose, selected, onPick }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {/* mounted per opening, so the search always starts empty */}
      {visible && <PickerPage onClose={onClose} selected={selected} onPick={onPick} />}
    </Modal>
  );
}

function PickerPage({ onClose, selected, onPick }) {
  const { COLORS, styles } = useThemedStyles(makeStyles);
  const [query, setQuery] = useState('');
  const sections = useMemo(
    () => search(query).map((g) => ({ title: g.title, data: toRows(g.emojis) })),
    [query]
  );

  return (
    <FullPage style={{ paddingHorizontal: 20 }}>
      <View style={styles.head}>
        <Text style={styles.title}>Pick an emoji</Text>
        <TouchableOpacity
          onPress={onClose}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="Close emoji picker"
        >
          <Text style={styles.close}>✕</Text>
        </TouchableOpacity>
      </View>
      <TextInput
        style={styles.search}
        placeholder="Search — try “food” or “car”"
        placeholderTextColor={COLORS.muted2}
        value={query}
        onChangeText={setQuery}
        autoCorrect={false}
        autoCapitalize="none"
        clearButtonMode="while-editing"
        returnKeyType="search"
      />
      <SectionList
        sections={sections}
        keyExtractor={(row) => row[0].emoji}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        initialNumToRender={14}
        renderSectionHeader={({ section }) => <Text style={styles.group}>{section.title}</Text>}
        renderItem={({ item: row }) => (
          <View style={styles.row}>
            {row.map(({ emoji }) => (
              <TouchableOpacity
                key={emoji}
                style={[styles.cell, emoji === selected && styles.cellOn]}
                onPress={() => onPick(emoji)}
              >
                <Text style={styles.emoji}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No emoji found. Try another word.</Text>}
      />
    </FullPage>
  );
}

const makeStyles = (COLORS) => StyleSheet.create({
  head: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginTop: 12, marginBottom: 14,
  },
  title: { color: COLORS.ink, fontSize: 26, fontWeight: '600', fontFamily: SERIF },
  close: { color: COLORS.muted, fontSize: 19, fontWeight: '600', padding: 2 },
  search: {
    backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.lineStrong,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
    color: COLORS.ink, fontSize: 16, marginBottom: 6,
  },
  group: {
    color: COLORS.muted, fontSize: 12, fontWeight: '700',
    letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 14, marginBottom: 6,
  },
  row: { flexDirection: 'row' },
  cell: {
    width: `${100 / PER_ROW}%`, height: 48, borderRadius: 12,
    borderWidth: 1.5, borderColor: 'transparent',
    alignItems: 'center', justifyContent: 'center',
  },
  cellOn: { backgroundColor: COLORS.crema, borderColor: COLORS.espresso },
  emoji: { fontSize: 28 },
  empty: { color: COLORS.muted, fontSize: 15, textAlign: 'center', marginTop: 40 },
});
