// =====================================================================
//  ListsDrawer — the menu that slides in from the left of the To-dos
//  tab: the to-dos themselves, then every custom list, then "New list".
//
//  The new-list form swaps in inside the drawer rather than opening a
//  second pop-up (iOS can't open one modal while another is closing).
//
//  Props:
//    visible, onClose
//    lists, activeId — activeId null = the to-dos are showing
//    todoCount       — open to-dos, for the pill
//    onSelect(id)    — null for the to-dos
//    onCreate({ name, emoji })
// =====================================================================

import React, { useState, useRef, useEffect } from 'react';
import {
  Modal, View, Text, TouchableOpacity, Pressable, ScrollView, Animated,
  Easing, StyleSheet, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useThemedStyles, SERIF } from '../theme';
import ListForm from './ListForm';

export default function ListsDrawer({
  visible, onClose, lists, activeId, todoCount, onSelect, onCreate,
}) {
  const { styles } = useThemedStyles(makeStyles);
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();
  const width = Math.min(320, screenWidth * 0.82);

  const [mounted, setMounted] = useState(false); // stays up while sliding out
  const [creating, setCreating] = useState(false);
  const slide = useRef(new Animated.Value(0)).current; // 0 shut → 1 open

  useEffect(() => {
    if (visible) { setMounted(true); setCreating(false); }
    const anim = Animated.timing(slide, {
      toValue: visible ? 1 : 0,
      duration: visible ? 260 : 200,
      easing: visible ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver: true,
    });
    anim.start(({ finished }) => { if (finished && !visible) setMounted(false); });
    return () => anim.stop();
  }, [visible, slide]);

  function pick(id) { onSelect(id); onClose(); }

  return (
    <Modal visible={mounted} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.dim, { opacity: slide }]}>
        <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close lists" />
      </Animated.View>

      <Animated.View style={[styles.panel, {
        width,
        paddingTop: insets.top + 16,
        transform: [{
          translateX: slide.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] }),
        }],
      }]}>
        <View style={styles.head}>
          <Text style={styles.title}>{creating ? 'New list' : 'Lists'}</Text>
          {creating && (
            <TouchableOpacity
              onPress={() => setCreating(false)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={styles.back}>Back</Text>
            </TouchableOpacity>
          )}
        </View>

        <ScrollView
          keyboardShouldPersistTaps="handled"
          automaticallyAdjustKeyboardInsets
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        >
          {creating ? (
            <ListForm
              submitLabel="Create list"
              onSubmit={(fields) => { onCreate(fields); onClose(); }}
            />
          ) : (
            <>
              <DrawerRow
                emoji="✅" name="My to-dos" count={todoCount}
                active={activeId === null} onPress={() => pick(null)}
              />
              <View style={styles.rule} />
              {lists.map((l) => (
                <DrawerRow
                  key={l.id} emoji={l.emoji} name={l.name}
                  count={l.items.filter((i) => !i.done).length}
                  active={activeId === l.id} onPress={() => pick(l.id)}
                />
              ))}
              {lists.length === 0 && (
                <Text style={styles.empty}>
                  Make a list for anything — things to buy, films to watch, gift ideas.
                </Text>
              )}
              <TouchableOpacity style={styles.newBtn} onPress={() => setCreating(true)}>
                <Text style={styles.newText}>＋  New list</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </Animated.View>
    </Modal>
  );
}

function DrawerRow({ emoji, name, count, active, onPress }) {
  const { styles } = useThemedStyles(makeStyles);
  return (
    <TouchableOpacity
      style={[styles.row, active && styles.rowOn]}
      onPress={onPress}
      accessibilityState={{ selected: active }}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[styles.name, active && { fontWeight: '700' }]} numberOfLines={1}>{name}</Text>
      {count > 0 && <Text style={styles.count}>{count}</Text>}
    </TouchableOpacity>
  );
}

const makeStyles = (COLORS) => StyleSheet.create({
  dim: { backgroundColor: COLORS.mode === 'work' ? 'rgba(0,0,0,0.6)' : 'rgba(42,33,24,0.45)' },
  panel: {
    position: 'absolute', left: 0, top: 0, bottom: 0,
    backgroundColor: COLORS.panel, paddingHorizontal: 16,
    borderTopRightRadius: 22, borderBottomRightRadius: 22,
    borderRightWidth: 1, borderColor: COLORS.line,
  },
  head: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 14, paddingHorizontal: 6,
  },
  title: { color: COLORS.ink, fontSize: 26, fontWeight: '600', fontFamily: SERIF },
  back: { color: COLORS.espresso, fontSize: 15, fontWeight: '700' },

  row: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 13, paddingVertical: 13, paddingHorizontal: 12, marginBottom: 3,
  },
  rowOn: { backgroundColor: COLORS.crema },
  emoji: { fontSize: 19, width: 32 },
  name: { color: COLORS.ink, fontSize: 16, flex: 1 },
  count: { color: COLORS.muted, fontSize: 14, fontWeight: '700', marginLeft: 10 },
  rule: { height: 1, backgroundColor: COLORS.line, marginVertical: 9, marginHorizontal: 6 },
  empty: {
    color: COLORS.muted, fontSize: 14, lineHeight: 20,
    paddingHorizontal: 12, paddingVertical: 8,
  },
  newBtn: { paddingVertical: 14, paddingHorizontal: 12 },
  newText: { color: COLORS.espresso, fontSize: 16, fontWeight: '700' },
});
