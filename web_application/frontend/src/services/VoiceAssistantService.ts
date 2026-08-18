import type { LanguageCode } from '../types/accessibility';

export type VoiceIntentType =
  | 'NAVIGATE_HOME'
  | 'NAVIGATE_DESTINATION'
  | 'NEARBY_SEARCH'
  | 'DESCRIBE_SCENE'
  | 'READ_TEXT'
  | 'FIND_OBJECT'
  | 'RECOGNIZE_CURRENCY'
  | 'RECOGNIZE_COLOR'
  | 'ROAD_CROSSING'
  | 'INDOOR_NAVIGATION'
  | 'PUBLIC_TRANSPORT'
  | 'REPEAT_INSTRUCTION'
  | 'CALL_CAREGIVER'
  | 'EMERGENCY_SOS'
  | 'WHAT_CAN_I_DO'
  | 'OPEN_SETTINGS'
  | 'CANCEL_ACTION'
  | 'UNKNOWN';

export interface ParsedVoiceCommand {
  intent: VoiceIntentType;
  rawText: string;
  parameter?: string;
  category?: string;
}

export class VoiceAssistantService {
  public static parseCommand(spokenText: string, _language: LanguageCode = 'en'): ParsedVoiceCommand {
    const text = spokenText.toLowerCase().trim();

    // 1. Emergency SOS
    if (
      this.matchesAny(text, [
        'emergency', 'sos', 'help me', 'emergency help', 'danger',
        'आपातकाल', 'मदद', 'बचाओ',
        'அவசரம்', 'உதவி',
        'అత్యవసరం', 'సహాయం',
        'അടിയന്തരം', 'സഹായം',
        'ತುರ್ತು', 'ಸಹಾಯ'
      ])
    ) {
      return { intent: 'EMERGENCY_SOS', rawText: spokenText };
    }

    // 2. What Can I Do / Help
    if (
      this.matchesAny(text, [
        'what can i do', 'what can you do', 'help', 'commands', 'voice commands', 'how to use',
        'क्या कर सकते', 'मदद चाहिए',
        'என்ன செய்ய', 'உதவி',
        'ఏం చేయవచ్చు', 'సహాయం',
        'എന്തൊക്കെ ചെയ്യാം',
        'ಏನು ಮಾಡಬಹುದು'
      ])
    ) {
      return { intent: 'WHAT_CAN_I_DO', rawText: spokenText };
    }

    // 3. Navigate Home
    if (
      this.matchesAny(text, [
        'take me home', 'go home', 'navigate home', 'walk home', 'home route',
        'घर ले चलो', 'घर जाओ',
        'வீட்டிற்கு செல்', 'வீடு போ',
        'ఇంటికి వెళ్లు', 'ఇంటికి తీసుకెళ్లు',
        'വീട്ടിലേക്ക് പോകുക',
        'ಮನೆಗೆ ಹೋಗು'
      ])
    ) {
      return { intent: 'NAVIGATE_HOME', rawText: spokenText };
    }

    // 4. Repeat Instruction
    if (
      this.matchesAny(text, [
        'repeat', 'repeat instruction', 'say again', 'repeat the instruction', 'what was that',
        'निर्देश दोहराएं', 'फिर से बोलो',
        'மீண்டும் சொல்', 'திரும்ப சொல்',
        'మళ్ళీ చెప్పు',
        'വീണ്ടും പറയുക',
        'ಮತ್ತೆ ಹೇಳಿ'
      ])
    ) {
      return { intent: 'REPEAT_INSTRUCTION', rawText: spokenText };
    }

    // 5. Call Caregiver
    if (
      this.matchesAny(text, [
        'call caregiver', 'call my caregiver', 'contact caregiver', 'alert caregiver', 'notify caregiver',
        'देखभालकर्ता को कॉल', 'केयरगिवर',
        'பராமரிப்பாளர்',
        'సంరక్షకుడు',
        'സഹായി',
        'ಆರೈಕೆದಾರ'
      ])
    ) {
      return { intent: 'CALL_CAREGIVER', rawText: spokenText };
    }

    // 6. Describe Surroundings / What is in front of me
    if (
      this.matchesAny(text, [
        'what is in front of me', 'what is in front', 'describe surroundings', 'describe my surroundings',
        'describe scene', 'look around', 'tell me what you see',
        'मेरे सामने क्या है', 'आसपास का विवरण',
        'முன்னே என்ன உள்ளது', 'சுற்றுப்புறம்',
        'నా ముందు ఏముంది', 'చుట్టుపక్కల',
        'മുന്നിൽ എന്താണ്', 'ചുറ്റുപാടുകൾ',
        'ಮುಂದೆ ಏನಿದೆ', 'ಸುತ್ತಮುತ್ತಲಿನ'
      ])
    ) {
      return { intent: 'DESCRIBE_SCENE', rawText: spokenText };
    }

    // 7. OCR / Read Text
    if (
      this.matchesAny(text, [
        'read this', 'read text', 'what does it say', 'read document', 'scan text', 'read sign',
        'इसे पढ़ें', 'पाठ पढ़ें',
        'இதை படி', 'வாசி',
        'దీన్ని చదువు', 'చదువు',
        'ഇത് വായിക്കുക',
        'ಇದನ್ನು ಓದು'
      ])
    ) {
      return { intent: 'READ_TEXT', rawText: spokenText };
    }

    // 8. Currency Recognition
    if (
      this.matchesAny(text, [
        'currency', 'recognize currency', 'what note is this', 'what money is this', 'identify note', 'rupee note',
        'करेंसी पहचानें', 'नोट पहचानें', 'कितने का नोट है',
        'ரூபாய் நோட்டு', 'பணம்',
        'కరెన్సీ గుర్తించు', 'నోటు',
        'കറൻസി', 'പണം',
        'ಕರೆನ್ಸಿ', 'ನೋಟು'
      ])
    ) {
      return { intent: 'RECOGNIZE_CURRENCY', rawText: spokenText };
    }

    // 9. Color Recognition
    if (
      this.matchesAny(text, [
        'what color is this', 'what color', 'check color', 'identify color',
        'कौन सा रंग', 'रंग बताओ',
        'என்ன நிறம்', 'நிறம்',
        'ఏ రంగు', 'రంగు',
        'ഏത് നിറം',
        'ಯಾವ ಬಣ್ಣ'
      ])
    ) {
      return { intent: 'RECOGNIZE_COLOR', rawText: spokenText };
    }

    // 10. Object Finder (Find my bottle / bag / chair / etc.)
    if (
      this.matchesAny(text, [
        'find my', 'find a', 'locate my', 'search for', 'where is my',
        'खोजें', 'ढूंढो',
        'கண்டுபிடி',
        'వెతుకు',
        'തിരയുക',
        'ಹುಡುಕಿ'
      ])
    ) {
      const objQuery = text
        .replace(/find my|find a|locate my|search for|where is my|खोजें|ढूंढो|கண்டுபிடி|వెతుకు|തിരയുക|ಹುಡುಕಿ/gi, '')
        .trim();
      return { intent: 'FIND_OBJECT', rawText: spokenText, parameter: objQuery || 'object' };
    }

    // 11. Road Crossing
    if (
      this.matchesAny(text, [
        'road crossing', 'cross the road', 'check crossing', 'is it safe to cross', 'zebra crossing', 'traffic light',
        'सड़क पार', 'रोड क्रॉस',
        'சாலை கடக்க',
        'రోడ్డు దాటడం',
        'റോഡ് മുറിച്ചുകടക്കൽ',
        'ರಸ್ತೆ ದಾಟುವಿಕೆ'
      ])
    ) {
      return { intent: 'ROAD_CROSSING', rawText: spokenText };
    }

    // 12. Indoor Navigation
    if (
      this.matchesAny(text, [
        'indoor navigation', 'indoor', 'scan qr', 'scan landmark', 'indoor map',
        'इंडोर नेविगेशन', 'क्यूआर',
        'இன்டோர்',
        'ఇండోర్',
        'ഇൻഡോർ',
        'ಇಂಡೋರ್'
      ])
    ) {
      return { intent: 'INDOOR_NAVIGATION', rawText: spokenText };
    }

    // 13. Public Transport
    if (
      this.matchesAny(text, [
        'public transport', 'read bus number', 'bus number', 'train number', 'platform number', 'which bus',
        'बस नंबर', 'ट्रेन नंबर', 'प्लेटफ़ॉर्म',
        'பேருந்து எண்', 'நடைமேடை',
        'బస్సు నంబర్', 'ప్లాట్‌ಫಾರమ్',
        'ബസ് നമ്പർ',
        'ಬಸ್ ಸಂಖ್ಯೆ'
      ])
    ) {
      return { intent: 'PUBLIC_TRANSPORT', rawText: spokenText };
    }

    // 14. Nearby Places Search
    const categoryMatches: Record<string, string[]> = {
      hospital: ['hospital', 'clinic', 'doctor', 'अस्पताल', 'மருத்துவமனை', 'ఆసుపత్రి', 'ആശുപത്രി', 'ಆಸ್ಪತ್ರೆ'],
      pharmacy: ['pharmacy', 'medical store', 'chemist', 'दवा की दुकान', 'மருந்தகம்', 'మందుల దుకాణం', 'ഫാർമസി'],
      atm: ['atm', 'bank', 'cash machine', 'एटीएम', 'ஏடிஎம்', 'ఏటీఎం'],
      police: ['police', 'police station', 'थाना', 'போலீஸ்', 'போலீஸ் ஸ்டேஷன்'],
      bus_station: ['bus stand', 'bus stop', 'बस स्टॉप', 'பேருந்து நிறுத்தம்', 'బస్టాప్'],
      train_station: ['railway station', 'train station', 'रेलवे स्टेशन', 'ரயில் நிலையம்', 'రైల్వే స్టేషన్'],
      restaurant: ['restaurant', 'food', 'hotel', 'खाना', 'होटल', 'உணவகம்', 'రెస్టారెంట్'],
      restroom: ['restroom', 'toilet', 'washroom', 'शौचालय', 'கழிப்பறை', 'మరుగుదొడ్డి']
    };

    for (const [cat, keywords] of Object.entries(categoryMatches)) {
      if (this.matchesAny(text, keywords)) {
        return { intent: 'NEARBY_SEARCH', rawText: spokenText, category: cat };
      }
    }

    // 15. Navigate Destination
    if (this.matchesAny(text, ['navigate to', 'take me to', 'go to', 'directions to', 'ले चलो', 'செல்லவும்'])) {
      const dest = text.replace(/navigate to|take me to|go to|directions to|ले चलो|செல்லவும்/gi, '').trim();
      return { intent: 'NAVIGATE_DESTINATION', rawText: spokenText, parameter: dest };
    }

    // 16. Settings
    if (this.matchesAny(text, ['open settings', 'settings', 'change language', 'accessibility settings', 'सेटिंग्स', 'அமைப்புகள்', 'సెట్టింగులు'])) {
      return { intent: 'OPEN_SETTINGS', rawText: spokenText };
    }

    // 17. Cancel / Stop
    if (this.matchesAny(text, ['cancel', 'stop', 'mute', 'quiet', 'close', 'रद्द', 'रोकें', 'நிறுத்து', 'ఆపు'])) {
      return { intent: 'CANCEL_ACTION', rawText: spokenText };
    }

    return { intent: 'UNKNOWN', rawText: spokenText };
  }

  private static matchesAny(text: string, keywords: string[]): boolean {
    return keywords.some(k => text.includes(k.toLowerCase()));
  }
}
