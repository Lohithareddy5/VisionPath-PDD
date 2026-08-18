import type { LanguageCode } from '../types/accessibility';

export interface TranslationDict {
  appName: string;
  voiceAssistant: string;
  listening: string;
  wakeWordPrompt: string;
  whatCanIDo: string;
  helpCommands: string[];
  
  // Navigation & Walking
  startingNavigation: string;
  navigationStopped: string;
  destinationReached: string;
  offRouteRecalculating: string;
  straightInstruction: (dist: number) => string;
  turnLeftInstruction: (dist: number) => string;
  turnRightInstruction: (dist: number) => string;
  walkWithObstacleCaution: (direction: string, obstacle: string) => string;
  
  // Obstacles & Vision
  obstacleAhead: (name: string, dist: number) => string;
  obstacleDirection: (name: string, dir: string, dist: number) => string;
  personAhead: (dist: number) => string;
  vehicleApproaching: (type: string, dir: string) => string;
  stairsAhead: string;
  doorAhead: string;
  clearPathAhead: string;
  
  // Scene Description
  sceneSurroundingsPrefix: string;
  noObstaclesDetected: string;
  lightingDark: string;
  lightingBright: string;
  lightingNormal: string;
  
  // OCR / Text
  readingText: string;
  noTextFound: string;
  textDetectedHeader: string;
  
  // Currency
  currencyDetected: (denom: number, conf: number) => string;
  currencyUncertain: (denom: number) => string;
  noCurrencyFound: string;
  
  // Color
  colorDetected: (name: string, brightness: string) => string;
  
  // Object Finder
  searchingForObject: (name: string) => string;
  targetFoundDirection: (name: string, dir: string, dist: number) => string;
  targetDirectlyAhead: (name: string, dist: number) => string;
  targetNotFound: (name: string) => string;
  
  // Road Crossing
  redSignalWait: string;
  greenSignalAssist: string;
  zebraCrossingFound: string;
  crossingDisclaimer: string;
  
  // Indoor & Transport
  qrScanned: (name: string, location: string) => string;
  busDetected: (route: string) => string;
  platformDetected: (plat: string) => string;
  
  // Safety & Fall
  fallDetectedPrompt: string;
  fallCountdown: (sec: number) => string;
  sosTriggered: string;
  sosCancelled: string;
  caregiverNotified: string;
  
  // System Warnings
  batteryLow: (pct: number) => string;
  gpsWeak: string;
  offlineModeActive: string;
  onlineModeActive: string;
  
  // Settings & Actions
  settingsSaved: string;
  repeatLastInstruction: string;
}

export const translations: Record<LanguageCode, TranslationDict> = {
  en: {
    appName: "VisionGuide AI",
    voiceAssistant: "Voice Assistant",
    listening: "Listening for command...",
    wakeWordPrompt: "Say 'Hey VisionGuide' or tap the microphone",
    whatCanIDo: "Here are voice commands you can say: Take me home, Navigate to nearest hospital, Find an ATM, What is in front of me, Read this, Find my water bottle, What color is this, Recognize currency, Road crossing, Describe my surroundings, Call my caregiver, Emergency help, or Open settings.",
    helpCommands: [
      "Navigation: 'Take me home', 'Navigate to nearest hospital', 'Find an ATM'",
      "Vision: 'What is in front of me?', 'Describe my surroundings'",
      "Reading: 'Read this', 'Read document', 'Read bus number'",
      "Identification: 'Recognize currency', 'What color is this?', 'Find my bag'",
      "Assistance: 'Road crossing', 'Indoor navigation', 'Call my caregiver'",
      "Emergency: 'Emergency help', 'SOS', 'I am okay'",
      "Settings: 'Open settings', 'Change language to Hindi', 'Repeat instruction'"
    ],
    startingNavigation: "Starting walking navigation.",
    navigationStopped: "Navigation stopped.",
    destinationReached: "You have arrived at your destination.",
    offRouteRecalculating: "You are off route. Recalculating walking route.",
    straightInstruction: (dist) => `Continue straight for ${Math.round(dist)} meters.`,
    turnLeftInstruction: (dist) => `In ${Math.round(dist)} meters, turn left.`,
    turnRightInstruction: (dist) => `In ${Math.round(dist)} meters, turn right.`,
    walkWithObstacleCaution: (direction, obstacle) => `Caution, ${obstacle} on your ${direction}. Move slightly ${direction === 'left' ? 'right' : 'left'}.`,
    obstacleAhead: (name, dist) => `${name}, ${dist.toFixed(1)} meters ahead.`,
    obstacleDirection: (name, dir, dist) => `${name} on your ${dir}, ${dist.toFixed(1)} meters away.`,
    personAhead: (dist) => `Person ${dist.toFixed(1)} meters ahead.`,
    vehicleApproaching: (type, dir) => `Caution: ${type} approaching from your ${dir}.`,
    stairsAhead: "Caution: Stairs detected directly ahead.",
    doorAhead: "Doorway detected ahead.",
    clearPathAhead: "Path directly ahead is clear.",
    sceneSurroundingsPrefix: "Surroundings description: ",
    noObstaclesDetected: "The immediate area in front of you is open.",
    lightingDark: "The environment is dark.",
    lightingBright: "The environment is brightly illuminated.",
    lightingNormal: "Lighting is normal.",
    readingText: "Reading detected text...",
    noTextFound: "No readable text detected. Please hold the camera closer or adjust lighting.",
    textDetectedHeader: "Detected Text: ",
    currencyDetected: (denom, conf) => `Detected ${denom} Rupee note with ${Math.round(conf * 100)} percent confidence.`,
    currencyUncertain: (denom) => `Possible ${denom} Rupee note. Confidence is low, please verify with caution.`,
    noCurrencyFound: "No Indian currency note clearly detected.",
    colorDetected: (name, brightness) => `The color is ${name}, in ${brightness} lighting.`,
    searchingForObject: (name) => `Searching for ${name}. Pan your camera slowly.`,
    targetFoundDirection: (name, dir, dist) => `${name} found on your ${dir}, about ${dist.toFixed(1)} meters away.`,
    targetDirectlyAhead: (name, dist) => `${name} directly ahead, ${dist.toFixed(1)} meters.`,
    targetNotFound: (name) => `Could not locate ${name} in view.`,
    redSignalWait: "Red signal detected. Please wait on the sidewalk.",
    greenSignalAssist: "Green signal detected. Proceed with caution and check for turning vehicles.",
    zebraCrossingFound: "Zebra pedestrian crossing detected ahead.",
    crossingDisclaimer: "Warning: Road crossing assistance is an aid. Always listen carefully to ambient traffic sound.",
    qrScanned: (name, location) => `Landmark scanned: ${name}, at ${location}.`,
    busDetected: (route) => `Bus route ${route} detected.`,
    platformDetected: (plat) => `Platform number ${plat} detected.`,
    fallDetectedPrompt: "Possible fall detected! Are you okay? Tap the screen or say 'I am okay' within 30 seconds to cancel emergency help.",
    fallCountdown: (sec) => `Emergency alert will activate in ${sec} seconds.`,
    sosTriggered: "Emergency SOS activated! Broadcasting your live location to emergency contacts and sounding alert siren.",
    sosCancelled: "Emergency SOS cancelled.",
    caregiverNotified: "Your caregiver has been notified with your current location.",
    batteryLow: (pct) => `Warning: Battery level is at ${pct} percent. Please connect a charger soon.`,
    gpsWeak: "Warning: GPS signal is weak. Walking accuracy may be reduced.",
    offlineModeActive: "Internet disconnected. Operating in offline mode with on-device AI.",
    onlineModeActive: "Internet connected. Cloud services and real-time live sync restored.",
    settingsSaved: "Accessibility settings updated successfully.",
    repeatLastInstruction: "Repeating last instruction."
  },
  hi: {
    appName: "विजनगाइड AI",
    voiceAssistant: "आवाज़ सहायक",
    listening: "आदेश सुन रहे हैं...",
    wakeWordPrompt: "'हे विजनगाइड' बोलें या माइक दबाएं",
    whatCanIDo: "उपलब्ध आवाज़ आदेश: मुझे घर ले चलो, पास का अस्पताल खोजें, एटीएम खोजें, मेरे सामने क्या है, इसे पढ़ें, पानी की बोतल खोजें, यह कौन सा रंग है, नोट पहचानें, सड़क पार सहायता, आसपास का विवरण दें, आपातकालीन मदद, या सेटिंग्स खोलें।",
    helpCommands: [
      "नेविगेशन: 'मुझे घर ले चलो', 'नज़दीकी अस्पताल खोजें', 'एटीएम खोजें'",
      "दृष्टि: 'मेरे सामने क्या है?', 'आसपास का विवरण दें'",
      "पठन: 'इसे पढ़ें', 'दस्तावेज़ पढ़ें', 'बस नंबर पढ़ें'",
      "पहचान: 'करेंसी पहचानें', 'यह कौन सा रंग है?', 'मेरा बैग खोजें'",
      "सहायता: 'सड़क पार करें', 'इंडोर नेविगेशन', 'देखभालकर्ता को कॉल करें'",
      "आपातकाल: 'आपातकालीन मदद', 'एसओएस', 'मैं ठीक हूँ'",
      "सेटिंग्स: 'सेटिंग्स खोलें', 'निर्देश दोहराएं'"
    ],
    startingNavigation: "पैदल नेविगेशन शुरू हो रहा है।",
    navigationStopped: "नेविगेशन समाप्त किया गया।",
    destinationReached: "आप अपनी मंजिल पर पहुंच गए हैं।",
    offRouteRecalculating: "आप मार्ग से भटक गए हैं। नए रास्ते की गणना की जा रही है।",
    straightInstruction: (dist) => `सीधे ${Math.round(dist)} मीटर चलें।`,
    turnLeftInstruction: (dist) => `${Math.round(dist)} मीटर में बाएं मुड़ें।`,
    turnRightInstruction: (dist) => `${Math.round(dist)} मीटर में दाएं मुड़ें।`,
    walkWithObstacleCaution: (direction, obstacle) => `सावधान, आपके ${direction === 'left' ? 'बाईं' : 'दाईं'} ओर ${obstacle} है। थोड़ा संभलकर चलें।`,
    obstacleAhead: (name, dist) => `${name}, आगे ${dist.toFixed(1)} मीटर पर।`,
    obstacleDirection: (name, dir, dist) => `${name} आपके ${dir === 'left' ? 'बाईं' : 'दाईं'} ओर, ${dist.toFixed(1)} मीटर दूर।`,
    personAhead: (dist) => `व्यक्ति आगे ${dist.toFixed(1)} मीटर पर।`,
    vehicleApproaching: (type, dir) => `सावधान: ${type} आपके ${dir === 'left' ? 'बाईं' : 'दाईं'} ओर से आ रहा है।`,
    stairsAhead: "सावधान: सीधे आगे सीढ़ियाँ हैं।",
    doorAhead: "आगे दरवाज़ा है।",
    clearPathAhead: "आगे का रास्ता साफ़ है।",
    sceneSurroundingsPrefix: "आसपास का दृश्य विवरण: ",
    noObstaclesDetected: "आपके सामने का रास्ता खुला है।",
    lightingDark: "वातावरण में अंधेरा है।",
    lightingBright: "वातावरण में तेज़ रोशनी है।",
    lightingNormal: "रोशनी सामान्य है।",
    readingText: "लिखा हुआ पाठ पढ़ा जा रहा है...",
    noTextFound: "कोई पाठ नहीं मिला। कृपया कैमरा थोड़ा पास लाएं।",
    textDetectedHeader: "पहचाना गया पाठ: ",
    currencyDetected: (denom, conf) => `${denom} रुपये का नोट पहचाना गया (${Math.round(conf * 100)} प्रतिशत विश्वास)।`,
    currencyUncertain: (denom) => `संभवतः ${denom} रुपये का नोट है। कृपया सावधानी से जांचें।`,
    noCurrencyFound: "कोई भारतीय मुद्रा नोट नहीं दिखा।",
    colorDetected: (name, brightness) => `यह रंग ${name} है, ${brightness} प्रकाश में।`,
    searchingForObject: (name) => `${name} खोजा जा रहा है। कैमरा धीरे-धीरे घुमाएं।`,
    targetFoundDirection: (name, dir, dist) => `${name} आपके ${dir === 'left' ? 'बाईं' : 'दाईं'} ओर ${dist.toFixed(1)} मीटर पर मिला।`,
    targetDirectlyAhead: (name, dist) => `${name} बिल्कुल सामने, ${dist.toFixed(1)} मीटर पर है।`,
    targetNotFound: (name) => `${name} कैमरे में नहीं दिखा।`,
    redSignalWait: "लाल बत्ती दिख रही है। कृपया फुटपाथ पर रुकें।",
    greenSignalAssist: "हरी बत्ती है। मुड़ते वाहनों का ध्यान रखते हुए सावधानी से आगे बढ़ें।",
    zebraCrossingFound: "आगे ज़ेबरा क्रॉसिंग है।",
    crossingDisclaimer: "चेतावनी: सड़क पार सहायता केवल मदद के लिए है। हमेशा सड़क की आवाज़ ध्यान से सुनें।",
    qrScanned: (name, location) => `स्थान कोड पढ़ा गया: ${name}, ${location} में।`,
    busDetected: (route) => `बस रूट ${route} दिखी।`,
    platformDetected: (plat) => `प्लेटफ़ॉर्म नंबर ${plat} दिखा।`,
    fallDetectedPrompt: "संभावित गिरना दर्ज हुआ! क्या आप ठीक हैं? आपातकाल रद्द करने के लिए स्क्रीन छुएं या 'मैं ठीक हूँ' कहें।",
    fallCountdown: (sec) => `आपातकालीन सूचना ${sec} सेकंड में भेजी जाएगी।`,
    sosTriggered: "आपातकालीन एसओएस सक्रिय! आपकी लाइव लोकेशन संपर्कों को भेजी जा रही है।",
    sosCancelled: "आपातकालीन संदेश रद्द किया गया।",
    caregiverNotified: "आपके देखभालकर्ता को आपकी स्थिति भेज दी गई है।",
    batteryLow: (pct) => `चेतावनी: बैटरी ${pct} प्रतिशत बची है।`,
    gpsWeak: "चेतावनी: जीपीएस सिग्नल कमज़ोर है।",
    offlineModeActive: "इंटरनेट बंद। ऑफ़लाइन मोड सक्रिय।",
    onlineModeActive: "इंटरनेट कनेक्टेड। सभी सेवाएं चालू।",
    settingsSaved: "अभिगम्यता सेटिंग्स सहेज ली गईं।",
    repeatLastInstruction: "पिछला निर्देश दोहराया जा रहा है।"
  },
  ta: {
    appName: "விஷன் கைடு AI",
    voiceAssistant: "குரல் உதவியாளர்",
    listening: "குரல் கட்டளை கேட்கிறது...",
    wakeWordPrompt: "'ஹே விஷன் கைடு' என கூறுங்கள்",
    whatCanIDo: "குரல் கட்டளைகள்: என்னை வீட்டிற்கு அழைத்து செல், அருகிலுள்ள மருத்துவமனை, ஏடிஎம் கண்டுபிடி, என் முன்னே என்ன உள்ளது, இதை படி, தண்ணீர் பாட்டிலை கண்டுபிடி, இது என்ன நிறம், ரூபாய் நோட்டு கண்டுபிடி, அவசர உதவி, அல்லது அமைப்புகளை திறக்கவும்.",
    helpCommands: [
      "வழிகாட்டல்: 'வீட்டிற்கு செல்', 'மருத்துவமனை', 'ஏடிஎம்'",
      "பார்வை: 'முன்னே என்ன உள்ளது?', 'சுற்றுப்புறத்தை விவரி'",
      "வாசிப்பு: 'இதை படி', 'பேருந்து எண் படி'",
      "கண்டுபிடித்தல்: 'ரூபாய் நோட்டு', 'என்ன நிறம்?', 'பையை கண்டுபிடி'",
      "அவசரம்: 'அவசர உதவி', 'எஸ் ஓ எஸ்', 'நான் நலமாக உள்ளேன்'"
    ],
    startingNavigation: "நடை வழிகாட்டல் துவங்குகிறது.",
    navigationStopped: "வழிகாட்டல் நிறுத்தப்பட்டது.",
    destinationReached: "உங்கள் இலக்கை அடைந்துவிட்டீர்கள்.",
    offRouteRecalculating: "நீங்கள் பாதையிலிருந்து விலகிவிட்டீர்கள். மாற்றுப் பாதை கணக்கிடப்படுகிறது.",
    straightInstruction: (dist) => `நேராக ${Math.round(dist)} மீட்டர்கள் செல்லவும்.`,
    turnLeftInstruction: (dist) => `${Math.round(dist)} மீட்டரில் இடதுபுறம் திரும்பவும்.`,
    turnRightInstruction: (dist) => `${Math.round(dist)} மீட்டரில் வலதுபுறம் திரும்பவும்.`,
    walkWithObstacleCaution: (direction, obstacle) => `எச்சரிக்கை, உங்கள் ${direction === 'left' ? 'இடதுபுறம்' : 'வலதுபுறம்'} ${obstacle} உள்ளது.`,
    obstacleAhead: (name, dist) => `${name}, முன்னே ${dist.toFixed(1)} மீட்டரில்.`,
    obstacleDirection: (name, dir, dist) => `${name} உங்கள் ${dir === 'left' ? 'இடதுபுறம்' : 'வலதுபுறம்'} ${dist.toFixed(1)} மீட்டரில் உள்ளது.`,
    personAhead: (dist) => `முன்னே ${dist.toFixed(1)} மீட்டரில் நபர் உள்ளார்.`,
    vehicleApproaching: (type, dir) => `எச்சரிக்கை: ${type} உங்கள் ${dir === 'left' ? 'இடது' : 'வலது'} பக்கத்திலிருந்து வருகிறது.`,
    stairsAhead: "எச்சரிக்கை: முன்னே படிக்கட்டுகள் உள்ளன.",
    doorAhead: "முன்னே கதவு உள்ளது.",
    clearPathAhead: "முன்னே உள்ள பாதை தெளிவாக உள்ளது.",
    sceneSurroundingsPrefix: "சுற்றுப்புற விளக்கம்: ",
    noObstaclesDetected: "உங்கள் முன்னே தடைகள் எதுவும் இல்லை.",
    lightingDark: "வெளிச்சம் குறைவாக உள்ளது.",
    lightingBright: "அதிக வெளிச்சம் உள்ளது.",
    lightingNormal: "வெளிச்சம் இயல்பாக உள்ளது.",
    readingText: "எழுத்துக்கள் வாசிக்கப்படுகின்றன...",
    noTextFound: "எழுத்துக்கள் கண்டறியப்படவில்லை. கேமராவை சற்று அருகில் கொண்டு வாருங்கள்.",
    textDetectedHeader: "வாசிக்கப்பட்ட உரை: ",
    currencyDetected: (denom, conf) => `${denom} ரூபாய் நோட்டு கண்டறியப்பட்டது (${Math.round(conf * 100)} சதவிகித உறுதி).`,
    currencyUncertain: (denom) => `இது ${denom} ரூபாய் நோட்டாக இருக்கலாம். தயவுசெய்து கவனமாக சரிபார்க்கவும்.`,
    noCurrencyFound: "ரூபாய் நோட்டு எதுவும் தெளிவாக தெரியவில்லை.",
    colorDetected: (name, _brightness) => `இந்த நிறம் ${name}.`,
    searchingForObject: (name) => `${name} தேடப்படுகிறது. கேமராவை மெதுவாக நகர்த்தவும்.`,
    targetFoundDirection: (name, dir, dist) => `${name} உங்கள் ${dir === 'left' ? 'இடது' : 'வலது'} புறம் ${dist.toFixed(1)} மீட்டரில் உள்ளது.`,
    targetDirectlyAhead: (name, dist) => `${name} நேர் எதிரே ${dist.toFixed(1)} மீட்டரில் உள்ளது.`,
    targetNotFound: (name) => `${name} தென்படவில்லை.`,
    redSignalWait: "சிவப்பு சிக்னல். தயவுசெய்து காத்திருக்கவும்.",
    greenSignalAssist: "பச்சை சிக்னல். வாகனங்களை கவனித்து எச்சரிக்கையுடன் செல்லவும்.",
    zebraCrossingFound: "முன்னே நடைபாதை கோடுகள் உள்ளன.",
    crossingDisclaimer: "எச்சரிக்கை: சாலை கடக்கும் உதவி ஒரு துணை மட்டுமே. வாகன ஓசையை கவனியுங்கள்.",
    qrScanned: (name, location) => `அடையாளம் கண்டறியப்பட்டது: ${name}, ${location}.`,
    busDetected: (route) => `பேருந்து எண் ${route} தென்பட்டது.`,
    platformDetected: (plat) => `நடைமேடை எண் ${plat} தென்பட்டது.`,
    fallDetectedPrompt: "விழுந்தது கண்டறியப்பட்டது! நீங்கள் நலமாக உள்ளீர்களா? ரத்து செய்ய திரையை தொடவும் அல்லது 'நான் நலமாக உள்ளேன்' என கூறவும்.",
    fallCountdown: (sec) => `அவசர எச்சரிக்கை ${sec} வினாடிகளில் அனுப்பப்படும்.`,
    sosTriggered: "அவசர உதவி இயக்கப்பட்டது! உங்கள் இருப்பிடம் பகிரப்படுகிறது.",
    sosCancelled: "அவசர உதவி ரத்து செய்யப்பட்டது.",
    caregiverNotified: "உங்கள் பராமரிப்பாளருக்கு தகவல் தெரிவிக்கப்பட்டது.",
    batteryLow: (pct) => `எச்சரிக்கை: பேட்டரி அளவு ${pct} சதவிகிதம் மட்டுமே உள்ளது.`,
    gpsWeak: "எச்சரிக்கை: ஜிபிஎஸ் சிக்னல் பலவீனமாக உள்ளது.",
    offlineModeActive: "இணையம் இல்லை. ஆஃப்லைன் முறை செயல்படுகிறது.",
    onlineModeActive: "இணையம் இணைக்கப்பட்டது.",
    settingsSaved: "அமைப்புகள் சேமிக்கப்பட்டன.",
    repeatLastInstruction: "முந்தைய வழிகாட்டல் மீண்டும் கூறப்படுகிறது."
  },
  te: {
    appName: "విజన్ గైడ్ AI",
    voiceAssistant: "వాయిస్ అసిస్టెంట్",
    listening: "వాయిస్ కమాండ్ కోసం వింటోంది...",
    wakeWordPrompt: "'హే విజన్ గైడ్' అని చెప్పండి",
    whatCanIDo: "వాయిస్ కమాండ్లు: నన్ను ఇంటికి తీసుకెళ్లు, సమీప ఆసుపత్రి, ఏటీఎం కనుగొను, నా ముందు ఏముంది, దీన్ని చదువు, వాటర్ బాటిల్ వెతుకు, ఇది ఏ రంగు, నోటు గుర్తించు, అత్యవసర సహాయం.",
    helpCommands: [
      "నావిగేషన్: 'ఇంటికి వెళ్లు', 'ఆసుపత్రి', 'ఏటీఎం వెతుకు'",
      "దృష్టి: 'నా ముందు ఏముంది?', 'చుట్టుపక్కల వివరించు'",
      "చదవడం: 'ఇది చదువు', 'బస్సు నంబర్ చదువు'",
      "గుర్తింపు: 'కరెన్సీ గుర్తించు', 'ఏ రంగు?', 'బ్యాగ్ వెతుకు'",
      "అత్యవసరం: 'అత్యవసర సహాయం', 'ఎస్ఓఎస్', 'నేను బాగున్నాను'"
    ],
    startingNavigation: "నడక మార్గదర్శనం ప్రారంభమవుతోంది.",
    navigationStopped: "నావిగేషన్ ఆపివేయబడింది.",
    destinationReached: "మీరు మీ గమ్యాన్ని చేరుకున్నారు.",
    offRouteRecalculating: "మీరు మార్గం తప్పారు. కొత్త మార్గాన్ని లెక్కిస్తున్నాము.",
    straightInstruction: (dist) => `నేరుగా ${Math.round(dist)} మీటర్లు నడవండి.`,
    turnLeftInstruction: (dist) => `${Math.round(dist)} మీటర్లలో ఎడమవైపు తిరగండి.`,
    turnRightInstruction: (dist) => `${Math.round(dist)} మీటర్లలో కుడివైపు తిరగండి.`,
    walkWithObstacleCaution: (direction, obstacle) => `జాగ్రత్త, మీ ${direction === 'left' ? 'ఎడమ' : 'కుడి'} వైపు ${obstacle} ఉంది.`,
    obstacleAhead: (name, dist) => `${name}, ముందు ${dist.toFixed(1)} మీటర్లలో ఉంది.`,
    obstacleDirection: (name, dir, dist) => `${name} మీ ${dir === 'left' ? 'ఎడమ' : 'కుడి'} వైపు ${dist.toFixed(1)} మీటర్లలో ఉంది.`,
    personAhead: (dist) => `ముందు ${dist.toFixed(1)} మీటర్లలో వ్యక్తి ఉన్నారు.`,
    vehicleApproaching: (type, dir) => `హెచ్చరిక: ${type} మీ ${dir === 'left' ? 'ఎడమ' : 'కుడి'} వైపు నుండి వస్తోంది.`,
    stairsAhead: "జాగ్రత్త: ముందు మెట్లు ఉన్నాయి.",
    doorAhead: "ముందు తలుపు ఉంది.",
    clearPathAhead: "ముందు దారి స్పష్టంగా ఉంది.",
    sceneSurroundingsPrefix: "చుట్టుపక్కల వివరణ: ",
    noObstaclesDetected: "ముందు ఎటువంటి అడ్డంకులు లేవు.",
    lightingDark: "వెలుతురు తక్కువగా ఉంది.",
    lightingBright: "వెలుతురు ఎక్కువగా ఉంది.",
    lightingNormal: "వెలుతురు సాధారణంగా ఉంది.",
    readingText: "అక్షరాలు చదువుతున్నాము...",
    noTextFound: "అక్షరాలు కనిపించలేదు. కెమెరాను కొద్దిగా దగ్గరగా ఉంచండి.",
    textDetectedHeader: "గుర్తించిన పాఠం: ",
    currencyDetected: (denom, conf) => `${denom} రూపాయల నోటు గుర్తించబడింది (${Math.round(conf * 100)} శాతం ఖచ్చితత్వం).`,
    currencyUncertain: (denom) => `ఇది ${denom} రూపాయల నోటు కావచ్చు. జాగ్రత్తగా సరిచూసుకోండి.`,
    noCurrencyFound: "కరెన్సీ నోటు స్పష్టంగా కనిపించలేదు.",
    colorDetected: (name, _brightness) => `ఈ రంగు ${name}.`,
    searchingForObject: (name) => `${name} కోసం వెతుకుతున్నాము. కెమెరాను నెమ్మదిగా కదపండి.`,
    targetFoundDirection: (name, dir, dist) => `${name} మీ ${dir === 'left' ? 'ఎడమ' : 'కుడి'} వైపు ${dist.toFixed(1)} మీటర్లలో ఉంది.`,
    targetDirectlyAhead: (name, dist) => `${name} నేరుగా ముందు ${dist.toFixed(1)} మీటర్లలో ఉంది.`,
    targetNotFound: (name) => `${name} కనిపించలేదు.`,
    redSignalWait: "ఎరుపు సిగ్నల్. దయచేసి వేచి ఉండండి.",
    greenSignalAssist: "ఆకుపచ్చ సిగ్నల్. వాహనాలను గమనిస్తూ జాగ్రత్తగా వెళ్లండి.",
    zebraCrossingFound: "ముందు జీబ్రా క్రాసింగ్ ఉంది.",
    crossingDisclaimer: "హెచ్చరిక: రోడ్డు దాటడం సహాయం మాత్రమే. శబ్దాలను జాగ్రత్తగా వినండి.",
    qrScanned: (name, location) => `గుర్తించబడిన ప్రదేశం: ${name}, ${location}.`,
    busDetected: (route) => `బస్సు రూట్ ${route} కనిపించింది.`,
    platformDetected: (plat) => `ప్లాట్‌ఫారమ్ నంబర్ ${plat} కనిపించింది.`,
    fallDetectedPrompt: "కింద పడటం గుర్తించబడింది! మీరు బాగున్నారా? రద్దు చేయడానికి స్క్రీన్‌ను తాకండి లేదా 'నేను బాగున్నాను' అని చెప్పండి.",
    fallCountdown: (sec) => `అత్యవసర హెచ్చరిక ${sec} సెకన్లలో పంపబడుతుంది.`,
    sosTriggered: "అత్యవసర సహాయం ప్రారంభమైంది! మీ లైవ్ లొకేషన్ పంపుతున్నాము.",
    sosCancelled: "అత్యవసర సహాయం రద్దు చేయబడింది.",
    caregiverNotified: "మీ సంరక్షకుడికి సమాచారం చేరవేయబడింది.",
    batteryLow: (pct) => `హెచ్చరిక: బ్యాటరీ ${pct} శాతం మాత్రమే ఉంది.`,
    gpsWeak: "హెచ్చరిక: జీపీఎస్ సిగ్నల్ బలహీనంగా ఉంది.",
    offlineModeActive: "ఇంటర్నెట్ లేదు. ఆఫ్‌లైన్ మోడ్ పనిచేస్తోంది.",
    onlineModeActive: "ఇంటర్నెట్ కనెక్ట్ అయింది.",
    settingsSaved: "సెట్టింగులు సేవ్ చేయబడ్డాయి.",
    repeatLastInstruction: "మునుపటి సూచనను మళ్ళీ చెబుతున్నాము."
  },
  ml: {
    appName: "വിഷൻ ഗൈഡ് AI",
    voiceAssistant: "വോയ്സ് അസിസ്റ്റന്റ്",
    listening: "നിർദ്ദേശങ്ങൾക്കായി കാതോർക്കുന്നു...",
    wakeWordPrompt: "'ഹേ വിഷൻ ഗൈഡ്' എന്ന് പറയുക",
    whatCanIDo: "ശബ്ദ നിർദ്ദേശങ്ങൾ: എന്നെ വീട്ടിലേക്ക് നയിക്കുക, അടുത്തുള്ള ആശുപത്രി, എടിഎം കണ്ടെത്തുക, എന്റെ മുന്നിൽ എന്താണ്, ഇത് വായിക്കുക, വാട്ടർ ബോട്ടിൽ കണ്ടെത്തുക, ഇതേത് നിറമാണ്, കറൻസി തിരിച്ചറിയുക, അടിയന്തര സഹായം.",
    helpCommands: [
      "നാവിഗേഷൻ: 'വീട്ടിലേക്ക് പോവുക', 'ആശുപത്രി കണ്ടെത്തുക', 'എടിഎം'",
      "കാഴ്ച: 'മുന്നിൽ എന്താണ്?', 'ചുറ്റുപാടുകൾ വിവരിക്കുക'",
      "വായന: 'ഇത് വായിക്കുക', 'ബസ് നമ്പർ വായിക്കുക'",
      "തിരിച്ചറിയൽ: 'പണം തിരിച്ചറിയുക', 'ഏത് നിറം?', 'ബാഗ് കണ്ടെത്തുക'",
      "അടിയന്തരം: 'അടിയന്തര സഹായം', 'എസ്ഒഎസ്', 'ഞാൻ സുരക്ഷിതനാണ്'"
    ],
    startingNavigation: "നടത്ത നാവിഗേഷൻ ആരംഭിക്കുന്നു.",
    navigationStopped: "നാവിഗേഷൻ നിർത്തിവെച്ചു.",
    destinationReached: "നിങ്ങൾ ലക്ഷ്യസ്ഥാനത്ത് എത്തിച്ചേർന്നു.",
    offRouteRecalculating: "നിങ്ങൾ വഴി മാറി. പുതിയ വഴി കണക്കാക്കുന്നു.",
    straightInstruction: (dist) => `നേരെ ${Math.round(dist)} മീറ്റർ നടക്കുക.`,
    turnLeftInstruction: (dist) => `${Math.round(dist)} മീറ്ററിൽ ഇടത്തേക്ക് തിരിയുക.`,
    turnRightInstruction: (dist) => `${Math.round(dist)} മീറ്ററിൽ വലത്തേക്ക് തിരിയുക.`,
    walkWithObstacleCaution: (direction, obstacle) => `ശ്രദ്ധിക്കുക, നിങ്ങളുടെ ${direction === 'left' ? 'ഇടതുവശത്ത്' : 'വലതുവശത്ത്'} ${obstacle} ഉണ്ട്.`,
    obstacleAhead: (name, dist) => `${name}, മുന്നിൽ ${dist.toFixed(1)} മീറ്ററിൽ.`,
    obstacleDirection: (name, dir, dist) => `${name} നിങ്ങളുടെ ${dir === 'left' ? 'ഇടതുവശത്ത്' : 'വലതുവശത്ത്'} ${dist.toFixed(1)} മീറ്ററിലാണ്.`,
    personAhead: (dist) => `മുന്നിൽ ${dist.toFixed(1)} മീറ്ററിൽ ഒരാളുണ്ട്.`,
    vehicleApproaching: (type, dir) => `ശ്രദ്ധിക്കുക: ${type} നിങ്ങളുടെ ${dir === 'left' ? 'ഇടതുവശത്തുനിന്ന്' : 'വലതുവശത്തുനിന്ന്'} വരുന്നു.`,
    stairsAhead: "ശ്രദ്ധിക്കുക: മുന്നിൽ പടികളുണ്ട്.",
    doorAhead: "മുന്നിൽ വാതിലുണ്ട്.",
    clearPathAhead: "മുന്നിലുള്ള വഴി തടസ്സമില്ലാത്തതാണ്.",
    sceneSurroundingsPrefix: "ചുറ്റുപാടുകളുടെ വിവരണം: ",
    noObstaclesDetected: "മുന്നിൽ തടസ്സങ്ങളൊന്നുമില്ല.",
    lightingDark: "വെളിച്ചം കുറവാണ്.",
    lightingBright: "നല്ല വെളിച്ചമുണ്ട്.",
    lightingNormal: "സാധാരണ വെളിച്ചമുണ്ട്.",
    readingText: "എഴുത്തുകൾ വായിക്കുന്നു...",
    noTextFound: "എഴുത്തുകൾ കണ്ടെത്താനായില്ല. ക്യാമറ കുറച്ചുകൂടി അടുത്ത് പിടിക്കുക.",
    textDetectedHeader: "കണ്ടെത്തിയ വാചകം: ",
    currencyDetected: (denom, conf) => `${denom} രൂപാ നോട്ട് കണ്ടെത്തി (${Math.round(conf * 100)} ശതമാനം കൃത്യത).`,
    currencyUncertain: (denom) => `ഇത് ${denom} രൂപയുടെ നോട്ട് ആകാം. ദയവായി ശ്രദ്ധയോടെ പരിശോധിക്കുക.`,
    noCurrencyFound: "കറൻസി നോട്ട് വ്യക്തമല്ല.",
    colorDetected: (name, _brightness) => `ഇത് ${name} നിറമാണ്.`,
    searchingForObject: (name) => `${name} തിരയുന്നു. ക്യാമറ സാവധാനം തിരിക്കുക.`,
    targetFoundDirection: (name, dir, dist) => `${name} നിങ്ങളുടെ ${dir === 'left' ? 'ഇടതുവശത്ത്' : 'വലതുവശത്ത്'} ${dist.toFixed(1)} മീറ്ററിലുണ്ട്.`,
    targetDirectlyAhead: (name, dist) => `${name} നേരെ മുന്നിൽ ${dist.toFixed(1)} മീറ്ററിലുണ്ട്.`,
    targetNotFound: (name) => `${name} കാണാനില്ല.`,
    redSignalWait: "ചുവപ്പ് സിഗ്നൽ. ദയവായി കാത്തുനിൽക്കുക.",
    greenSignalAssist: "പച്ച സിഗ്നൽ. വാഹനങ്ങൾ ശ്രദ്ധിച്ച് മുന്നോട്ട് പോവുക.",
    zebraCrossingFound: "മുന്നിൽ സീബ്ര ക്രോസിംഗ് ഉണ്ട്.",
    crossingDisclaimer: "മുന്നറിയിപ്പ്: റോഡ് മുറിച്ചുകടക്കൽ സഹായം മാത്രമാണ്. വാഹന ശബ്ദങ്ങൾ ശ്രദ്ധിക്കുക.",
    qrScanned: (name, location) => `ലൊക്കേഷൻ കണ്ടെത്തി: ${name}, ${location}.`,
    busDetected: (route) => `ബസ് നമ്പർ ${route} കണ്ടെത്തി.`,
    platformDetected: (plat) => `പ്ലാറ്റ്‌ഫോം നമ്പർ ${plat} കണ്ടെത്തി.`,
    fallDetectedPrompt: "വീഴ്ച കണ്ടെത്തി! നിങ്ങൾ സുരക്ഷിതനാണോ? റദ്ദാക്കാൻ സ്ക്രീനിൽ തൊടുക അല്ലെങ്കിൽ 'ഞാൻ സുരക്ഷിതനാണ്' എന്ന് പറയുക.",
    fallCountdown: (sec) => `അടിയന്തര സന്ദേശം ${sec} സെക്കൻഡിൽ അയക്കും.`,
    sosTriggered: "അടിയന്തര സഹായം ആരംഭിച്ചു! ലൊക്കേഷൻ പങ്കിടുന്നു.",
    sosCancelled: "അടിയന്തര സഹായം റദ്ദാക്കി.",
    caregiverNotified: "സഹായിക്ക് വിവരം നൽകി.",
    batteryLow: (pct) => `മുന്നറിയിപ്പ്: ബാറ്ററി ${pct} ശതമാനം മാത്രം.`,
    gpsWeak: "മുന്നറിയിപ്പ്: ജിപിഎസ് സിഗ്നൽ കുറവാണ്.",
    offlineModeActive: "ഇന്റർനെറ്റ് ലഭ്യമല്ല. ഓഫ്ലൈൻ മോഡ് സജീവം.",
    onlineModeActive: "ഇന്റർനെറ്റ് പുനഃസ്ഥാപിച്ചു.",
    settingsSaved: "ക്രമീകരണങ്ങൾ സേവ് ചെയ്തു.",
    repeatLastInstruction: "മുൻ നിർദ്ദേശം ആവർത്തിക്കുന്നു."
  },
  kn: {
    appName: "ವಿಷನ್ ಗೈಡ್ AI",
    voiceAssistant: "ಧ್ವನಿ ಸಹಾಯಕ",
    listening: "ಆಜ್ಞೆಗಾಗಿ ಆಲಿಸಲಾಗುತ್ತಿದೆ...",
    wakeWordPrompt: "'ಹೇ ವಿಷನ್ ಗೈಡ್' ಎಂದು ಹೇಳಿ",
    whatCanIDo: "ಧ್ವನಿ ಆಜ್ಞೆಗಳು: ನನ್ನನ್ನು ಮನೆಗೆ ಕರೆದೊಯ್ಯಿರಿ, ಹತ್ತಿರದ ಆಸ್ಪತ್ರೆ, ಎಟಿಎಂ ಹುಡುಕಿ, ನನ್ನ ಮುಂದೆ ಏನಿದೆ, ಇದನ್ನು ಓದಿ, ನೀರಿನ ಬಾಟಲಿ ಹುಡುಕಿ, ಇದು ಯಾವ ಬಣ್ಣ, ಕರೆನ್ಸಿ ಗುರುತಿಸಿ, ತುರ್ತು ಸಹಾಯ.",
    helpCommands: [
      "ನ್ಯಾವಿಗೇಷನ್: 'ಮನೆಗೆ ಹೋಗು', 'ಆಸ್ಪತ್ರೆ ಹುಡುಕು', 'ಎಟಿಎಂ'",
      "ದೃಷ್ಟಿ: 'ಮುಂದೆ ಏನಿದೆ?', 'ಸುತ್ತಮುತ್ತಲಿನ ವಿವರಣೆ'",
      "ಓದುವಿಕೆ: 'ಇದನ್ನು ಓದು', 'ಬಸ್ ಸಂಖ್ಯೆ ಓದು'",
      "ಗುರುತಿಸುವಿಕೆ: 'ಕರೆನ್ಸಿ ಗುರುತಿಸು', 'ಯಾವ ಬಣ್ಣ?', 'ಬ್ಯಾಗ್ ಹುಡುಕು'",
      "ತುರ್ತು: 'ತುರ್ತು ಸಹಾಯ', 'ಎಸ್ಒಎಸ್', 'ನಾನು ಆರಾಮಾಗಿದ್ದೇನೆ'"
    ],
    startingNavigation: "ವಾಕಿಂಗ್ ನ್ಯಾವಿಗೇಷನ್ ಪ್ರಾರಂಭವಾಗುತ್ತಿದೆ.",
    navigationStopped: "ನ್ಯಾವಿಗೇಷನ್ ನಿಲ್ಲಿಸಲಾಗಿದೆ.",
    destinationReached: "ನೀವು ನಿಮ್ಮ ಗಮ್ಯಸ್ಥಾನವನ್ನು ತಲುಪಿದ್ದೀರಿ.",
    offRouteRecalculating: "ನೀವು ಮಾರ್ಗ ತಪ್ಪಿದ್ದೀರಿ. ಹೊಸ ಮಾರ್ಗವನ್ನು ಲೆಕ್ಕಹಾಕಲಾಗುತ್ತಿದೆ.",
    straightInstruction: (dist) => `ನೇರವಾಗಿ ${Math.round(dist)} ಮೀಟರ್ ನಡೆಯಿರಿ.`,
    turnLeftInstruction: (dist) => `${Math.round(dist)} ಮೀಟರ್‌ನಲ್ಲಿ ಎಡಕ್ಕೆ ತಿರುಗಿ.`,
    turnRightInstruction: (dist) => `${Math.round(dist)} ಮೀಟರ್‌ನಲ್ಲಿ ಬಲಕ್ಕೆ ತಿರುಗಿ.`,
    walkWithObstacleCaution: (direction, obstacle) => `ಎಚ್ಚರಿಕೆ, ನಿಮ್ಮ ${direction === 'left' ? 'ಎಡಭಾಗದಲ್ಲಿ' : 'ಬಲಭಾಗದಲ್ಲಿ'} ${obstacle} ಇದೆ.`,
    obstacleAhead: (name, dist) => `${name}, ಮುಂದೆ ${dist.toFixed(1)} ಮೀಟರ್‌ನಲ್ಲಿದೆ.`,
    obstacleDirection: (name, dir, dist) => `${name} ನಿಮ್ಮ ${dir === 'left' ? 'ಎಡಭಾಗದಲ್ಲಿ' : 'ಬಲಭಾಗದಲ್ಲಿ'} ${dist.toFixed(1)} ಮೀಟರ್ ದೂರದಲ್ಲಿದೆ.`,
    personAhead: (dist) => `ಮುಂದೆ ${dist.toFixed(1)} ಮೀಟರ್‌ನಲ್ಲಿ ವ್ಯಕ್ತಿ ಇದ್ದಾರೆ.`,
    vehicleApproaching: (type, dir) => `ಎಚ್ಚರಿಕೆ: ${type} ನಿಮ್ಮ ${dir === 'left' ? 'ಎಡ' : 'ಬಲ'} ಭಾಗದಿಂದ ಬರುತ್ತಿದೆ.`,
    stairsAhead: "ಎಚ್ಚರಿಕೆ: ಮುಂದೆ ಮೆಟ್ಟಿಲುಗಳಿವೆ.",
    doorAhead: "ಮುಂದೆ ಬಾಗಿಲಿದೆ.",
    clearPathAhead: "ಮುಂದಿನ ದಾರಿ ಸ್ಪಷ್ಟವಾಗಿದೆ.",
    sceneSurroundingsPrefix: "ಸುತ್ತಮುತ್ತಲಿನ ವಿವರಣೆ: ",
    noObstaclesDetected: "ನಿಮ್ಮ ಮುಂದೆ ಯಾವುದೇ ಅಡೆತಡೆಗಳಿಲ್ಲ.",
    lightingDark: "ಬೆಳಕು ಕಡಿಮೆಯಾಗಿದೆ.",
    lightingBright: "ಹೆಚ್ಚು ಬೆಳಕಿದೆ.",
    lightingNormal: "ಸಾಮಾನ್ಯ ಬೆಳಕಿದೆ.",
    readingText: "ಪಠ್ಯವನ್ನು ಓದಲಾಗುತ್ತಿದೆ...",
    noTextFound: "ಯಾವುದೇ ಪಠ್ಯ ಕಂಡುಬಂದಿಲ್ಲ. ಕ್ಯಾಮೆರಾವನ್ನು ಸ್ವಲ್ಪ ಹತ್ತಿರ ಹಿಡಿಯಿರಿ.",
    textDetectedHeader: "ಗುರುತಿಸಲಾದ ಪಠ್ಯ: ",
    currencyDetected: (denom, conf) => `${denom} ರೂಪಾಯಿ ನೋಟು ಪತ್ತೆಯಾಗಿದೆ (${Math.round(conf * 100)} ಪ್ರತಿಶತ ನಿಖರತೆ).`,
    currencyUncertain: (denom) => `ಇದು ${denom} ರೂಪಾಯಿ ನೋಟು ಇರಬಹುದು. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ.`,
    noCurrencyFound: "ಯಾವುದೇ ಕರೆನ್ಸಿ ನೋಟು ಸ್ಪಷ್ಟವಾಗಿ ಕಂಡಿಲ್ಲ.",
    colorDetected: (name, _brightness) => `ಈ ಬಣ್ಣ ${name}.`,
    searchingForObject: (name) => `${name} ಹುಡುಕಲಾಗುತ್ತಿದೆ. ಕ್ಯಾಮೆರಾವನ್ನು ನಿಧಾನವಾಗಿ ಚಲಿಸಿ.`,
    targetFoundDirection: (name, dir, dist) => `${name} ನಿಮ್ಮ ${dir === 'left' ? 'ಎಡಭಾಗದಲ್ಲಿ' : 'ಬಲಭಾಗದಲ್ಲಿ'} ${dist.toFixed(1)} ಮೀಟರ್‌ನಲ್ಲಿದೆ.`,
    targetDirectlyAhead: (name, dist) => `${name} ನೇರವಾಗಿ ಮುಂದೆ ${dist.toFixed(1)} ಮೀಟರ್‌ನಲ್ಲಿದೆ.`,
    targetNotFound: (name) => `${name} ಕಂಡುಬಂದಿಲ್ಲ.`,
    redSignalWait: "ಕೆಂಪು ಸಿಗ್ನಲ್. ದಯವಿಟ್ಟು ನಿರೀಕ್ಷಿಸಿ.",
    greenSignalAssist: "ಹಸಿರು ಸಿಗ್ನಲ್. ವಾಹನಗಳನ್ನು ಗಮನಿಸಿ ಎಚ್ಚರಿಕೆಯಿಂದ ಮುಂದುವರಿಯಿರಿ.",
    zebraCrossingFound: "ಮುಂದೆ ಜೀಬ್ರಾ ಕ್ರಾಸಿಂಗ್ ಇದೆ.",
    crossingDisclaimer: "ಎಚ್ಚರಿಕೆ: ರಸ್ತೆ ದಾಟುವಿಕೆ ಕೇವಲ ಸಹಾಯಕ್ಕಾಗಿ. ವಾಹನಗಳ ಶಬ್ದವನ್ನು ಗಮನಿಸಿ.",
    qrScanned: (name, location) => `ಸ್ಥಳ ಪತ್ತೆಯಾಗಿದೆ: ${name}, ${location}.`,
    busDetected: (route) => `ಬಸ್ ಸಂಖ್ಯೆ ${route} ಕಂಡುಬಂದಿದೆ.`,
    platformDetected: (plat) => `ಪ್ಲಾಟ್‌ಫಾರ್ಮ್ ಸಂಖ್ಯೆ ${plat} ಕಂಡುಬಂದಿದೆ.`,
    fallDetectedPrompt: "ಬಿದ್ದಿರುವುದು ಪತ್ತೆಯಾಗಿದೆ! ನೀವು ಆರಾಮಾಗಿದ್ದೀರಾ? ರದ್ದುಗೊಳಿಸಲು ಪರದೆಯನ್ನು ಸ್ಪರ್ಶಿಸಿ ಅಥವಾ 'ನಾನು ಆರಾಮಾಗಿದ್ದೇನೆ' ಎಂದು ಹೇಳಿ.",
    fallCountdown: (sec) => `ತುರ್ತು ಸಂದೇಶವು ${sec} ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಕಳುಹಿಸಲಾಗುವುದು.`,
    sosTriggered: "ತುರ್ತು ಸಹಾಯ ಸಕ್ರಿಯವಾಗಿದೆ! ಲೈವ್ ಲೊಕೇಶನ್ ಕಳುಹಿಸಲಾಗುತ್ತಿದೆ.",
    sosCancelled: "ತುರ್ತು ಸಹಾಯ ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ.",
    caregiverNotified: "ನಿಮ್ಮ ಆರೈಕೆದಾರರಿಗೆ ಮಾಹಿತಿ ಕಳುಹಿಸಲಾಗಿದೆ.",
    batteryLow: (pct) => `ಎಚ್ಚರಿಕೆ: ಬ್ಯಾಟರಿ ${pct} ಪ್ರತಿಶತ ಮಾತ್ರ ಉಳಿದಿದೆ.`,
    gpsWeak: "ಎಚ್ಚರಿಕೆ: ಜಿಪಿಎಸ್ ಸಿಗ್ನಲ್ ದುರ್ಬಲವಾಗಿದೆ.",
    offlineModeActive: "ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕವಿಲ್ಲ. ಆಫ್‌ಲೈನ್ ಮೋಡ್ ಸಕ್ರಿಯವಾಗಿದೆ.",
    onlineModeActive: "ಇಂಟರ್ನೆಟ್ ಸಂಪರ್ಕಗೊಂಡಿದೆ.",
    settingsSaved: "ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ.",
    repeatLastInstruction: "ಹಿಂದಿನ ಸೂಚನೆಯನ್ನು ಪುನರಾವರ್ತಿಸಲಾಗುತ್ತಿದೆ."
  }
};
