import type { AppLocale } from './locales';

/**
 * The confirmation email a traveller receives after an enquiry, in the
 * language they used on the site. {name} and {reference} are filled in by the
 * API. Translations should be reviewed by a native speaker before launch.
 */
export interface EnquiryEmailText {
  subject: string;
  greeting: string;
  body: string;
  referenceLabel: string;
  nextSteps: string;
  signoff: string;
  kinds: Record<'TOUR' | 'HOTEL' | 'FLIGHT' | 'CONTACT', string>;
}

export const ENQUIRY_EMAIL: Record<AppLocale, EnquiryEmailText> = {
  en: {
    subject: 'We received your enquiry — {reference}',
    greeting: 'Hello {name},',
    body: 'Thank you for your {kind}. A member of our travel team has it and will reply personally, usually within one working day.',
    referenceLabel: 'Your reference',
    nextSteps: 'Nothing is booked or charged yet. We will confirm availability and prices with you before anything is reserved. Reply to this email if you want to add anything.',
    signoff: 'Warm regards,\nThe New Light Tour and Travel team',
    kinds: { TOUR: 'journey enquiry', HOTEL: 'hotel request', FLIGHT: 'flight request', CONTACT: 'message' },
  },
  am: {
    subject: 'ጥያቄዎን ተቀብለናል — {reference}',
    greeting: 'ሰላም {name}፣',
    body: 'ስለ {kind}ዎ እናመሰግናለን። ከጉዞ ቡድናችን አንዱ ተቀብሎታል፤ ብዙውን ጊዜ በአንድ የሥራ ቀን ውስጥ በግል ምላሽ ይሰጥዎታል።',
    referenceLabel: 'የማጣቀሻ ቁጥርዎ',
    nextSteps: 'እስካሁን ምንም አልተያዘም ወይም ክፍያ አልተወሰደም። ማንኛውንም ነገር ከመያዛችን በፊት ተገኝነትንና ዋጋን ከእርስዎ ጋር እናረጋግጣለን። ማከል የሚፈልጉት ነገር ካለ ለዚህ ኢሜይል ምላሽ ይስጡ።',
    signoff: 'ከሰላምታ ጋር፣\nየኒው ላይት ቱር ኤንድ ትራቭል ቡድን',
    kinds: { TOUR: 'የጉዞ ጥያቄ', HOTEL: 'የሆቴል ጥያቄ', FLIGHT: 'የበረራ ጥያቄ', CONTACT: 'መልእክት' },
  },
  om: {
    subject: 'Gaaffii keessan argannee jirra — {reference}',
    greeting: 'Akkam {name},',
    body: '{kind} keessaniif galatoomaa. Miseensi garee imala keenyaa tokko fudhateera; yeroo baay\'ee guyyaa hojii tokko keessatti dhuunfaan isiniif deebisa.',
    referenceLabel: 'Lakkoofsa wabii keessan',
    nextSteps: 'Ammaaf homtuu hin qabamne, kaffaltiinis hin fudhatamne. Waan tokko illee osoo hin qabatin dura argamuu fi gatii isin waliin mirkaneessina. Waan dabaluu barbaaddan yoo jiraate imeelii kanaaf deebisaa.',
    signoff: 'Nagaa wajjin,\nGaree New Light Tour and Travel',
    kinds: { TOUR: 'gaaffii imalaa', HOTEL: 'gaaffii hoteelaa', FLIGHT: 'gaaffii balalii', CONTACT: 'ergaa' },
  },
  ar: {
    subject: 'تلقّينا استفسارك — {reference}',
    greeting: 'مرحبًا {name}،',
    body: 'شكرًا على {kind}. استلمه أحد أعضاء فريق السفر لدينا وسيردّ عليك شخصيًا، عادةً خلال يوم عمل واحد.',
    referenceLabel: 'رقمك المرجعي',
    nextSteps: 'لم يُحجز أي شيء ولم تُخصم أي مبالغ بعد. سنؤكد معك التوفر والأسعار قبل حجز أي شيء. يمكنك الرد على هذه الرسالة إذا أردت إضافة أي تفاصيل.',
    signoff: 'مع أطيب التحيات،\nفريق نيو لايت للسياحة والسفر',
    kinds: { TOUR: 'استفسارك عن الرحلة', HOTEL: 'طلبك للفندق', FLIGHT: 'طلبك للطيران', CONTACT: 'رسالتك' },
  },
  es: {
    subject: 'Hemos recibido tu consulta — {reference}',
    greeting: 'Hola, {name}:',
    body: 'Gracias por tu {kind}. Un miembro de nuestro equipo de viajes ya la tiene y te responderá personalmente, normalmente en un día laborable.',
    referenceLabel: 'Tu referencia',
    nextSteps: 'Todavía no se ha reservado ni cobrado nada. Confirmaremos contigo la disponibilidad y los precios antes de reservar. Responde a este correo si quieres añadir algo.',
    signoff: 'Un cordial saludo,\nEl equipo de New Light Tour and Travel',
    kinds: { TOUR: 'consulta de viaje', HOTEL: 'solicitud de hotel', FLIGHT: 'solicitud de vuelo', CONTACT: 'mensaje' },
  },
  fr: {
    subject: 'Nous avons bien reçu votre demande — {reference}',
    greeting: 'Bonjour {name},',
    body: 'Merci pour votre {kind}. Un membre de notre équipe voyage l\'a reçue et vous répondra personnellement, généralement sous un jour ouvré.',
    referenceLabel: 'Votre référence',
    nextSteps: 'Rien n\'est encore réservé ni débité. Nous confirmerons avec vous les disponibilités et les prix avant toute réservation. Répondez à cet e-mail si vous souhaitez ajouter quelque chose.',
    signoff: 'Bien cordialement,\nL\'équipe New Light Tour and Travel',
    kinds: { TOUR: 'demande de voyage', HOTEL: 'demande d\'hôtel', FLIGHT: 'demande de vol', CONTACT: 'message' },
  },
};
