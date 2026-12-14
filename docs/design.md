# Design

## Mood
Bright, trusted, premium and friendly. Light background, gold and green accents, lots of space, soft glow. Not dark. Not cheap or flashy.

## Colours (from the logo)
- Background: `#FFFBF2` (warm white), alt sections `#FFFFFF` and `#FFF4DC`
- Navy (headings, text, buttons): `#0B1F3A`
- Gold (main accent): `#C9962B`, light gold `#F3D58A`
- Green (growth, success, WhatsApp-style buttons): `#1E8E3E`, light `#E6F5EA`
- Ring gradient (small highlights, borders, glow): `#FF9F2E` → `#E8369B`
- Text body: `#1F2A3D`, muted `#5B6577`
Use navy only for text and buttons, not as a big page background.

## Fonts
Headings: Poppins or Plus Jakarta Sans. Body: Inter. Hindi: Noto Sans Devanagari. Load with `next/font`.

## Shape and spacing
Rounded corners (16 to 24 px), soft shadows with a gold tint, glass-like white cards, generous spacing, large readable text (body 17 px on mobile).

## 3D look
Glossy gold coins with rupee symbol, green 3D bars, navy and gold shield, soft studio lighting, light fog in warm white. Slow float animation. Gentle camera move on scroll.

## Components
- Header: logo (left), menu, language switch (हिं / EN), green "WhatsApp" button.
- Hero: big headline, short line, two buttons (WhatsApp, See services), 3D scene on the right (below text on mobile).
- Service card: 3D object, title, 1 line, "Talk on WhatsApp".
- Floating WhatsApp button bottom-right with soft pulse.
- Footer: logo, legal name, address, phone, registrations (placeholders), links, risk disclaimer.

## Hero headline (draft)
- EN: "Smart Investment. Better Future."
- HI: "समझदारी से निवेश, बेहतर भविष्य।"
Sub line EN: "Mutual funds, shares, gold, insurance and all CSC services. One trusted place."
Sub line HI: "म्यूचुअल फंड, शेयर, सोना, बीमा और सभी CSC सेवाएँ। एक भरोसेमंद जगह।"

## Service copy (draft; owner can change)
| Service | English | Hindi |
|---|---|---|
| Share Market | Open your demat account and get help with share market trading. | डीमैट खाता खोलें और शेयर बाज़ार में ट्रेडिंग में मदद पाएँ। |
| Mutual Funds | Start SIP and invest in mutual funds the easy way. | SIP शुरू करें और आसानी से म्यूचुअल फंड में निवेश करें। |
| Gold and Silver | Invest in gold and silver with proper guidance. | सोने और चाँदी में सही जानकारी के साथ निवेश करें। |
| Health Insurance | Protect your family from big hospital bills. | अस्पताल के बड़े खर्चों से अपने परिवार को सुरक्षित रखें। |
| Life Insurance | Give your family financial security. | अपने परिवार को आर्थिक सुरक्षा दें। |
| General Insurance | Motor, home, travel and more, all in one place. | गाड़ी, घर, यात्रा और भी बहुत कुछ, सब एक जगह। |
| CSC Services | PAN card and all CSC services from A to Z. | पैन कार्ड और सभी CSC सेवाएँ A से Z तक। |
| Sahara Refund Help | We help you fill the Sahara refund claim form on the official government portal. The government claim is free. | आधिकारिक सरकारी पोर्टल पर सहारा रिफंड क्लेम फ़ॉर्म भरने में हम मदद करते हैं। सरकारी क्लेम मुफ़्त है। |

## WhatsApp prefilled messages (draft)
- EN: "Hello Money Maharaj, I want to know about {service}."
- HI: "नमस्ते मनी महाराज, मुझे {service} के बारे में जानकारी चाहिए।"

## Trust strip (placeholders)
AMFI ARN-XXXXX · SEBI Reg. No.: XXXXXXXX · IRDAI POSP Code: XXXXXXXX · CSC VLE ID: XXXXXXXX

## Design helpers (optional, free)
Use the design rules from these repos only as guidance for taste and UI quality: `nextlevelbuilder/ui-ux-pro-max-skill`, `Leonxlnx/taste-skill`, `Nutlope/hallmark`, `VoltAgent/awesome-design-md`. Avoid generic "AI look". Follow the colours above first.

## Dashboard design
Calm and clean version of the same brand: white cards on warm white, navy text, gold highlights, green for good status, soft red only for overdue. Big numbers on KPI cards, simple charts, clear tables with sticky header, mobile friendly. Status colours: New = gold, Contacted = blue-grey, In progress = navy, Converted = green, Closed = grey. Hindi and English labels.

## WhatsApp bot tone
Short, warm, simple Hindi and English. Emojis sparingly. One question at a time. Always offer "Main menu".
