import * as Crypto from 'expo-crypto';
import { registerRootComponent } from 'expo';
import App from './App';

// The shared booking rules create IDs with crypto.randomUUID, which Android's JS engine lacks.
const g = globalThis as { crypto?: { randomUUID?: () => string } };
g.crypto ??= {};
g.crypto.randomUUID ??= Crypto.randomUUID;

registerRootComponent(App);
