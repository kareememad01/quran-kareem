# القرآن الكريم

by Kareem Emad

An Arabic Quran reader with all 114 surahs, recitation, Arabic site search, sourced hadith and Quranic duas, a linked religious library, and location-based prayer times. No AI assistant or religious ruling service is included.

**Live:** https://athartayeb.pages.dev/ · https://kareememad01.github.io/quran-kareem/

## Features

- All 114 surahs of the Quran
- Recitation by multiple reciters
- Search
- Prayer times
- Hadith
- Dhikr
- Memorization tools
- Offline / installable web app
- Themes
- No ads
- No account required

## Privacy

Device location is requested only after pressing the location button. Coordinates are sent to AlAdhan for prayer time calculations and are not stored by this site. Manual city search uses Open-Meteo/GeoNames. Reading bookmarks stay in the visitor’s browser only. The optional reading reminder (off by default) stores only the browser's notification address and the chosen reminder hour on a free Cloudflare Worker, never reading data; turning it off deletes them. A simple anonymous visit counter runs on the same free Cloudflare Worker: once a day per device it adds 1 to a daily total (and 1 to an all-time device total the first time a device is seen). It stores only those numbers and the date, with no names, IP addresses, cookie, device ID or reading data; the browser keeps a small local mark of the last visit day so a device is counted once a day. It is skipped when the browser sends Do Not Track, and the site works the same if it fails. GitHub Pages and external content services may log requests under their own privacy policies. Cloudflare may also log requests under its own privacy policy.

## Sources and licenses

Quran text: Tanzil Uthmani, Hafs, 6,236 verses. The displayed Quran text is unchanged and the original Tanzil notice is preserved in the application. https://tanzil.net/docs/text_license

JSON packaging and chapter metadata: https://quran-json.risanb.com/ and https://github.com/risan/quran-json (CC BY-SA 4.0).

Hadith: https://sunnah.com/bukhari:69 and https://sunnah.com/muslim:55a . Sources are linked beside the texts. Duas are complete Quran verses, not generated text.

Audio: Mishary Alafasy, streamed from Islamic Network for non-commercial use: https://alquran.cloud/terms-and-conditions .

Prayer time calculations: https://aladhan.com/ . Methods and limitations are labeled in the interface.

City search: https://open-meteo.com/en/docs/geocoding-api (GeoNames data).

Fonts: Amiri and Amiri Quran, SIL Open Font License, https://github.com/aliftype/amiri .

React and React DOM: MIT license. Generated editorial illustration, not a photograph of a particular Quran.

## Browser support

This static build uses the browser DecompressionStream API, supported by current Chrome, Safari and Firefox. Fonts load from the original Amiri project on GitHub.

## Third-party license notices

### Amiri-OFL.txt

```text
Copyright 2010-2022 The Amiri Project Authors (https://github.com/aliftype/amiri).

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
https://openfontlicense.org/


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
embedded data files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.


```

### React-MIT.txt

```text
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

```

### React-DOM-MIT.txt

```text
MIT License

Copyright (c) Meta Platforms, Inc. and affiliates.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

```

## License

The code in this repository is licensed under the MIT License — see [LICENSE](LICENSE). Quran text, audio, fonts, and other third-party content keep their own licenses, as listed in [Sources and licenses](#sources-and-licenses) above.
