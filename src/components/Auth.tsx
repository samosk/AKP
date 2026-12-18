import { supabase } from '@/lib/supabase'
import { Link, useRouter } from 'expo-router'
import { useState } from 'react'
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native'

type Props = { mode: 'signin' | 'signup' }

export default function Auth({ mode }: Props) {
  const router = useRouter()
  const isSignUp = mode === 'signup'

  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  async function signInWithEmail() {
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })
    if (error) Alert.alert(error.message)
    setLoading(false)
  }

  async function signUpWithEmail() {
    if (!username.trim()) {
      Alert.alert('Please choose a username')
      return
    }
    setLoading(true)
    const {
      data: { session },
      error,
    } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      // read by the handle_new_user() trigger to fill profiles.username
      options: { data: { username: username.trim(), onboarded: false } },
    })

    if (error) {
      Alert.alert(error.message)
    } else if (!session) {
      // email confirmation is on: no session until the link is clicked
      Alert.alert('Check your inbox', 'Please verify your email, then sign in.', [
        { text: 'OK', onPress: () => router.replace('/login') },
      ])
    }
    // if a session was returned, the root layout redirects automatically
    setLoading(false)
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{isSignUp ? 'Create account' : 'Sign in'}</Text>

      {isSignUp && (
        <View style={styles.field}>
          <Text style={styles.label}>Username</Text>
          <TextInput
            onChangeText={setUsername}
            value={username}
            placeholder="username"
            autoCapitalize="none"
            style={styles.input}
          />
        </View>
      )}

      <View style={styles.field}>
        <Text style={styles.label}>Email</Text>
        <TextInput
          onChangeText={setEmail}
          value={email}
          placeholder="email@address.com"
          autoCapitalize="none"
          keyboardType="email-address"
          style={styles.input}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>Password</Text>
        <TextInput
          onChangeText={setPassword}
          value={password}
          secureTextEntry
          placeholder="Password"
          autoCapitalize="none"
          style={styles.input}
        />
      </View>

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={isSignUp ? signUpWithEmail : signInWithEmail}
        disabled={loading}
      >
        <Text style={styles.buttonText}>{isSignUp ? 'Sign up' : 'Sign in'}</Text>
      </TouchableOpacity>

      <Link href={isSignUp ? '/login' : '/signup'} style={styles.link}>
        {isSignUp ? 'Already have an account? Sign in' : "Don't have an account? Sign up"}
      </Link>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 16,
  },
  field: {
    paddingVertical: 4,
    alignSelf: 'stretch',
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#86939e',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#86939e',
    borderRadius: 4,
    padding: 12,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#2089dc',
    borderRadius: 4,
    padding: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  link: {
    marginTop: 16,
    textAlign: 'center',
    color: '#2089dc',
    fontSize: 16,
  },
})