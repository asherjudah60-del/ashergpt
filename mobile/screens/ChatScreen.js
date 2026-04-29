import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  FlatList,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../constants/theme';
import { MessageBubble } from '../components/MessageBubble';
import { TypingIndicator } from '../components/TypingIndicator';
import { sendToAI } from '../services/aiService';

function makeId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function formatPrompt(messages) {
  // IMPORTANT: Always end with "Assistant:" so the model continues naturally.
  return (
    messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.content}`)
      .join('\n') + '\nAssistant:'
  );
}

export function ChatScreen() {
  const insets = useSafeAreaInsets();
  const topComfortPadding = 12;
  const bottomComfortPadding = 10;
  const [messages, setMessages] = useState(() => [
    {
      id: makeId(),
      role: 'assistant',
      content: 'Hi my name is AsherGPT! How can I help you today?',
    },
  ]);
  const [draft, setDraft] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const listRef = useRef(null);
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  const data = useMemo(() => {
    // We keep the typing indicator out of the main messages state, so it’s easy
    // to remove and doesn’t affect stored history.
    if (!isTyping) return messages;
    return [
      ...messages,
      { id: '__typing__', role: 'assistant', content: '__typing__' },
    ];
  }, [isTyping, messages]);

  const scrollToBottom = useCallback(() => {
    requestAnimationFrame(() => {
      listRef.current?.scrollToEnd({ animated: true });
    });
  }, []);

  const onSend = useCallback(async () => {
    const prompt = draft.trim();
    if (!prompt || isTyping) return;

    setDraft('');

    // Message flow:
    // 1) Append the user message immediately for snappy UI feedback.
    // 2) Convert the full message history into a single prompt string.
    // 3) Call the Hugging Face Inference API.
    // 4) Append the assistant response once it returns.
    // 5) Scroll to the bottom of the list to show the new message.
  
    const userMessage = { id: makeId(), role: 'user', content: prompt };
    setMessages((prev) => [...prev, userMessage]);
    setIsTyping(true);
    scrollToBottom();

    try {
      const promptForModel = formatPrompt([...messagesRef.current, userMessage]);
      const reply = await sendToAI(promptForModel);
      const assistantMessage = { id: makeId(), role: 'assistant', content: reply };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err) {
      console.error('[Chat] sendToAI threw', err);
      setMessages((prev) => [
        ...prev,
        {
          id: makeId(),
          role: 'assistant',
          content: 'Error: failed to contact AI. Check Metro logs for details.',
        },
      ]);
    } finally {
      setIsTyping(false);
      scrollToBottom();
    }
  }, [draft, isTyping, scrollToBottom]);


  return (
    <View
      style={[
        styles.safe,
        {
          paddingTop: insets.top + topComfortPadding,
          paddingBottom: insets.bottom + bottomComfortPadding,
        },
      ]}
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <View style={[styles.titleContainer]}>
          <Text style={styles.title}>AsherGPT</Text>
        </View>
        <FlatList
          ref={listRef}
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) =>
            item.id === '__typing__' ? (
              <TypingIndicator />
            ) : (
              <MessageBubble role={item.role} content={item.content} />
            )
          }
          contentContainerStyle={styles.listContent}
          keyboardShouldPersistTaps="handled"
          onContentSizeChange={scrollToBottom}
        />

        <View style={styles.composer}>
          <TextInput
            value={draft}
            onChangeText={setDraft}
            placeholder="Message..."
            placeholderTextColor={colors.subtext}
            style={styles.input}
            multiline
            maxLength={4000}
            editable={!isTyping}
          />
          <Pressable
            onPress={onSend}
            disabled={!draft.trim() || isTyping}
            style={({ pressed }) => [
              styles.send,
              (!draft.trim() || isTyping) && styles.sendDisabled,
              pressed && !(!draft.trim() || isTyping) && styles.sendPressed,
            ]}
          >
            <Text style={styles.sendText}>Send</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flex: 1, backgroundColor: colors.bg },
  listContent: {
    paddingTop: 10,
    paddingBottom: 10,
  },
  composer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    paddingHorizontal: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 15,
  },
  send: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.userBubble,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendPressed: {
    opacity: 0.85,
  },
  sendDisabled: {
    opacity: 0.4,
  },
  sendText: {
    color: colors.text,
    fontWeight: '700',
    fontSize: 14,
  },
  titleContainer: {
    paddingBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
  
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
});

