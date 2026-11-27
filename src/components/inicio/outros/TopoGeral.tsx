import { Color } from '@/constants/styles';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
const iconImg = require('../../../../assets/images/icon.png');

 const stilos = {
    width: 40,
    height: 40,
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 50,
  }

const TopoGeral = ({ options, back }:{ options:any, back:any }) => {

  const ir=()=>{
    router.dismissAll();
    router.replace('/(logged)/(admin)')
  }

  return ( 
          <View className='bg-secondary' style={[styles.customHeader,]}>
            <View style={styles.headerContent}>
              {back && (
                <TouchableOpacity 
                  onPress={() => router.back()} 
                  style={styles.backButton}
                  activeOpacity={0.7}
                >
                  <AntDesign name="arrow-left" size={24} color="white" />
                </TouchableOpacity>
              )}
              
              <Text style={styles.headerTitle}>{options.title}</Text>
            </View>
            <TouchableOpacity onPress={()=>ir()} >
              <Image style={stilos} source={iconImg} />
            </TouchableOpacity>
          </View>
  )
}

const styles = StyleSheet.create({
  customHeader: {
    height: 60,
    justifyContent: 'space-between',
    alignItems:'center', 
    flexDirection:'row',
    // paddingBottom: 10,    
    paddingHorizontal: 15,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    marginRight: 12,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '500',
  },
})

export default TopoGeral