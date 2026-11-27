import { Color2 } from '@/constants/styles'; // Ajuste o caminho se necessário para exportar a cor2
import { ActivityIndicator, Text, TextStyle, TouchableOpacity, ViewStyle } from 'react-native';

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  className?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export function CustomButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  className = '',
  style,
  textStyle,
}: CustomButtonProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
      style={[{ backgroundColor: Color2 }, style]}
      className={`w-full p-4 rounded-xl items-center justify-center flex-row shadow-md ${
        disabled ? 'opacity-50' : 'opacity-100'
      } ${className}`}
    >
      {loading ? (
        <ActivityIndicator color="white" size="small" />
      ) : (
        <Text className={`text-white font-bold text-base ${textStyle}`}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}