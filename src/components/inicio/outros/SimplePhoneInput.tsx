import PhoneInput from '@linhnguyen96114/react-native-phone-input';
import { View } from 'react-native';

interface SimplePhoneInputProps {
  value: string;
  onChange: (numeroFormatado: string) => void;
}

export default function SimplePhoneInput({ value, onChange }: SimplePhoneInputProps) {
  return (
    <View className="w-full">
      <PhoneInput
        defaultValue={value}
        defaultCode="AO"
        layout="first"
        onChangeFormattedText={onChange}
        withDarkTheme
        withShadow={false}
        placeholder="9XX XXX XXX"
        containerStyle={{ 
          backgroundColor: 'rgba(250, 250, 250, .1)', 
          borderWidth: 1, 
          borderColor: 'rgba(226, 232, 240, 0.2)', 
          borderRadius: 8, 
          height: 40,
          width: '100%'
        }}
        textInputStyle={{ color: '#000', fontSize: 16, paddingVertical: 0 }}
        codeTextStyle={{ color: '#000', fontSize: 16, paddingVertical: 0 }}
        flagButtonStyle={{ width: 50, marginLeft: 5 }}
        countryPickerProps={{
          withEmoji: true,
          withAlphaFilter: true,
          withCallingCode: true,
        }}
      />
    </View>
  );
}