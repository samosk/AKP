import Auth from '@/components/Auth';
import { View } from 'react-native';

export default function SignUp() {
  return (
    <View style={{ flex: 1, justifyContent: 'center' }}>
      <Auth mode="signup" />
    </View>
  );
}