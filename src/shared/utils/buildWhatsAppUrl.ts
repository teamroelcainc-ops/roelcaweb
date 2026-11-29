import { WHATSAPP_NUMBER } from '../constants/site';

/** Enlace que abre WhatsApp con Roelca y el mensaje ya escrito. */
export const buildWhatsAppUrl = (message: string): string => `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
