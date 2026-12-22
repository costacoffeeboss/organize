// =====================================================================
//  ListPage — one custom list ("Things to Buy"), shown in place of the
//  to-dos. Tap an item to tick it, hold to edit or delete it. Ticked
//  items drop into a fold-away section and stay until cleared, so they
//  can be un-ticked next time round.
//
//  Props:
//    list      — { id, name, emoji, items: [{ id, title, done }] }
//    actions   — the listActions bundle from App.js
//    onMenu    — opens the lists menu
//    onDeleted — called once this list has been deleted
// =====================================================================

import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, Alert,
  KeyboardAvoidingView, Platform, StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useThemedStyles } from '../theme';
import ScreenHeader from './ScreenHeader';
import TodoRow from './TodoRow';
import ModalShell from './ModalShell';
import ListForm from './ListForm';

export default function ListPage({ list, actions, onMenu, onDeleted }) {
  const { COLORS, styles } = useThemedStyles(makeStyles);
  const [draft, setDraft] = useState('');
  const [tickedOpen, setTickedOpen] = useState(false);
  const [editingList, setEditingList] = useState(false);
  const [editItem, setEditItem] = useState(null); // { id, title } being edited
  // A just-ticked item lingers a beat so its checkmark is seen.
  const [lingering, setLingering] = useState({});
  const scroller = useRef(null);
  const justAdded = useRef(false);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const open = list.items.filter((i) => !i.done || lingering[i.id]);
  const ticked = list.items.filter((i) => i.done && !lingering[i.id]);
  const left = list.items.filter((i) => !i.done).length;

  function add() {
    const title = draft.trim();
    if (!title) return;
    justAdded.current = true;
    actions.addItem(list.id, title);
    setDraft('');
  }

  function toggle(item) {
    actions.toggleItem(list.id, item.id);
    if (item.done) return;
    setLingering((p) => ({ ...p, [item.id]: true }));
    timers.current.push(setTimeout(() => {
      setLingering((p) => {
        const next = { ...p };
        delete next[item.id];
        return next;
      });
    }, 900));
  }

  function saveItem() {
    const title = editItem.title.trim();
    if (!title) return;
    actions.renameItem(list.id, editItem.id, title);
    setEditItem(null);
  }

  function confirmClear() {
    Alert.alert('Clear ticked items?', 'They’ll be removed from this list for good.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear', style: 'destructive', onPress: () => actions.clearTicked(list.id) },
    ]);
  }

  function confirmDeleteList() {
    Alert.alert(`Delete “${list.name}”?`, 'The list and everything in it will be gone for good.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: () => { setEditingList(false); actions.deleteList(list.id); onDeleted(); },
      },
    ]);
  }

  const rows = (items) => items.map((i) => (
    <TodoRow
      key={i.id}
      title={i.title}
      done={i.done}
      onToggle={() => toggle(i)}
      onLongPress={() => setEditItem({ id: i.id, title: i.title })}
    />
  ));

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScreenHeader
          title={`${list.emoji} ${list.name}`}
          subtitle={list.items.length === 0 ? 'Empty' : left === 0 ? 'All ticked off' : `${left} left`}
          onMenu={onMenu}
          right={(
            <TouchableOpacity
              style={styles.moreBtn}
              onPress={() => setEditingList(true)}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Edit list"
            >
              <Ionicons name="ellipsis-horizontal" size={22} color={COLORS.espresso} />
            </TouchableOpacity>
          )}
        />

        <ScrollView
          ref={scroller}
          style={{ flex: 1 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: 16 }}
          onContentSizeChange={() => {
            // Keep the newest item in view (unless Ticked is open below it).
            if (justAdded.current && !tickedOpen) scroller.current?.scrollToEnd({ animated: true });
            justAdded.current = false;
          }}
        >
          {list.items.length === 0 && (
            <Text style={styles.empty}>Nothing here yet. Add your first item below.</Text>
          )}
          {rows(open)}

          {ticked.length > 0 && (
            <View>
              <TouchableOpacity
                style={styles.tickedHead}
                onPress={() => setTickedOpen(!tickedOpen)}
                activeOpacity={0.75}
              >
                <Text style={styles.tickedTitle}>Ticked</Text>
                <Text style={styles.tickedCount}>{ticked.length}  {tickedOpen ? '▾' : '▸'}</Text>
              </TouchableOpacity>
              {tickedOpen && (
                <>
                  {rows(ticked)}
                  <TouchableOpacity style={styles.clearBtn} onPress={confirmClear}>
                    <Text style={styles.dangerText}>Clear ticked</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}
        </ScrollView>

        {/* Pinned above the tab bar / keyboard. Return adds and keeps the
            keyboard up, so a whole shop can be typed in one go. */}
        <View style={styles.addBar}>
          <TextInput
            style={styles.addInput}
            placeholder="Add item"
            placeholderTextColor={COLORS.muted2}
            value={draft}
            onChangeText={setDraft}
            onSubmitEditing={add}
            submitBehavior="submit"
            returnKeyType="done"
          />
          <TouchableOpacity
            style={[styles.addBtn, !draft.trim() && { opacity: 0.4 }]}
            onPress={add}
            disabled={!draft.trim()}
            accessibilityLabel="Add item"
          >
            <Ionicons name="add" size={26} color={COLORS.bg} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <ModalShell visible={editingList} onClose={() => setEditingList(false)} title="Edit list">
        <ListForm
          initial={list}
          submitLabel="Save changes"
          onSubmit={(fields) => { actions.updateList(list.id, fields); setEditingList(false); }}
        />
        <TouchableOpacity style={styles.deleteBtn} onPress={confirmDeleteList}>
          <Text style={styles.dangerText}>Delete list</Text>
        </TouchableOpacity>
      </ModalShell>

      <ModalShell visible={!!editItem} onClose={() => setEditItem(null)} title="Edit item">
        {editItem && (
          <View>
            <TextInput
              style={styles.editInput}
              value={editItem.title}
              onChangeText={(title) => setEditItem({ ...editItem, title })}
              onSubmitEditing={saveItem}
              autoFocus
              returnKeyType="done"
            />
            <TouchableOpacity
              style={[styles.primaryBtn, !editItem.title.trim() && { opacity: 0.4 }]}
              onPress={saveItem}
              disabled={!editItem.title.trim()}
            >
              <Text style={styles.primaryBtnText}>Save changes</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => { actions.deleteItem(list.id, editItem.id); setEditItem(null); }}
            >
              <Text style={styles.dangerText}>Delete item</Text>
            </TouchableOpacity>
          </View>
        )}
      </ModalShell>
    </SafeAreaView>
  );
}

const makeStyles = (COLORS) => StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg, paddingHorizontal: 20 },
  moreBtn: { padding: 6, marginLeft: 8 },
  empty: { color: COLORS.muted, fontSize: 15, textAlign: 'center', marginTop: 50, lineHeight: 22 },

  tickedHead: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: COLORS.panelDeep, borderWidth: 1, borderColor: COLORS.line,
    borderRadius: 14, paddingVertical: 15, paddingHorizontal: 16,
    marginTop: 8, marginBottom: 10,
  },
  tickedTitle: { color: COLORS.ink, fontSize: 16, fontWeight: '700' },
  tickedCount: { color: COLORS.espressoLight, fontSize: 14, fontWeight: '700' },
  clearBtn: { alignItems: 'center', paddingVertical: 12 },
  dangerText: { color: COLORS.danger, fontSize: 14.5, fontWeight: '700' },

  addBar: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 8, paddingBottom: 12 },
  addInput: {
    flex: 1, backgroundColor: COLORS.panel, borderWidth: 1, borderColor: COLORS.lineStrong,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 14,
    color: COLORS.ink, fontSize: 16,
  },
  addBtn: {
    width: 50, height: 50, borderRadius: 14, backgroundColor: COLORS.espresso,
    alignItems: 'center', justifyContent: 'center',
  },

  editInput: {
    backgroundColor: COLORS.panelDeep, borderWidth: 1, borderColor: COLORS.line,
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
    color: COLORS.ink, fontSize: 16, marginBottom: 16,
  },
  primaryBtn: {
    backgroundColor: COLORS.espresso, borderRadius: 14,
    paddingVertical: 14, alignItems: 'center',
  },
  primaryBtnText: { color: COLORS.bg, fontSize: 16, fontWeight: '700' },
  deleteBtn: { alignItems: 'center', paddingVertical: 13, marginTop: 2 },
});
