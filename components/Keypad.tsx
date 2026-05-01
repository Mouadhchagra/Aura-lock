import database from '@react-native-firebase/database'; // Correct import for Firebase Database
import React, { useRef, useState } from 'react';
import { Animated, FlatList, StyleSheet, Text, TouchableOpacity, Vibration, View } from 'react-native';

const CORRECT_CODE = '1234';

const LockedDoorScreen = () => {
  const [input, setInput] = useState('');
  const [message, setMessage] = useState('');
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const keys = ['1','2','3','4','5','6','7','8','9','C','0','↵'];

  const handlePress = (digit: string) => {
    if (input.length >= 4) return;
    setInput(prev => prev + digit);
  };

  const handleClear = () => {
    setInput('');
    setMessage('');
  };

  const handleSubmit = () => {
    if (input === CORRECT_CODE) {
      setMessage('✅ Accès autorisé');
    } else {
      setMessage('❌ Code incorrect');
      Vibration.vibrate(500);
      shake();
    }
    setInput('');
  };

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -6, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  const renderKey = ({ item }: { item: string }) => (
    <TouchableOpacity
      style={styles.key}
      onPress={() => {
        if (item === 'C') handleClear();
        else if (item === '↵') handleSubmit();
        else handlePress(item);
      }}
    >
      <Text style={styles.keyText}>{item}</Text>
    </TouchableOpacity>
  );

  // Firebase: Obtenir le statut de la porte depuis Firebase
  const getLockStatusFromFirebase = () => {
    database()
      .ref('/lockStatus')
      .once('value')
      .then(snapshot => {
        setMessage(snapshot.val() ? '✅ Porte Déverrouillée' : '❌ Porte Verrouillée');
      });
  };

  // Firebase: Mettre à jour le statut de la porte dans Firebase
  const setLockStatusInFirebase = (status: boolean) => {
    database()
      .ref('/lockStatus')
      .set(status);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🔒 Porte Verrouillée</Text>

      <Animated.View style={[styles.codeDisplay, { transform: [{ translateX: shakeAnim }] }]}>
        <Text style={styles.codeText}>{'*'.repeat(input.length)}</Text>
      </Animated.View>

      <FlatList
        data={keys}
        renderItem={renderKey}
        keyExtractor={(item, index) => index.toString()}
        numColumns={3}
        contentContainerStyle={styles.keypad}
      />

      {message !== '' && <Text style={styles.message}>{message}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e6ecf0',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '600',
    marginBottom: 30,
    color: '#2c3e50',
  },
  codeDisplay: {
    height: 50,
    width: '60%',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  codeText: {
    fontSize: 24,
    letterSpacing: 8,
    color: '#2c3e50',
  },
  keypad: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 20,
  },
  key: {
    width: 80,
    height: 80,
    margin: 10,
    backgroundColor: '#3498db',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    elevation: 5,
  },
  keyText: {
    color: '#fff',
    fontSize: 24,
    fontWeight: 'bold',
  },
  message: {
    marginTop: 20,
    fontSize: 18,
    color: '#e74c3c',
    fontWeight: '600',
  },
});

export default LockedDoorScreen;
