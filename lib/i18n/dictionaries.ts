import type { Locale } from './config';
import type { Dictionary } from './types';
import es from '@/messages/es.json';
import en from '@/messages/en.json';
import hi from '@/messages/hi.json';
import ru from '@/messages/ru.json';
import fr from '@/messages/fr.json';
import de from '@/messages/de.json';
import it from '@/messages/it.json';
import pt from '@/messages/pt.json';
import bn from '@/messages/bn.json';
import ja from '@/messages/ja.json';
import ko from '@/messages/ko.json';
import ms from '@/messages/ms.json';
import pl from '@/messages/pl.json';
import id from '@/messages/id.json';
import ar from '@/messages/ar.json';
import bg from '@/messages/bg.json';
import tr from '@/messages/tr.json';
import sv from '@/messages/sv.json';

const DICTIONARIES: Record<Locale, Dictionary> = {
  es: es as Dictionary,
  en: en as Dictionary,
  hi: hi as Dictionary,
  ru: ru as Dictionary,
  fr: fr as Dictionary,
  de: de as Dictionary,
  it: it as Dictionary,
  pt: pt as Dictionary,
  bn: bn as Dictionary,
  ja: ja as Dictionary,
  ko: ko as Dictionary,
  ms: ms as Dictionary,
  pl: pl as Dictionary,
  id: id as Dictionary,
  ar: ar as Dictionary,
  bg: bg as Dictionary,
  tr: tr as Dictionary,
  sv: sv as Dictionary,
};

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}
