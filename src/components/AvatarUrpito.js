import React from 'react';
import { Image } from 'react-native';

const URPITO = require('../../assets/urpito-avatar.png');

export default function AvatarUrpito({ tamano = 40 }) {
  return <Image source={URPITO} accessible={false} resizeMode="contain" style={{ width: tamano, height: tamano }} />;
}
